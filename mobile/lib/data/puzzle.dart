import 'dart:convert';
import 'dart:math' as math;
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:image/image.dart' as img;

/// One colour of the palette, as the player sees it.
class PaletteEntry {
  const PaletteEntry({required this.number, required this.r, required this.g, required this.b});
  final int number;
  final int r, g, b;
  ui.Color get color => ui.Color.fromARGB(255, r, g, b);
}

/// Raw bytes of a downloaded package, sent to a background isolate for parsing.
class RawPackage {
  RawPackage({required this.paletteJson, required this.regionsJson, required this.idmapPng, this.outlinePng});
  final String paletteJson;
  final String regionsJson;
  final Uint8List idmapPng;
  final Uint8List? outlinePng;
}

/// A colouring picture ready to play. Region index r is a position in [regionColor].
class Puzzle {
  Puzzle({
    required this.width,
    required this.height,
    required this.idmap,
    required this.outline,
    required this.regionColor,
    required this.palette,
    required this.labelX,
    required this.labelY,
    required this.labelSize,
    required this.area,
  });

  final int width, height;
  /// Region index per pixel, -1 = no region.
  final Int32List idmap;
  /// 1 = outline pixel (drawn in black on top of the colours).
  final Uint8List outline;
  /// Palette index (into [palette]) of each region.
  final Int32List regionColor;
  final List<PaletteEntry> palette;
  /// Where to print the region number, in image pixels.
  final Float64List labelX, labelY, labelSize;
  final Int32List area;

  int get regionCount => regionColor.length;

  /// Number of regions of each palette colour.
  List<int> regionsPerColor() {
    final counts = List<int>.filled(palette.length, 0);
    for (final c in regionColor) {
      counts[c]++;
    }
    return counts;
  }
}

/// Parses a package in a background isolate. Input and output are plain data, so `compute` can move them.
Puzzle parsePackage(RawPackage raw) {
  final palList = (jsonDecode(raw.paletteJson) as List).cast<Map<String, dynamic>>();
  final colorIndex = <int, int>{};
  final palette = <PaletteEntry>[];
  for (var i = 0; i < palList.length; i++) {
    final p = palList[i];
    final cid = (p['color_id'] ?? p['id'] ?? i) as int;
    colorIndex[cid] = i;
    final rgb = _rgbOf(p);
    palette.add(PaletteEntry(number: (p['color_number'] ?? p['number'] ?? i + 1) as int, r: rgb[0], g: rgb[1], b: rgb[2]));
  }

  final regList = (jsonDecode(raw.regionsJson) as List).cast<Map<String, dynamic>>();
  final regionIndex = <int, int>{};
  final regionColor = Int32List(regList.length);
  for (var i = 0; i < regList.length; i++) {
    final r = regList[i];
    regionIndex[(r['region_id'] ?? r['id']) as int] = i;
    regionColor[i] = colorIndex[(r['color_id'] ?? r['colorId']) as int] ?? 0;
  }

  final id = img.decodePng(raw.idmapPng);
  if (id == null) throw const FormatException('regions_idmap.png non valido');
  final w = id.width, h = id.height, n = w * h;
  final idmap = Int32List(n);
  for (var y = 0, i = 0; y < h; y++) {
    for (var x = 0; x < w; x++, i++) {
      final px = id.getPixel(x, y);
      if (px.a == 0) {
        idmap[i] = -1;
      } else {
        final rid = px.r.toInt() + px.g.toInt() * 256 + px.b.toInt() * 65536;
        idmap[i] = regionIndex[rid] ?? -1;
      }
    }
  }

  final outline = Uint8List(n);
  if (raw.outlinePng != null) {
    final ol = img.decodePng(raw.outlinePng!);
    if (ol != null && ol.width == w && ol.height == h) {
      for (var y = 0, i = 0; y < h; y++) {
        for (var x = 0; x < w; x++, i++) {
          final px = ol.getPixel(x, y);
          final lum = (px.r + px.g + px.b) / 3;
          outline[i] = (px.a > 128 && lum < 128) ? 1 : 0;
        }
      }
    }
  }

  // Label position: the region pixel closest to the region's centroid.
  final regions = regionColor.length;
  final sx = Float64List(regions), sy = Float64List(regions);
  final area = Int32List(regions);
  for (var y = 0, i = 0; y < h; y++) {
    for (var x = 0; x < w; x++, i++) {
      final r = idmap[i];
      if (r < 0) continue;
      sx[r] += x;
      sy[r] += y;
      area[r]++;
    }
  }
  final cx = Float64List(regions), cy = Float64List(regions);
  for (var r = 0; r < regions; r++) {
    if (area[r] > 0) {
      cx[r] = sx[r] / area[r];
      cy[r] = sy[r] / area[r];
    }
  }
  final best = Float64List(regions)..fillRange(0, regions, double.maxFinite);
  final labelX = Float64List(regions), labelY = Float64List(regions);
  for (var y = 0, i = 0; y < h; y++) {
    for (var x = 0; x < w; x++, i++) {
      final r = idmap[i];
      if (r < 0) continue;
      final dx = x - cx[r], dy = y - cy[r];
      final d = dx * dx + dy * dy;
      if (d < best[r]) {
        best[r] = d;
        labelX[r] = x.toDouble();
        labelY[r] = y.toDouble();
      }
    }
  }
  final labelSize = Float64List(regions);
  for (var r = 0; r < regions; r++) {
    labelSize[r] = (math.sqrt(area[r].toDouble()) * 0.35).clamp(8.0, 48.0);
  }

  return Puzzle(
    width: w,
    height: h,
    idmap: idmap,
    outline: outline,
    regionColor: regionColor,
    palette: palette,
    labelX: labelX,
    labelY: labelY,
    labelSize: labelSize,
    area: area,
  );
}

List<int> _rgbOf(Map<String, dynamic> p) {
  final rgb = p['rgb'];
  if (rgb is List && rgb.length == 3) return rgb.map((e) => (e as num).toInt()).toList();
  final hex = (p['hex'] as String).replaceFirst('#', '');
  return [int.parse(hex.substring(0, 2), radix: 16), int.parse(hex.substring(2, 4), radix: 16), int.parse(hex.substring(4, 6), radix: 16)];
}

/// Renders the picture: filled regions in colour, the rest white, outlines in black.
/// [filled] has one flag per region (1 = coloured). With [showOutline] false the
/// outline pixels take their region's colour too (finished picture, no lines).
Uint8List composeRgba(Puzzle p, Uint8List filled, {bool showOutline = true}) {
  final n = p.width * p.height;
  final out = Uint8List(n * 4);
  final colors = [for (final c in p.palette) (c.r, c.g, c.b)];
  for (var i = 0; i < n; i++) {
    final r = p.idmap[i];
    final o = i * 4;
    final line = showOutline && p.outline[i] == 1;
    if (r >= 0 && filled[r] == 1 && !line) {
      final c = colors[p.regionColor[r]];
      out[o] = c.$1;
      out[o + 1] = c.$2;
      out[o + 2] = c.$3;
    } else if (line) {
      out[o] = 0;
      out[o + 1] = 0;
      out[o + 2] = 0;
    } else {
      out[o] = 255;
      out[o + 1] = 255;
      out[o + 2] = 255;
    }
    out[o + 3] = 255;
  }
  return out;
}

/// Colours one region in place in [rgba] (keeps the outline black).
void paintRegion(Puzzle p, Uint8List rgba, int region, Uint8List filled) {
  final c = p.palette[p.regionColor[region]];
  final n = p.width * p.height;
  for (var i = 0; i < n; i++) {
    if (p.idmap[i] != region || p.outline[i] == 1) continue;
    final o = i * 4;
    rgba[o] = c.r;
    rgba[o + 1] = c.g;
    rgba[o + 2] = c.b;
  }
  filled[region] = 1;
}

/// Overlay for the selected colour: a grey-and-white checker pattern on every
/// unfilled region of [color], transparent elsewhere, so those zones stand out.
/// [cell] is the checker square size in picture pixels.
Uint8List highlightRgba(Puzzle p, Uint8List filled, int color, {int? cell}) {
  final w = p.width;
  final n = w * p.height;
  final c = cell ?? (w / 120).round().clamp(3, 16);
  final out = Uint8List(n * 4);
  for (var i = 0; i < n; i++) {
    final r = p.idmap[i];
    if (r < 0 || filled[r] == 1 || p.regionColor[r] != color || p.outline[i] == 1) continue;
    final x = i % w, y = i ~/ w;
    final dark = ((x ~/ c) + (y ~/ c)).isEven;
    final o = i * 4;
    final v = dark ? 196 : 236;
    out[o] = v;
    out[o + 1] = v;
    out[o + 2] = v;
    out[o + 3] = 255;
  }
  return out;
}

Future<ui.Image> decodeRgba(Uint8List rgba, int width, int height) async {
  final buffer = await ui.ImmutableBuffer.fromUint8List(rgba);
  final desc = ui.ImageDescriptor.raw(buffer, width: width, height: height, pixelFormat: ui.PixelFormat.rgba8888);
  final codec = await desc.instantiateCodec();
  final frame = await codec.getNextFrame();
  return frame.image;
}
