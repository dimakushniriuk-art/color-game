import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../data/catalog.dart';
import '../theme.dart';
import '../widgets/common.dart';
import 'in_progress_screen.dart';
import 'play_screen.dart';

class GalleryScreen extends StatefulWidget {
  const GalleryScreen({super.key});

  @override
  State<GalleryScreen> createState() => _GalleryScreenState();
}

class _GalleryScreenState extends State<GalleryScreen> {
  Catalog? _catalog;
  Object? _error;
  /// True when the online catalogue failed and the bundled demo picture is shown.
  bool _demo = false;
  String _category = 'Tutti';

  @override
  void initState() {
    super.initState();
    _load();
  }

  Future<void> _load() async {
    setState(() => _error = null);
    try {
      final c = await fetchCatalog();
      if (mounted) {
        setState(() {
          _catalog = c;
          _demo = false;
        });
      }
    } catch (e) {
      // Offline or blocked (web demo): fall back to the picture bundled with the app.
      if (mounted) {
        setState(() {
          _catalog = Catalog(items: demoArtworks, dailyId: demoArtworks.first.id);
          _demo = true;
        });
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final c = _catalog;
    return SafeArea(
      bottom: false,
      child: RefreshIndicator(
        onRefresh: _load,
        child: ListenableBuilder(
          listenable: appState,
          builder: (context, _) {
            final items = c?.items ?? const <Artwork>[];
            final categories = ['Tutti', ...{for (final a in items) a.category}];
            final filtered = _category == 'Tutti' ? items : items.where((a) => a.category == _category).toList();
            final daily = c == null ? null : items.where((a) => a.id == c.dailyId).firstOrNull ?? (items.isEmpty ? null : items.first);
            // The picture of the day leads the grid under "Tutti".
            final visible = daily == null || _category != 'Tutti' ? filtered : [daily, ...filtered.where((a) => a.id != daily.id)];
            return CustomScrollView(
              slivers: [
                const SliverToBoxAdapter(child: ScreenTitle('Galleria')),
                if (_demo)
                  SliverToBoxAdapter(
                    child: Padding(
                      padding: const EdgeInsets.fromLTRB(24, 0, 24, 8),
                      child: Text('Versione demo: catalogo online non raggiungibile, mostro una copia delle opere pubblicate.', style: AppText.bodyXS.copyWith(color: AppColors.textSecondary)),
                    ),
                  ),
                if (c == null && _error == null)
                  const SliverFillRemaining(child: Center(child: CircularProgressIndicator()))
                else if (_error != null)
                  SliverFillRemaining(
                    child: Center(
                      child: Padding(
                        padding: const EdgeInsets.all(24),
                        child: Column(mainAxisSize: MainAxisSize.min, children: [
                          Text('Non riesco a caricare le opere. Controlla la connessione.', style: AppText.bodyM, textAlign: TextAlign.center),
                          const SizedBox(height: 12),
                          TextButton(onPressed: _load, child: Text('Riprova', style: AppText.bodyS)),
                        ]),
                      ),
                    ),
                  )
                else if (items.isEmpty)
                  SliverFillRemaining(
                    child: Center(child: Text('Nessuna opera ancora pubblicata.', style: AppText.bodyXS)),
                  )
                else ...[
                  SliverToBoxAdapter(
                    child: SizedBox(
                      height: 56,
                      child: ListView(
                        scrollDirection: Axis.horizontal,
                        padding: const EdgeInsets.symmetric(horizontal: 24),
                        children: [
                          for (final cat in categories)
                            Padding(
                              padding: const EdgeInsets.only(right: 4),
                              child: FilterChipButton(
                                label: cat,
                                selected: cat == _category,
                                onTap: () => setState(() => _category = cat),
                              ),
                            ),
                        ],
                      ),
                    ),
                  ),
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
                        (context, i) => PictureTile(art: visible[i], onTap: () => _open(visible[i])),
                        childCount: visible.length,
                      ),
                    ),
                  ),
                ],
              ],
            );
          },
        ),
      ),
    );
  }

  /// A started, unfinished picture opens the "In progress" screen; any other opens the colouring screen.
  void _open(Artwork art) {
    final w = appState.work(art.id);
    final inProgress = w != null && !w.completed && w.filled.isNotEmpty;
    Navigator.of(context).push(MaterialPageRoute(
      builder: (_) => inProgress ? InProgressScreen(art: art) : PlayScreen(art: art),
    ));
  }
}
