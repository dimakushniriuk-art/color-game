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
  /// Where to print the region number, in image pixels; [labelSize] is the radius of
  /// the largest circle that fits in the region there.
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

  // Label position: the centre of the largest circle that fits inside the region
  // (chamfer 3-4 distance transform), so the number sits in the widest part of the zone.
  final regions = regionColor.length;
  final area = Int32List(regions);
  const inf = 1 << 30;
  final dist = Int32List(n);
  for (var y = 0, i = 0; y < h; y++) {
    for (var x = 0; x < w; x++, i++) {
      final r = idmap[i];
      if (r >= 0) area[r]++;
      final edge = x == 0 || y == 0 || x == w - 1 || y == h - 1 ||
          idmap[i - 1] != r || idmap[i + 1] != r || idmap[i - w] != r || idmap[i + w] != r;
      dist[i] = edge ? 0 : inf;
    }
  }
  for (var y = 1; y < h - 1; y++) {
    for (var x = 1; x < w - 1; x++) {
      final i = y * w + x;
      var d = dist[i];
      if (d == 0) continue;
      d = math.min(d, dist[i - 1] + 3);
      d = math.min(d, dist[i - w] + 3);
      d = math.min(d, dist[i - w - 1] + 4);
      d = math.min(d, dist[i - w + 1] + 4);
      dist[i] = d;
    }
  }
  for (var y = h - 2; y >= 1; y--) {
    for (var x = w - 2; x >= 1; x--) {
      final i = y * w + x;
      var d = dist[i];
      if (d == 0) continue;
      d = math.min(d, dist[i + 1] + 3);
      d = math.min(d, dist[i + w] + 3);
      d = math.min(d, dist[i + w + 1] + 4);
      d = math.min(d, dist[i + w - 1] + 4);
      dist[i] = d;
    }
  }
  final bestD = Int32List(regions)..fillRange(0, regions, -1);
  final labelX = Float64List(regions), labelY = Float64List(regions);
  for (var y = 0, i = 0; y < h; y++) {
    for (var x = 0; x < w; x++, i++) {
      final r = idmap[i];
      if (r < 0) continue;
      if (dist[i] > bestD[r]) {
        bestD[r] = dist[i];
        labelX[r] = x + 0.5;
        labelY[r] = y + 0.5;
      }
    }
  }
  // Radius (image px) of the largest circle that fits in the region.
  final labelSize = Float64List(regions);
  for (var r = 0; r < regions; r++) {
    labelSize[r] = math.max(0.5, bestD[r] / 3.0 + 0.5);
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
    final done = r >= 0 && filled[r] == 1;
    // A coloured zone hides the outline that runs through it.
    final line = showOutline && p.outline[i] == 1 && !done;
    if (done) {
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

/// Colours one region in place in [rgba], outline pixels inside it included.
void paintRegion(Puzzle p, Uint8List rgba, int region, Uint8List filled) {
  final c = p.palette[p.regionColor[region]];
  final n = p.width * p.height;
  for (var i = 0; i < n; i++) {
    if (p.idmap[i] != region) continue;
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
