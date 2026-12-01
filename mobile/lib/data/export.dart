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

/// Downscaled PNG for gallery tiles (longest side [max] px), encoded in a background isolate.
Future<Uint8List> encodePreview(Uint8List rgba, int width, int height, {int max = 400}) =>
    compute(_previewTop, (rgba, width, height, max));

Uint8List _previewTop((Uint8List, int, int, int) a) {
  final (rgba, width, height, max) = a;
  var image = img.Image.fromBytes(width: width, height: height, bytes: rgba.buffer, numChannels: 4);
  if (width > max || height > max) {
    image = width >= height
        ? img.copyResize(image, width: max, interpolation: img.Interpolation.average)
        : img.copyResize(image, height: max, interpolation: img.Interpolation.average);
  }
  return Uint8List.fromList(img.encodePng(image));
}
