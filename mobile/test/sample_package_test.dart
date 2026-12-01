import 'dart:io';
import 'dart:typed_data';

import 'package:colour_app/data/puzzle.dart';
import 'package:flutter_test/flutter_test.dart';

/// Real package exported by the Studio ("pintores-del-Renacimiento-2", 936 x 936).
void main() {
  test('parses a real Studio package', () {
    const dir = 'test/fixtures/sample';
    final p = parsePackage(RawPackage(
      paletteJson: File('$dir/palette.json').readAsStringSync(),
      regionsJson: File('$dir/regions.json').readAsStringSync(),
      idmapPng: File('$dir/regions_idmap.png').readAsBytesSync(),
      outlinePng: File('$dir/outline.png').readAsBytesSync(),
    ));
    expect(p.width, 936);
    expect(p.height, 936);
    expect(p.palette.length, 109);
    expect(p.regionCount, 422);
    // Every pixel belongs to a known region (id = R + G*256 + B*65536).
    expect(p.idmap.every((id) => id >= 0 && id < p.regionCount), isTrue);
    // Every region has a label point inside the picture.
    for (var r = 0; r < p.regionCount; r++) {
      expect(p.labelX[r], inInclusiveRange(0, p.width));
      expect(p.labelY[r], inInclusiveRange(0, p.height));
    }
    expect(p.outline.where((v) => v == 1).length, greaterThan(0));

    // Checker overlay covers exactly the unfilled pixels of the chosen colour.
    final filled = Uint8List(p.regionCount);
    final color = p.regionColor[0];
    final hl = highlightRgba(p, filled, color);
    for (var i = 0; i < p.width * p.height; i += 97) {
      final r = p.idmap[i];
      final expected = p.regionColor[r] == color && p.outline[i] == 0;
      expect(hl[i * 4 + 3] == 255, expected);
    }
    filled.fillRange(0, p.regionCount, 1);
    expect(highlightRgba(p, filled, color).every((v) => v == 0), isTrue);
  });
}
