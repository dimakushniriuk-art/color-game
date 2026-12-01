
import 'package:flutter/foundation.dart';
import 'package:material_ui/material_ui.dart';
import 'package:gal/gal.dart';
import 'package:image/image.dart' as img;

import '../data/catalog.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'gallery_screen.dart';

/// Shown when the last region is coloured. Shows the finished picture, offers saving it, and returns to the gallery.
class CompleteScreen extends StatefulWidget {
  const CompleteScreen({super.key, required this.art, required this.rgba, required this.width, required this.height});
  final Artwork art;
  final Uint8List rgba;
  final int width, height;

  @override
  State<CompleteScreen> createState() => _CompleteScreenState();
}

class _CompleteScreenState extends State<CompleteScreen> {
  String? _message;

  Future<void> _save() async {
    setState(() => _message = null);
    try {
      final png = await _encode(widget.rgba, widget.width, widget.height);
      await Gal.putImageBytes(png, name: 'colour_${widget.art.id}');
      if (mounted) setState(() => _message = 'Immagine salvata nella galleria.');
    } catch (_) {
      if (mounted) setState(() => _message = 'Non è stato possibile salvare l\'immagine.');
    }
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.art;
    return Scaffold(
      backgroundColor: AppColors.bg,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              Expanded(
                child: Center(child: _Picture(rgba: widget.rgba, width: widget.width, height: widget.height)),
              ),
              const SizedBox(height: 16),
              Text(a.title, style: AppText.titleXS, textAlign: TextAlign.center),
              if (a.artist != null || a.year != null)
                Text([if (a.artist != null) a.artist!, if (a.year != null) a.year!].join(' · '), style: AppText.bodyXS, textAlign: TextAlign.center),
              const SizedBox(height: 16),
              Row(children: [
                Expanded(child: PrimaryButton(label: 'Salva', icon: Icons.download, onTap: _save)),
                const SizedBox(width: 12),
                Expanded(child: PrimaryButton(label: 'Continua', onTap: () => Navigator.of(context).pushAndRemoveUntil(
                      MaterialPageRoute(builder: (_) => const GalleryScreen()),
                      (_) => false,
                    ))),
              ]),
              if (_message != null) Padding(
                padding: const EdgeInsets.only(top: 12),
                child: Text(_message!, style: AppText.bodyXS, textAlign: TextAlign.center),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _Picture extends StatelessWidget {
  const _Picture({required this.rgba, required this.width, required this.height});
  final Uint8List rgba;
  final int width, height;

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Uint8List>(
      future: _encode(rgba, width, height),
      builder: (context, snap) => snap.hasData
          ? Image.memory(snap.data!, fit: BoxFit.contain, gaplessPlayback: true)
          : const CircularProgressIndicator(),
    );
  }
}

/// Encodes the colour buffer as PNG in a background isolate.
Future<Uint8List> _encode(Uint8List rgba, int width, int height) =>
    compute(_encodeTop, (rgba, width, height));

Uint8List _encodeTop((Uint8List, int, int) a) {
  final (rgba, width, height) = a;
  final image = img.Image.fromBytes(width: width, height: height, bytes: rgba.buffer, numChannels: 4);
  return Uint8List.fromList(img.encodePng(image));
}
