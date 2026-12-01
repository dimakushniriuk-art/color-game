import 'dart:typed_data';
import 'dart:ui' as ui;

import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../data/catalog.dart';
import '../data/puzzle.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'complete_screen.dart';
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
                    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 12),
                    children: [
                      for (final f in const ['Tutti', 'In corso', 'Completati'])
                        Padding(
                          padding: const EdgeInsets.only(right: 8),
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
                  padding: const EdgeInsets.fromLTRB(24, 8, 24, 24),
                  sliver: SliverGrid.count(
                    crossAxisCount: 2,
                    mainAxisSpacing: 16,
                    crossAxisSpacing: 16,
                    childAspectRatio: 171 / 253,
                    children: [
                      for (final w in shown)
                        PictureTile(art: w.art, onTap: () => Navigator.of(context).push(
                              MaterialPageRoute(builder: (_) => WorkDetailScreen(art: w.art)),
                            )),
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

/// My Works — Painting Detail: the picture, its data, and the actions Colour again / Save / Delete.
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
      final rgba = composeRgba(p, filled);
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

  @override
  Widget build(BuildContext context) {
    final work = appState.work(widget.art.id);
    final p = _puzzle;
    return Scaffold(
      backgroundColor: AppColors.bg,
      body: SafeArea(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            children: [
              Row(children: [
                IconButton(icon: const Icon(Icons.arrow_back), onPressed: () => Navigator.of(context).pop()),
              ]),
              Expanded(
                child: Center(
                  child: _error != null
                      ? Text('Non riesco a caricare il disegno.', style: AppText.bodyM)
                      : p == null
                          ? const CircularProgressIndicator()
                          : AspectRatio(
                              aspectRatio: p.width / p.height,
                              child: RawImage(image: _image, fit: BoxFit.contain),
                            ),
                ),
              ),
              const SizedBox(height: 16),
              Text(widget.art.title, style: AppText.titleXS, textAlign: TextAlign.center),
              if (widget.art.artist != null || widget.art.year != null)
                Text([if (widget.art.artist != null) widget.art.artist!, if (widget.art.year != null) widget.art.year!].join(' · '),
                    style: AppText.bodyXS, textAlign: TextAlign.center),
              const SizedBox(height: 16),
              PrimaryButton(
                label: work?.completed == true ? 'Colora di nuovo' : 'Continua a colorare',
                icon: Icons.refresh,
                onTap: () async {
                  if (work?.completed == true) {
                    await appState.restart(widget.art.id);
                  }
                  if (!context.mounted) return;
                  Navigator.of(context).push(MaterialPageRoute(builder: (_) => PlayScreen(art: widget.art)));
                },
              ),
              const SizedBox(height: 8),
              Row(children: [
                Expanded(
                  child: TextButton(
                    onPressed: p == null || work?.completed != true ? null : () => Navigator.of(context).push(MaterialPageRoute(
                          builder: (_) => CompleteScreen(art: widget.art, rgba: _rgba!, width: p.width, height: p.height),
                        )),
                    child: Text('Salva immagine', style: AppText.bodyS),
                  ),
                ),
                Expanded(
                  child: TextButton(
                    onPressed: () async {
                      await appState.delete(widget.art.id);
                      if (context.mounted) {
                        Navigator.of(context).pop();
                      }
                    },
                    child: Text('Elimina', style: AppText.bodyS.copyWith(color: AppColors.accent)),
                  ),
                ),
              ]),
            ],
          ),
        ),
      ),
    );
  }
}
