import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';
import 'package:flutter/painting.dart' show MatrixUtils;
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';

import '../app_state.dart';
import '../data/ads.dart';
import '../data/catalog.dart';
import '../data/export.dart';
import '../data/puzzle.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'complete_screen.dart';

/// Colouring screen: pinch to zoom, pick a colour, tap a highlighted region to fill it.
class PlayScreen extends StatefulWidget {
  const PlayScreen({super.key, required this.art});
  final Artwork art;

  @override
  State<PlayScreen> createState() => _PlayScreenState();
}

class _PlayScreenState extends State<PlayScreen> {
  final _zoom = TransformationController();
  Puzzle? _puzzle;
  Uint8List? _rgba;
  Uint8List? _filled;
  ui.Image? _image;
  /// Sketch lines as a vector path (picture px): drawn on top, sharp at any zoom.
  ui.Path? _lines;
  /// Checker overlay on the unfilled zones of the selected colour.
  ui.Image? _highlight;
  int _highlightToken = 0;
  List<int> _remaining = [];
  /// Coloured regions in the order they were painted.
  final List<int> _order = [];
  int? _selected;
  Size _viewport = Size.zero;
  Object? _error;
  bool _finishing = false;
  int? _hintRegion;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    // Leaving mid-way: keep the current progress as the gallery preview.
    final p = _puzzle, rgba = _rgba;
    if (!_finishing && p != null && rgba != null && _filled!.contains(1)) {
      final id = widget.art.id;
      encodePreview(Uint8List.fromList(rgba), p.width, p.height).then((png) => appState.savePreview(id, png));
    }
    _zoom.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    try {
      final p = await loadPuzzle(widget.art);
      final filled = Uint8List(p.regionCount);
      final saved = appState.work(widget.art.id);
      if (saved != null) {
        for (final r in saved.filled) {
          if (r < filled.length && filled[r] == 0) {
            filled[r] = 1;
            _order.add(r);
          }
        }
      }
      // With vector lines the picture is drawn without the pixel outline: the path goes on top.
      final rgba = composeRgba(p, filled, showOutline: !p.hasVectorLines);
      final img = await decodeRgba(rgba, p.width, p.height);
      final lines = p.hasVectorLines ? buildPath(p.sketchOps!) : null;
      // The numbers are laid out once and cached, so the font must be ready first.
      await GoogleFonts.pendingFonts([GoogleFonts.outfit(fontWeight: FontWeight.w500)]);
      if (!mounted) return;
      setState(() {
        _puzzle = p;
        _filled = filled;
        _rgba = rgba;
        _image = img;
        _lines = lines;
        _remaining = _countRemaining(p, filled);
        _selected = _firstAvailable(0);
      });
      _updateHighlight();
    } catch (e) {
      if (mounted) setState(() => _error = e);
    }
  }

  void _select(int i) {
    setState(() {
      _selected = i;
      _hintRegion = null;
    });
    _updateHighlight();
  }

  /// Rebuilds the checker overlay for the selected colour (after a fill or a colour change).
  Future<void> _updateHighlight() async {
    final p = _puzzle;
    final sel = _selected;
    final token = ++_highlightToken;
    if (p == null || sel == null) {
      setState(() => _highlight = null);
      return;
    }
    final img = await decodeRgba(highlightRgba(p, _filled!, sel), p.width, p.height);
    if (!mounted || token != _highlightToken) return;
    setState(() => _highlight = img);
  }

  List<int> _countRemaining(Puzzle p, Uint8List filled) {
    final left = List<int>.filled(p.palette.length, 0);
    for (var r = 0; r < p.regionCount; r++) {
      if (filled[r] == 0) left[p.regionColor[r]]++;
    }
    return left;
  }

  int? _firstAvailable(int from) {
    final n = _remaining.length;
    for (var k = 0; k < n; k++) {
      final i = (from + k) % n;
      if (_remaining[i] > 0) return i;
    }
    return null;
  }

  int? _nextAvailable(int from) {
    for (var i = from + 1; i < _remaining.length; i++) {
      if (_remaining[i] > 0) return i;
    }
    for (var i = from - 1; i >= 0; i--) {
      if (_remaining[i] > 0) return i;
    }
    return null;
  }

  Future<void> _fill(int region) async {
    final p = _puzzle!;
    final filled = _filled!;
    paintRegion(p, _rgba!, region, filled);
    final color = p.regionColor[region];
    _remaining[color]--;
    final img = await decodeRgba(_rgba!, p.width, p.height);
    // Kept in painting order, so the "In progress" screen can replay it.
    _order.add(region);
    final filledList = List<int>.of(_order);
    await appState.saveProgress(widget.art, p.regionCount, filledList);
    if (!mounted) return;

    var selected = _selected;
    if (_remaining[color] == 0) {
      if (appState.settings.vibration) HapticFeedback.mediumImpact();
      if (appState.settings.switchColor) {
        // Next colour to the right; if none, the nearest one to the left (requirements 6.12).
        selected = _nextAvailable(color);
      } else if (selected == color) {
        selected = null;
      }
    }
    setState(() {
      _image = img;
      _selected = selected;
    });
    _updateHighlight();

    if (_remaining.every((x) => x == 0)) {
      _finishing = true;
      final finalRgba = composeRgba(p, filled, showOutline: false);
      await appState.markCompleted(widget.art, p.regionCount, filledList);
      await appState.savePreview(widget.art.id, await encodePreview(finalRgba, p.width, p.height));
      if (!mounted) return;
      Navigator.of(context).pushReplacement(MaterialPageRoute(
        builder: (_) => CompleteScreen(
          art: widget.art,
          rgba: finalRgba,
          width: p.width,
          height: p.height,
          puzzle: p,
          order: filledList,
        ),
      ));
    }
  }

  /// Finger tolerance around a zone, in screen px: a tap this close to an unfilled zone
  /// of the selected colour still paints it.
  static const _tapTolerance = 18.0;

  void _onTap(Offset local, double childWidth) {
    final p = _puzzle;
    if (p == null || _finishing) return;
    final scale = p.width / childWidth; // picture px per child px
    final x = (local.dx * scale).floor();
    final y = (local.dy * scale).floor();
    if (x < 0 || y < 0 || x >= p.width || y >= p.height) return;
    final sel = _selected;
    if (sel == null) return;
    bool target(int r) => r >= 0 && _filled![r] == 0 && p.regionColor[r] == sel;
    final region = p.idmap[y * p.width + x];
    if (target(region)) {
      _fill(region);
      return;
    }
    // Nearest matching zone within the finger tolerance (converted to picture px at the current zoom).
    final zoom = _zoom.value.getMaxScaleOnAxis();
    final radius = (_tapTolerance / zoom * scale).ceil().clamp(1, 80);
    var best = -1, bestD = radius * radius + 1;
    for (var dy = -radius; dy <= radius; dy++) {
      final yy = y + dy;
      if (yy < 0 || yy >= p.height) continue;
      for (var dx = -radius; dx <= radius; dx++) {
        final d = dx * dx + dy * dy;
        if (d >= bestD) continue;
        final xx = x + dx;
        if (xx < 0 || xx >= p.width) continue;
        final r = p.idmap[yy * p.width + xx];
        if (target(r)) {
          best = r;
          bestD = d;
        }
      }
    }
    if (best >= 0) {
      _fill(best);
      return;
    }
    if (region < 0 || _filled![region] == 1) return;
    final color = p.regionColor[region];
    ScaffoldMessenger.of(context)
      ..hideCurrentSnackBar()
      ..showSnackBar(SnackBar(content: Text('This area is colour ${p.palette[color].number}. Pick that colour first.')));
  }

  /// Hint: highlights one unfilled region of the chosen colour and zooms to it.
  Future<void> _hint() async {
    final p = _puzzle;
    final sel = _selected;
    if (p == null || sel == null) return;
    final region = List.generate(p.regionCount, (i) => i).firstWhere(
          (r) => _filled![r] == 0 && p.regionColor[r] == sel,
          orElse: () => -1,
        );
    if (region < 0) return;
    // The first hint is free; every later one needs a fully watched rewarded video (8.4, 8.5).
    if (appState.freeHint) {
      await appState.useFreeHint();
    } else {
      final result = await rewardedAds.show(context);
      if (!mounted) return;
      if (result != AdResult.completed) {
        ScaffoldMessenger.of(context)
          ..hideCurrentSnackBar()
          ..showSnackBar(SnackBar(
            content: Text(result == AdResult.unavailable
                ? 'No video is available right now. Please try again later.'
                : 'Watch the whole video to get a hint.'),
          ));
        return;
      }
    }
    if (!mounted) return;
    final childWidth = _viewport.width;
    final s = childWidth / p.width;
    final x = p.labelX[region] * s, y = p.labelY[region] * s;
    const zoom = 3.0;
    _zoom.value = Matrix4.identity()
      ..translateByDouble(_viewport.width / 2 - zoom * x, _viewport.height / 2 - zoom * y, 0, 1)
      ..scaleByDouble(zoom, zoom, 1, 1);
    setState(() => _hintRegion = region);
  }

  @override
  Widget build(BuildContext context) {
    final p = _puzzle;
    return Scaffold(
      backgroundColor: AppColors.bg,
      body: SafeArea(
        child: Column(
          children: [
            _topBar(),
            Expanded(
              child: _error != null
                  ? Center(child: Text('Could not load this picture.', style: AppText.bodyM))
                  : p == null
                      ? const Center(child: CircularProgressIndicator())
                      : LayoutBuilder(builder: (context, c) {
                          final w = c.maxWidth;
                          final h = w * p.height / p.width;
                          final fits = h <= c.maxHeight;
                          final childW = fits ? w : c.maxHeight * p.width / p.height;
                          final childH = childW * p.height / p.width;
                          _viewport = c.biggest;
                          return InteractiveViewer(
                            transformationController: _zoom,
                            minScale: 1,
                            maxScale: 12,
                            child: SizedBox(
                              width: childW,
                              height: childH,
                              child: GestureDetector(
                                behavior: HitTestBehavior.opaque,
                                onTapUp: (d) => _onTap(d.localPosition, childW),
                                child: Stack(
                                  children: [
                                    // Picture + checker + vector lines: repaints only after a fill or a colour change.
                                    RepaintBoundary(
                                      child: CustomPaint(
                                        size: Size(childW, childH),
                                        painter: _PicturePainter(image: _image, highlight: _highlight, lines: _lines, puzzle: p),
                                      ),
                                    ),
                                    // Numbers: laid out again at every zoom step.
                                    CustomPaint(
                                      size: Size(childW, childH),
                                      painter: _LabelPainter(
                                        zoom: _zoom,
                                        viewport: c.biggest,
                                        puzzle: p,
                                        filled: _filled!,
                                        selected: _selected,
                                        hintRegion: _hintRegion,
                                        filledVersion: _order.length,
                                      ),
                                    ),
                                  ],
                                ),
                              ),
                            ),
                          );
                        }),
            ),
            if (p != null) _palette(p),
          ],
        ),
      ),
    );
  }

  /// Figma ActionBar: round back button on the left, hint counter pill on the right.
  Widget _topBar() {
    final canHint = _puzzle != null && _selected != null;
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 8, 24, 8),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          RoundIconButton(icon: 'arrow_left', onTap: () => Navigator.of(context).pop()),
          Material(
            color: AppColors.surface,
            shape: const StadiumBorder(),
            clipBehavior: Clip.antiAlias,
            child: InkWell(
              onTap: canHint ? _hint : null,
              child: SizedBox(
                width: 101,
                height: 62,
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    const Icon(Icons.lightbulb, size: 28, color: AppColors.yellow),
                    const SizedBox(width: 8),
                    // 1 while the free hint is unused; then a video icon (hint after a rewarded video).
                    appState.freeHint
                        ? Text('1', style: AppText.bodyL)
                        : const Icon(Icons.smart_display_outlined, size: 24, color: AppColors.textPrimary),
                  ],
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }

  /// Figma ToolBar: dark panel with a row of colour circles; only colours with unfilled regions are shown.
  Widget _palette(Puzzle p) {
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.fromLTRB(0, 12, 0, 32),
      decoration: const BoxDecoration(
        color: AppColors.panel,
        borderRadius: BorderRadius.vertical(top: Radius.circular(38)),
      ),
      child: SingleChildScrollView(
        scrollDirection: Axis.horizontal,
        // The selected circle and its wave bump rise above the panel, so nothing is clipped.
        clipBehavior: Clip.none,
        padding: const EdgeInsets.fromLTRB(24, 12, 24, 0),
        child: Row(
          children: [
            for (var i = 0; i < p.palette.length; i++)
              if (_remaining[i] > 0)
                Padding(
                  padding: const EdgeInsets.only(right: 12),
                  child: _ColorChip(
                    entry: p.palette[i],
                    left: _remaining[i],
                    showLeft: appState.settings.colorLeft,
                    selected: _selected == i,
                    onTap: () => _select(i),
                  ),
                ),
          ],
        ),
      ),
    );
  }
}

/// 48 px colour circle. The selected one rises above the panel on a wave-shaped bump and gets a ring.
class _ColorChip extends StatelessWidget {
  const _ColorChip({required this.entry, required this.left, required this.showLeft, required this.selected, required this.onTap});
  final PaletteEntry entry;
  final int left;
  final bool showLeft;
  final bool selected;
  final VoidCallback onTap;

  /// How far the selected circle rises.
  static const raise = 22.0;

  @override
  Widget build(BuildContext context) => GestureDetector(
        onTap: onTap,
        child: TweenAnimationBuilder<double>(
          tween: Tween(end: selected ? 1 : 0),
          duration: const Duration(milliseconds: 220),
          curve: Curves.easeOutCubic,
          builder: (context, t, _) => Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Stack(
                clipBehavior: Clip.none,
                children: [
                  if (t > 0)
                    Positioned.fill(child: CustomPaint(painter: _WavePainter(t: t, color: AppColors.panel))),
                  Transform.translate(
                    offset: Offset(0, -raise * t),
                    child: Container(
                      width: 48,
                      height: 48,
                      alignment: Alignment.center,
                      decoration: BoxDecoration(
                        color: entry.color,
                        shape: BoxShape.circle,
                        border: Border.all(
                          color: AppColors.textPrimary.withValues(alpha: 0.2 * t),
                          width: 3,
                        ),
                      ),
                      child: Text('${entry.number}', style: AppText.digit(20, _readableOn(entry.color))),
                    ),
                  ),
                ],
              ),
              if (showLeft) Text('$left', style: AppText.captionXS),
            ],
          ),
        ),
      );

  Color _readableOn(Color c) => c.computeLuminance() > 0.5 ? AppColors.textInverse : AppColors.textPrimary;
}

/// Draws the picture, the checker overlay of the selected colour and the sketch lines.
/// The lines are a vector path, so they stay continuous and sharp at any zoom.
class _PicturePainter extends CustomPainter {
  _PicturePainter({required this.image, required this.highlight, required this.lines, required this.puzzle});
  final ui.Image? image;
  final ui.Image? highlight;
  final ui.Path? lines;
  final Puzzle puzzle;

  static final _ink = Paint()
    ..color = const Color(0xFF1C1C1C)
    ..isAntiAlias = true;

  @override
  void paint(Canvas canvas, Size size) {
    if (image == null) return;
    final s = size.width / puzzle.width;
    canvas.save();
    canvas.scale(s);
    canvas.drawImage(image!, Offset.zero, Paint()..filterQuality = FilterQuality.medium);
    if (highlight != null) {
      // Nearest-neighbour keeps the checker squares crisp when zoomed in.
      canvas.drawImage(highlight!, Offset.zero, Paint()..filterQuality = FilterQuality.none);
    }
    if (lines != null) canvas.drawPath(lines!, _ink);
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _PicturePainter old) =>
      old.image != image || old.highlight != highlight || old.lines != lines;
}

/// Numbers of the unfilled regions, recomputed at every zoom step: a number shows when its
/// region is big enough on screen, grows with the zoom up to a readable maximum, and small
/// regions reveal their numbers as the user zooms in. Only the visible part is drawn.
/// Numbers of the selected colour are dark, the others grey.
class _LabelPainter extends CustomPainter {
  _LabelPainter({
    required this.zoom,
    required this.viewport,
    required this.puzzle,
    required this.filled,
    required this.selected,
    required this.hintRegion,
    required this.filledVersion,
  }) : super(repaint: zoom);
  final TransformationController zoom;
  final Size viewport;
  final Puzzle puzzle;
  final Uint8List filled;
  final int? selected;
  final int? hintRegion;
  /// Changes after every fill, so the painter knows the filled flags changed.
  final int filledVersion;

  /// A region shows its number when the largest circle inside it is at least this big on screen (radius, px).
  static const _minScreenRadius = 7.0;
  /// Number height on screen: about the region's inner radius, between these limits (logical px).
  static const _minScreenFont = 9.0;
  static const _maxScreenFont = 22.0;
  static const _base = 100.0;
  static final _cache = <(int, bool), TextPainter>{};

  static TextPainter _label(int number, bool dark) => _cache.putIfAbsent((number, dark), () {
        return TextPainter(
          text: TextSpan(
            text: '$number',
            style: GoogleFonts.outfit(
              fontSize: _base,
              fontWeight: FontWeight.w500,
              color: dark ? const Color(0xFF171717) : const Color(0xFF8C8C8C),
            ),
          ),
          textDirection: TextDirection.ltr,
        )..layout();
      });

  @override
  void paint(Canvas canvas, Size size) {
    final s = size.width / puzzle.width;
    final m = zoom.value;
    final k = s * m.getMaxScaleOnAxis(); // screen px per picture px
    // Visible part of the picture, in picture px (with a margin for half-visible numbers).
    final visible = MatrixUtils.inverseTransformRect(m, Offset.zero & viewport);
    final vx0 = visible.left / s - 20, vy0 = visible.top / s - 20, vx1 = visible.right / s + 20, vy1 = visible.bottom / s + 20;
    canvas.save();
    canvas.scale(s);
    for (var r = 0; r < puzzle.regionCount; r++) {
      if (filled[r] == 1) continue;
      final x = puzzle.labelX[r], y = puzzle.labelY[r];
      if (x < vx0 || x > vx1 || y < vy0 || y > vy1) continue;
      final radius = puzzle.labelSize[r] * k; // on screen
      if (radius < _minScreenRadius) continue;
      final fontScreen = (radius * 1.1).clamp(_minScreenFont, _maxScreenFont);
      final font = fontScreen / k; // picture px
      final c = puzzle.regionColor[r];
      final tp = _label(puzzle.palette[c].number, c == selected);
      final f = font / _base;
      canvas.save();
      canvas.translate(x - tp.width * f / 2, y - tp.height * f / 2);
      canvas.scale(f);
      tp.paint(canvas, Offset.zero);
      canvas.restore();
    }
    if (hintRegion != null) {
      final r = hintRegion!;
      canvas.drawCircle(
        Offset(puzzle.labelX[r], puzzle.labelY[r]),
        puzzle.labelSize[r] * 1.2,
        Paint()
          ..color = AppColors.accent
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3 / k,
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _LabelPainter old) =>
      old.selected != selected || old.hintRegion != hintRegion || old.filledVersion != filledVersion || old.viewport != viewport;
}

/// Panel-coloured wave bump behind the selected circle. Drawn in the circle's own
/// coordinates: the panel's top edge is 24 px above the resting circle (panel and scroller padding).
class _WavePainter extends CustomPainter {
  _WavePainter({required this.t, required this.color});
  final double t;
  final Color color;

  static const _edge = -24.0; // panel top edge
  static const _halfWidth = 54.0;
  static const _peak = -34.0; // 10 px above the panel edge when fully raised

  @override
  void paint(Canvas canvas, Size size) {
    final cx = size.width / 2;
    final top = _edge + (_peak - _edge) * t;
    final w = _halfWidth;
    final path = Path()
      ..moveTo(cx - w, _edge)
      ..cubicTo(cx - w * 0.5, _edge, cx - w * 0.55, top, cx, top)
      ..cubicTo(cx + w * 0.55, top, cx + w * 0.5, _edge, cx + w, _edge)
      ..lineTo(cx + w, 0)
      ..lineTo(cx - w, 0)
      ..close();
    canvas.drawPath(path, Paint()..color = color);
  }

  @override
  bool shouldRepaint(_WavePainter old) => old.t != t || old.color != color;
}
