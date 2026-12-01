import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';

import '../data/catalog.dart';
import '../data/puzzle.dart';
import '../theme.dart';
import '../widgets/common.dart';

/// Shown when the last region is coloured. First the completion animation (about 15 s): the
/// picture builds up from the outline in the real order the zones were painted. Then the
/// finished picture full width, its title, and "Continue". A tap on the picture skips the animation.
class CompleteScreen extends StatefulWidget {
  const CompleteScreen({
    super.key,
    required this.art,
    required this.rgba,
    required this.width,
    required this.height,
    this.puzzle,
    this.order,
  });
  final Artwork art;
  /// The finished picture (no outline).
  final Uint8List rgba;
  final int width, height;
  /// With [puzzle] and [order] the completion animation plays first.
  final Puzzle? puzzle;
  final List<int>? order;

  @override
  State<CompleteScreen> createState() => _CompleteScreenState();
}

class _CompleteScreenState extends State<CompleteScreen> {
  static const _duration = Duration(seconds: 15);
  ui.Image? _shown;
  bool _done = false;
  bool _disposed = false;

  @override
  void initState() {
    super.initState();
    _animate();
  }

  @override
  void dispose() {
    _disposed = true;
    super.dispose();
  }

  Future<void> _show(Uint8List rgba, {bool last = false}) async {
    final img = await decodeRgba(rgba, widget.width, widget.height);
    // Once finished, a late animation frame must not cover the final picture.
    if (_disposed || (_done && !last)) return;
    setState(() => _shown = img);
  }

  Future<void> _finish() async {
    if (_done) return;
    _done = true;
    await _show(widget.rgba, last: true);
  }

  Future<void> _animate() async {
    final p = widget.puzzle;
    final order = widget.order;
    if (p == null || order == null || order.isEmpty) return _finish();
    // Pixel list of each region, so each step only touches its own pixels.
    final start = Int32List(p.regionCount + 1);
    for (final r in p.idmap) {
      if (r >= 0) start[r + 1]++;
    }
    for (var r = 0; r < p.regionCount; r++) {
      start[r + 1] += start[r];
    }
    final pixels = Int32List(start[p.regionCount]);
    final next = Int32List.fromList(start.sublist(0, p.regionCount));
    for (var i = 0; i < p.idmap.length; i++) {
      final r = p.idmap[i];
      if (r >= 0) pixels[next[r]++] = i;
    }
    final rgba = composeRgba(p, Uint8List(p.regionCount));
    await _show(rgba);
    final steps = order.length < 150 ? order.length : 150;
    final perStep = (order.length / steps).ceil();
    final stepTime = Duration(milliseconds: _duration.inMilliseconds ~/ steps);
    final fill = p.fill;
    for (var k = 0; k < order.length; k += perStep) {
      if (_disposed || _done) return;
      for (var j = k; j < k + perStep && j < order.length; j++) {
        final r = order[j];
        for (var q = start[r]; q < start[r + 1]; q++) {
          final i = pixels[q];
          rgba[i * 4] = fill[i * 3];
          rgba[i * 4 + 1] = fill[i * 3 + 1];
          rgba[i * 4 + 2] = fill[i * 3 + 2];
        }
      }
      await _show(rgba);
      await Future<void>.delayed(stepTime);
    }
    if (!_disposed) await _finish();
  }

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
                child: GestureDetector(
                  onTap: _finish,
                  child: _shown != null
                      ? RawImage(image: _shown, fit: BoxFit.cover)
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
                child: AnimatedOpacity(
                  opacity: _done ? 1 : 0,
                  duration: const Duration(milliseconds: 400),
                  child: PillButton(
                    label: 'Continue',
                    onTap: _done ? () => Navigator.of(context).popUntil((r) => r.isFirst) : () {},
                  ),
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
