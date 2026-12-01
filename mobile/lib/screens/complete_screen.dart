import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';

import '../data/catalog.dart';
import '../data/puzzle.dart';
import '../theme.dart';
import '../widgets/common.dart';

/// Shown when the last region is coloured: the finished picture full width, its title, and "Continue".
class CompleteScreen extends StatefulWidget {
  const CompleteScreen({super.key, required this.art, required this.rgba, required this.width, required this.height});
  final Artwork art;
  final Uint8List rgba;
  final int width, height;

  @override
  State<CompleteScreen> createState() => _CompleteScreenState();
}

class _CompleteScreenState extends State<CompleteScreen> {
  late final Future<ui.Image> _image = decodeRgba(widget.rgba, widget.width, widget.height);

  @override
  Widget build(BuildContext context) {
    final a = widget.art;
    final meta = [if (a.artist != null) a.artist!, if (a.year != null) a.year!].join(' · ');
    final bottom = MediaQuery.paddingOf(context).bottom;
    return Scaffold(
      backgroundColor: AppColors.bg,
      body: LayoutBuilder(
        builder: (context, c) {
          // Figma frame is 402 x 874: picture 595 high, title block at 619.
          final pictureH = c.maxHeight * 595 / 874;
          final titleTop = c.maxHeight * 619 / 874;
          return Stack(
            children: [
              Positioned(
                top: 0,
                left: 0,
                right: 0,
                height: pictureH,
                child: FutureBuilder<ui.Image>(
                  future: _image,
                  builder: (context, snap) => snap.hasData
                      ? RawImage(image: snap.data, fit: BoxFit.cover)
                      : const ColoredBox(color: AppColors.surface),
                ),
              ),
              Positioned(
                top: pictureH - 44,
                left: 0,
                right: 0,
                child: SizePanel(art: widget.art),
              ),
              Positioned(
                top: titleTop,
                left: 24,
                right: 24,
                child: Column(
                  children: [
                    Text(a.title, style: AppText.titleXS, textAlign: TextAlign.center),
                    if (meta.isNotEmpty)
                      Text(
                        meta,
                        style: AppText.bodyM.copyWith(color: AppColors.textPrimary.withValues(alpha: 0.6)),
                        textAlign: TextAlign.center,
                      ),
                  ],
                ),
              ),
              Positioned(
                left: 24,
                right: 24,
                bottom: 21 + bottom,
                child: PillButton(
                  label: 'Continua',
                  onTap: () => Navigator.of(context).popUntil((r) => r.isFirst),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
