import 'dart:convert';
import 'dart:typed_data';

import 'package:flutter_test/flutter_test.dart';
import 'package:image/image.dart' as img;
import 'package:colour_app/data/puzzle.dart';

/// 4x2 picture: left half is region id 1 (colour 1), right half is region id 258 (colour 2).
/// Region ids are encoded as R + G*256 + B*65536, as the Studio's zone map does.
Uint8List _idmap() {
  final im = img.Image(width: 4, height: 2, numChannels: 4);
  for (var y = 0; y < 2; y++) {
    for (var x = 0; x < 4; x++) {
      final id = x < 2 ? 1 : 258;
      im.setPixelRgba(x, y, id & 0xff, (id >> 8) & 0xff, 0, 255);
    }
  }
  return Uint8List.fromList(img.encodePng(im));
}

void main() {
  test('parses palette, regions and id map', () {
    final raw = RawPackage(
      paletteJson: jsonEncode([
        {'color_id': 0, 'color_number': 1, 'hex': '#B44333'},
        {'color_id': 1, 'color_number': 2, 'hex': '#2F4A6B'},
      ]),
      regionsJson: jsonEncode([
        {'region_id': 1, 'color_id': 0},
        {'region_id': 258, 'color_id': 1},
      ]),
      idmapPng: _idmap(),
    );
    final p = parsePackage(raw);
    expect(p.width, 4);
    expect(p.height, 2);
    expect(p.regionCount, 2);
    expect(p.regionsPerColor(), [1, 1]);
    expect(p.idmap[0], 0);
    expect(p.idmap[3], 1);
    expect(p.area[0], 4);
    expect(p.palette[1].r, 0x2F);
  });

  test('colouring one region changes only its pixels and keeps the outline', () {
    final raw = RawPackage(
      paletteJson: jsonEncode([
        {'color_id': 0, 'color_number': 1, 'hex': '#B44333'},
        {'color_id': 1, 'color_number': 2, 'hex': '#2F4A6B'},
      ]),
      regionsJson: jsonEncode([
        {'region_id': 1, 'color_id': 0},
        {'region_id': 258, 'color_id': 1},
      ]),
      idmapPng: _idmap(),
    );
    final p = parsePackage(raw);
    final filled = Uint8List(p.regionCount);
    final rgba = composeRgba(p, filled);
    // Unfilled: white everywhere (no outline in this test picture).
    expect(rgba.sublist(0, 4), [255, 255, 255, 255]);
    paintRegion(p, rgba, 0, filled);
    expect(filled[0], 1);
    expect(rgba.sublist(0, 4), [0xB4, 0x43, 0x33, 255]); // region 0 pixel coloured
    expect(rgba.sublist(12, 16), [255, 255, 255, 255]); // region 1 still white
  });
}
