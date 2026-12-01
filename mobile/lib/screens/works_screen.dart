import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../data/catalog.dart';
import '../data/export.dart';
import '../data/puzzle.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'play_screen.dart';

class WorksScreen extends StatefulWidget {
  const WorksScreen({super.key});

  @override
  State<WorksScreen> createState() => _WorksScreenState();
}

class _WorksScreenState extends State<WorksScreen> {
  String _filter = 'Tutti';

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: ListenableBuilder(
        listenable: appState,
        builder: (context, _) {
          final all = appState.works.toList()..sort((a, b) => b.art.publishedAt.compareTo(a.art.publishedAt));
          final shown = switch (_filter) {
            'In corso' => all.where((w) => !w.completed).toList(),
            'Completati' => all.where((w) => w.completed).toList(),
            _ => all,
          };
          return CustomScrollView(
            slivers: [
              const SliverToBoxAdapter(child: ScreenTitle('I miei lavori')),
              SliverToBoxAdapter(
                child: SizedBox(
                  height: 56,
                  child: ListView(
                    scrollDirection: Axis.horizontal,
                    padding: const EdgeInsets.symmetric(horizontal: 24),
                    children: [
                      for (final f in const ['Tutti', 'In corso', 'Completati'])
                        Padding(
                          padding: const EdgeInsets.only(right: 4),
                          child: FilterChipButton(label: f, selected: f == _filter, onTap: () => setState(() => _filter = f)),
                        ),
                    ],
                  ),
                ),
              ),
              if (shown.isEmpty)
                SliverFillRemaining(
                  hasScrollBody: false,
                  child: Center(child: Text('Non hai ancora iniziato nessun disegno.', style: AppText.bodyXS)),
                )
              else
                SliverPadding(
                  padding: const EdgeInsets.fromLTRB(24, 8, 24, 120),
                  sliver: SliverGrid(
                    gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                      crossAxisCount: 2,
                      mainAxisSpacing: 12,
                      crossAxisSpacing: 12,
                      childAspectRatio: 171 / 253,
                    ),
                    delegate: SliverChildBuilderDelegate(
                      (context, i) => PictureTile(
                        art: shown[i].art,
                        onTap: () => Navigator.of(context).push(
                          MaterialPageRoute(builder: (_) => WorkDetailScreen(art: shown[i].art)),
                        ),
                      ),
                      childCount: shown.length,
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

/// My Works, Painting Detail: full picture, title, close, and the actions Colour again / Save / Delete.
class WorkDetailScreen extends StatefulWidget {
  const WorkDetailScreen({super.key, required this.art});
  final Artwork art;

  @override
  State<WorkDetailScreen> createState() => _WorkDetailScreenState();
}

class _WorkDetailScreenState extends State<WorkDetailScreen> {
  Puzzle? _puzzle;
  Uint8List? _rgba;
  ui.Image? _image;
  Object? _error;

  @override
  void initState() {
    super.initState();
    _render();
  }

  Future<void> _render() async {
    try {
      final p = await loadPuzzle(widget.art);
      final filled = Uint8List(p.regionCount);
      for (final r in appState.work(widget.art.id)?.filled ?? const <int>[]) {
        if (r < filled.length) filled[r] = 1;
      }
      final done = appState.work(widget.art.id)?.completed ?? false;
      final rgba = composeRgba(p, filled, showOutline: !done);
      final img = await decodeRgba(rgba, p.width, p.height);
      if (mounted) {
        setState(() {
          _puzzle = p;
          _rgba = rgba;
          _image = img;
        });
      }
    } catch (e) {
      if (mounted) setState(() => _error = e);
    }
  }

  Future<void> _colour() async {
    if (appState.work(widget.art.id)?.completed == true) {
      await appState.restart(widget.art.id);
    }
    if (!mounted) return;
    Navigator.of(context).push(MaterialPageRoute(builder: (_) => PlayScreen(art: widget.art)));
  }

  Future<void> _save() async {
    final p = _puzzle;
    final rgba = _rgba;
    if (p == null || rgba == null) return;
    final messenger = ScaffoldMessenger.of(context);
    try {
      await saveToGallery(rgba, p.width, p.height, 'colour_${widget.art.id}');
      messenger.showSnackBar(const SnackBar(content: Text('Immagine salvata nella galleria.')));
    } catch (_) {
      messenger.showSnackBar(const SnackBar(content: Text('Non è stato possibile salvare l\'immagine.')));
    }
  }

  Future<void> _delete() async {
    await appState.delete(widget.art.id);
    if (mounted) Navigator.of(context).pop();
  }

  @override
  Widget build(BuildContext context) {
    final work = appState.work(widget.art.id);
    final p = _puzzle;
    final a = widget.art;
    final meta = [if (a.artist != null) a.artist!, if (a.year != null) a.year!].join(' · ');
    final padding = MediaQuery.paddingOf(context);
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
                    : p == null
                        ? const Center(child: CircularProgressIndicator())
                        : RawImage(image: _image, fit: BoxFit.cover),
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
                  children: [
                    Expanded(
                      child: PillButton(
                        label: work?.completed == true ? 'Colora di nuovo' : 'Continua a colorare',
                        icon: 'arrow_circle',
                        background: AppColors.surface,
                        foreground: AppColors.textPrimary,
                        onTap: _colour,
                      ),
                    ),
                    const SizedBox(width: 12),
                    RoundIconButton(icon: 'download', onTap: p == null ? null : _save),
                    const SizedBox(width: 12),
                    RoundIconButton(icon: 'delete', onTap: _delete),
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
