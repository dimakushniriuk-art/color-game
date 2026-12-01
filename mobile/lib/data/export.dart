import 'package:flutter/foundation.dart';
import 'package:gal/gal.dart';
import 'package:image/image.dart' as img;

/// Encodes the colour buffer as PNG in a background isolate.
Future<Uint8List> encodeRgbaPng(Uint8List rgba, int width, int height) =>
    compute(_encodeTop, (rgba, width, height));

Uint8List _encodeTop((Uint8List, int, int) a) {
  final (rgba, width, height) = a;
  final image = img.Image.fromBytes(width: width, height: height, bytes: rgba.buffer, numChannels: 4);
  return Uint8List.fromList(img.encodePng(image));
}

/// Saves the picture to the device photo gallery.
Future<void> saveToGallery(Uint8List rgba, int width, int height, String name) async {
  final png = await encodeRgbaPng(rgba, width, height);
  await Gal.putImageBytes(png, name: name);
}
