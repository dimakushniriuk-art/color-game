import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../theme.dart';
import '../widgets/common.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      child: ListenableBuilder(
        listenable: appState,
        builder: (context, _) {
          final s = appState.settings;
          return ListView(
            padding: const EdgeInsets.only(bottom: 24),
            children: [
              const ScreenTitle('Profilo'),
              const _Section('Statistiche'),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: Row(children: [
                  Expanded(child: _Stat(value: '${appState.completedCount}', label: 'Disegni completati')),
                  const SizedBox(width: 16),
                  Expanded(child: _Stat(value: _fmt(appState.colouredAreas), label: 'Zone colorate')),
                ]),
              ),
              const _Section('Impostazioni'),
              _Toggle(label: 'Vibrazione', value: s.vibration, onChanged: (v) { s.vibration = v; appState.updateSettings(); }),
              _Toggle(label: 'Cambia colore automaticamente', value: s.switchColor, onChanged: (v) { s.switchColor = v; appState.updateSettings(); }),
              _Toggle(label: 'Mostra zone rimaste per colore', value: s.colorLeft, onChanged: (v) { s.colorLeft = v; appState.updateSettings(); }),
              const _Section('Informazioni'),
              _Link('Informazioni sull\'app', context),
              _Link('Informativa sulla privacy', context),
              _Link('Termini e condizioni', context),
            ],
          );
        },
      ),
    );
  }

  static String _fmt(int n) => n.toString().replaceAllMapped(RegExp(r'(\d)(?=(\d{3})+$)'), (m) => '${m[1]},');
}

class _Section extends StatelessWidget {
  const _Section(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(24, 24, 24, 8),
        child: Text(text.toUpperCase(), style: AppText.captionS),
      );
}

class _Stat extends StatelessWidget {
  const _Stat({required this.value, required this.label});
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.all(16),
        decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(8)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Text(value, style: AppText.titleXS),
          const SizedBox(height: 4),
          Text(label, style: AppText.bodyXS),
        ]),
      );
}

class _Toggle extends StatelessWidget {
  const _Toggle({required this.label, required this.value, required this.onChanged});
  final String label;
  final bool value;
  final ValueChanged<bool> onChanged;

  @override
  Widget build(BuildContext context) => SwitchListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 24),
        title: Text(label, style: AppText.bodyM),
        value: value,
        activeThumbColor: AppColors.accent,
        onChanged: onChanged,
      );
}

class _Link extends StatelessWidget {
  const _Link(this.label, this.context0);
  final String label;
  final BuildContext context0;

  @override
  Widget build(BuildContext context) => ListTile(
        contentPadding: const EdgeInsets.symmetric(horizontal: 24),
        title: Text(label, style: AppText.bodyM),
        trailing: const Icon(Icons.chevron_right, color: AppColors.textSecondary),
        // The texts are not written yet (spec: "Text to be provided later").
        onTap: () => ScaffoldMessenger.of(context0).showSnackBar(const SnackBar(content: Text('Testo in arrivo.'))),
      );
}
