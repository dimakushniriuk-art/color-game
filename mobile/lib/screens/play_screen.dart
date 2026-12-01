import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';

import '../app_state.dart';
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
  /// Checker overlay on the unfilled zones of the selected colour.
  ui.Image? _highlight;
  int _highlightToken = 0;
  List<int> _remaining = [];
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
          if (r < filled.length) filled[r] = 1;
        }
      }
      final rgba = composeRgba(p, filled);
      final img = await decodeRgba(rgba, p.width, p.height);
      if (!mounted) return;
      setState(() {
        _puzzle = p;
        _filled = filled;
        _rgba = rgba;
        _image = img;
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

  Future<void> _fill(int region) async {
    final p = _puzzle!;
    final filled = _filled!;
    paintRegion(p, _rgba!, region, filled);
    final color = p.regionColor[region];
    _remaining[color]--;
    final img = await decodeRgba(_rgba!, p.width, p.height);
    final filledList = [for (var r = 0; r < filled.length; r++) if (filled[r] == 1) r];
    await appState.saveProgress(widget.art, p.regionCount, filledList);
    if (!mounted) return;

    var selected = _selected;
    if (_remaining[color] == 0) {
      if (appState.settings.vibration) HapticFeedback.mediumImpact();
      if (appState.settings.switchColor) {
        selected = _firstAvailable(color + 1) ?? _firstAvailable(0);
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
        builder: (_) => CompleteScreen(art: widget.art, rgba: finalRgba, width: p.width, height: p.height),
      ));
    }
  }

  void _onTap(Offset local, double childWidth) {
    final p = _puzzle;
    if (p == null || _finishing) return;
    final scale = p.width / childWidth;
    final x = (local.dx * scale).floor();
    final y = (local.dy * scale).floor();
    if (x < 0 || y < 0 || x >= p.width || y >= p.height) return;
    final region = p.idmap[y * p.width + x];
    if (region < 0 || _filled![region] == 1) return;
    final color = p.regionColor[region];
    if (_selected == null) return;
    if (color != _selected) {
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(SnackBar(content: Text('Questa zona è il ${p.palette[color].number}. Scegli quel colore.')));
      return;
    }
    _fill(region);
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
    if (!await appState.useHint()) {
      if (!mounted) return;
      ScaffoldMessenger.of(context)
        ..hideCurrentSnackBar()
        ..showSnackBar(const SnackBar(content: Text('Suggerimenti finiti. Dal prossimo aggiornamento si ottengono guardando un video.')));
      return;
    }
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
                  ? Center(child: Text('Non riesco a caricare il disegno.', style: AppText.bodyM))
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
                                child: CustomPaint(
                                  size: Size(childW, childH),
                                  painter: _PicturePainter(
                                    image: _image,
                                    highlight: _highlight,
                                    puzzle: p,
                                    filled: _filled!,
                                    selected: _selected,
                                    hintRegion: _hintRegion,
                                  ),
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
                    Text('${appState.hints}', style: AppText.bodyL),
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
        // Top padding leaves room for the selected circle, which is raised 8 px.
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

/// 48 px colour circle. The selected one is raised 8 px and gets a light ring.
class _ColorChip extends StatelessWidget {
  const _ColorChip({required this.entry, required this.left, required this.showLeft, required this.selected, required this.onTap});
  final PaletteEntry entry;
  final int left;
  final bool showLeft;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) => GestureDetector(
        onTap: onTap,
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            AnimatedContainer(
              duration: const Duration(milliseconds: 200),
              transform: Matrix4.translationValues(0, selected ? -8 : 0, 0),
              width: 48,
              height: 48,
              alignment: Alignment.center,
              decoration: BoxDecoration(
                color: entry.color,
                shape: BoxShape.circle,
                border: Border.all(
                  color: selected ? AppColors.textPrimary.withValues(alpha: 0.2) : Colors.transparent,
                  width: 3,
                ),
              ),
              child: Text('${entry.number}', style: AppText.digit(20, _readableOn(entry.color))),
            ),
            if (showLeft) Text('$left', style: AppText.captionXS),
          ],
        ),
      );

  Color _readableOn(Color c) => c.computeLuminance() > 0.5 ? AppColors.textInverse : AppColors.textPrimary;
}

/// Draws the picture, then the numbers of the selected colour's unfilled regions.
class _PicturePainter extends CustomPainter {
  _PicturePainter({required this.image, required this.highlight, required this.puzzle, required this.filled, required this.selected, required this.hintRegion});
  final ui.Image? image;
  final ui.Image? highlight;
  final Puzzle puzzle;
  final Uint8List filled;
  final int? selected;
  final int? hintRegion;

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
    if (selected != null) {
      for (var r = 0; r < puzzle.regionCount; r++) {
        if (filled[r] == 1 || puzzle.regionColor[r] != selected) continue;
        final fontSize = puzzle.labelSize[r];
        final tp = TextPainter(
          text: TextSpan(
            text: '${puzzle.palette[selected!].number}',
            style: GoogleFonts.outfit(fontSize: fontSize, fontWeight: FontWeight.w600, color: const Color(0xFF171717)),
          ),
          textDirection: TextDirection.ltr,
        )..layout();
        tp.paint(canvas, Offset(puzzle.labelX[r] - tp.width / 2, puzzle.labelY[r] - tp.height / 2));
      }
    }
    if (hintRegion != null) {
      final r = hintRegion!;
      canvas.drawCircle(
        Offset(puzzle.labelX[r], puzzle.labelY[r]),
        puzzle.labelSize[r] * 1.2,
        Paint()
          ..color = AppColors.accent
          ..style = PaintingStyle.stroke
          ..strokeWidth = 3 / s,
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _PicturePainter old) =>
      old.image != image || old.highlight != highlight || old.selected != selected || old.hintRegion != hintRegion;
}
