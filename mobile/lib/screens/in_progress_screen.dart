import 'dart:async';
import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../data/catalog.dart';
import '../data/puzzle.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'play_screen.dart';

/// Figma "Gallery/ColourSpace/In Progress": opened from the gallery for a picture that was
/// started but not finished. The picture area replays the colouring in the order the zones
/// were painted, from the bare outline; below are the title and "Colour Again" / "Continue".
class InProgressScreen extends StatefulWidget {
  const InProgressScreen({super.key, required this.art});
  final Artwork art;

  @override
  State<InProgressScreen> createState() => _InProgressScreenState();
}

class _InProgressScreenState extends State<InProgressScreen> {
  /// Number of animation steps for the whole replay (about 4 s at 66 ms a step).
  static const _steps = 60;
  static const _stepTime = Duration(milliseconds: 66);
  static const _hold = Duration(milliseconds: 1800);

  Puzzle? _puzzle;
  ui.Image? _image;
  Object? _error;
  Timer? _timer;
  bool _disposed = false;

  @override
  void initState() {
    super.initState();
    _start();
  }

  @override
  void dispose() {
    _disposed = true;
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _start() async {
    try {
      final p = await loadPuzzle(widget.art);
      final order = [
        for (final r in appState.work(widget.art.id)?.filled ?? const <int>[])
          if (r >= 0 && r < p.regionCount) r,
      ];
      // Pixel list of each region, built in one pass so each step only touches its own pixels.
      final counts = Int32List(p.regionCount + 1);
      for (final r in p.idmap) {
        if (r >= 0) counts[r + 1]++;
      }
      for (var r = 0; r < p.regionCount; r++) {
        counts[r + 1] += counts[r];
      }
      final pixels = Int32List(counts[p.regionCount]);
      final next = Int32List.fromList(counts.sublist(0, p.regionCount));
      for (var i = 0; i < p.idmap.length; i++) {
        final r = p.idmap[i];
        if (r >= 0) pixels[next[r]++] = i;
      }
      final empty = Uint8List(p.regionCount);
      if (!mounted) return;
      setState(() => _puzzle = p);
      await _replay(p, order, empty, counts, pixels);
    } catch (e) {
      if (mounted) setState(() => _error = e);
    }
  }

  /// Plays the replay, holds the result, then starts again until the screen closes.
  Future<void> _replay(Puzzle p, List<int> order, Uint8List empty, Int32List start, Int32List pixels) async {
    final colors = [for (final c in p.palette) (c.r, c.g, c.b)];
    final perStep = order.isEmpty ? 1 : (order.length / _steps).ceil();
    while (!_disposed) {
      final rgba = composeRgba(p, empty);
      await _show(rgba, p);
      await Future<void>.delayed(const Duration(milliseconds: 500));
      for (var k = 0; k < order.length && !_disposed; k += perStep) {
        for (var j = k; j < k + perStep && j < order.length; j++) {
          final r = order[j];
          final c = colors[p.regionColor[r]];
          for (var q = start[r]; q < start[r + 1]; q++) {
            final o = pixels[q] * 4;
            rgba[o] = c.$1;
            rgba[o + 1] = c.$2;
            rgba[o + 2] = c.$3;
          }
        }
        await _show(rgba, p);
        await Future<void>.delayed(_stepTime);
      }
      await Future<void>.delayed(_hold);
    }
  }

  Future<void> _show(Uint8List rgba, Puzzle p) async {
    final img = await decodeRgba(rgba, p.width, p.height);
    if (_disposed) return;
    setState(() => _image = img);
  }

  Future<void> _colourAgain() async {
    await appState.restart(widget.art.id);
    if (!mounted) return;
    Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => PlayScreen(art: widget.art)));
  }

  void _continue() {
    Navigator.of(context).pushReplacement(MaterialPageRoute(builder: (_) => PlayScreen(art: widget.art)));
  }

  @override
  Widget build(BuildContext context) {
    final a = widget.art;
    final padding = MediaQuery.paddingOf(context);
    final sub = AppText.bodyM.copyWith(color: AppColors.textPrimary.withValues(alpha: 0.6));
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
                child: _error != null
                    ? Center(child: Text('Non riesco a caricare il disegno.', style: AppText.bodyM))
                    : _puzzle == null || _image == null
                        ? const Center(child: CircularProgressIndicator())
                        : RawImage(image: _image, fit: BoxFit.cover, filterQuality: FilterQuality.medium),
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
                    if (a.artist != null) ...[
                      const SizedBox(height: 6),
                      Text(a.artist!, style: sub, textAlign: TextAlign.center),
                    ],
                    if (a.year != null) ...[
                      const SizedBox(height: 6),
                      Text(a.year!, style: sub, textAlign: TextAlign.center),
                    ],
                  ],
                ),
              ),
              Positioned(
                top: padding.top + 8,
                right: 24,
                child: RoundIconButton(
                  icon: 'close',
                  background: AppColors.textPrimary,
                  foreground: AppColors.textInverse,
                  onTap: () => Navigator.of(context).pop(),
                ),
              ),
              Positioned(
                left: 24,
                right: 24,
                bottom: 21 + padding.bottom,
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Flexible(
                      child: PillButton(
                        label: 'Colora di nuovo',
                        icon: 'arrow_circle',
                        background: AppColors.surface,
                        foreground: AppColors.textPrimary,
                        onTap: _colourAgain,
                      ),
                    ),
                    const SizedBox(width: 12),
                    PillButton(label: 'Continua', onTap: _continue),
                  ],
                ),
              ),
            ],
          );
        },
      ),
    );
  }
}
