import 'package:material_ui/material_ui.dart';

import '../app_state.dart';
import '../theme.dart';
import '../widgets/common.dart';

class ProfileScreen extends StatelessWidget {
  const ProfileScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return SafeArea(
      bottom: false,
      child: ListenableBuilder(
        listenable: appState,
        builder: (context, _) {
          final s = appState.settings;
          return ListView(
            padding: const EdgeInsets.only(bottom: 120),
            children: [
              const ScreenTitle('Profilo'),
              const _Section('Statistiche'),
              Padding(
                padding: const EdgeInsets.symmetric(horizontal: 24),
                child: Row(children: [
                  Expanded(child: _Stat(icon: Icons.brush_outlined, value: '${appState.completedCount}', label: 'Disegni completati')),
                  const SizedBox(width: 12),
                  Expanded(child: _Stat(icon: Icons.palette_outlined, value: _fmt(appState.colouredAreas), label: 'Zone colorate')),
                ]),
              ),
              const _Section('Impostazioni'),
              _Card(children: [
                _SettingRow(
                  icon: Icons.vibration,
                  label: 'Vibrazione',
                  toggle: s.vibration,
                  onTap: () {
                    s.vibration = !s.vibration;
                    appState.updateSettings();
                  },
                ),
                _SettingRow(
                  icon: Icons.autorenew,
                  label: 'Cambia colore automaticamente',
                  toggle: s.switchColor,
                  onTap: () {
                    s.switchColor = !s.switchColor;
                    appState.updateSettings();
                  },
                ),
                _SettingRow(
                  icon: Icons.format_list_numbered,
                  label: 'Mostra zone rimaste per colore',
                  toggle: s.colorLeft,
                  onTap: () {
                    s.colorLeft = !s.colorLeft;
                    appState.updateSettings();
                  },
                ),
              ]),
              const _Section('Generale'),
              _Card(children: [
                _SettingRow(icon: Icons.star_outline, label: 'Valuta l\'app', onTap: () => _placeholder(context)),
                _SettingRow(icon: Icons.mail_outline, label: 'Contattaci', onTap: () => _placeholder(context)),
                _SettingRow(icon: Icons.ios_share, label: 'Condividi l\'app', onTap: () => _placeholder(context)),
              ]),
              const _Section('Informazioni'),
              _Card(children: [
                _SettingRow(icon: Icons.info_outline, label: 'Informazioni sull\'app', onTap: () => _placeholder(context)),
                _SettingRow(icon: Icons.privacy_tip_outlined, label: 'Informativa sulla privacy', onTap: () => _placeholder(context)),
                _SettingRow(icon: Icons.description_outlined, label: 'Termini e condizioni', onTap: () => _placeholder(context)),
              ]),
            ],
          );
        },
      ),
    );
  }

  // The texts are not written yet (spec: "Text to be provided later").
  static void _placeholder(BuildContext context) =>
      ScaffoldMessenger.of(context).showSnackBar(const SnackBar(content: Text('Testo in arrivo.')));

  static String _fmt(int n) => n.toString().replaceAllMapped(RegExp(r'(\d)(?=(\d{3})+$)'), (m) => '${m[1]},');
}

class _Section extends StatelessWidget {
  const _Section(this.text);
  final String text;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.fromLTRB(40, 24, 24, 8),
        child: Text(text.toUpperCase(), style: AppText.captionS),
      );
}

/// Beige stat card, 171 wide, radius 24 (Figma).
class _Stat extends StatelessWidget {
  const _Stat({required this.icon, required this.value, required this.label});
  final IconData icon;
  final String value;
  final String label;

  @override
  Widget build(BuildContext context) => Container(
        padding: const EdgeInsets.fromLTRB(16, 12, 16, 20),
        decoration: BoxDecoration(color: AppColors.surfaceBeige, borderRadius: BorderRadius.circular(24)),
        child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
          Icon(icon, size: 48, color: AppColors.textInverse),
          const SizedBox(height: 12),
          Text(value, style: AppText.statValue),
          const SizedBox(height: 4),
          Text(label, style: AppText.bodyS.copyWith(color: AppColors.textInverse)),
        ]),
      );
}

class _Card extends StatelessWidget {
  const _Card({required this.children});
  final List<Widget> children;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(horizontal: 24),
        child: Container(
          decoration: BoxDecoration(color: AppColors.surface, borderRadius: BorderRadius.circular(24)),
          clipBehavior: Clip.antiAlias,
          child: Column(children: children),
        ),
      );
}

/// Row of 64 px height. With [toggle] set it shows the custom switch, otherwise a chevron.
class _SettingRow extends StatelessWidget {
  const _SettingRow({required this.icon, required this.label, required this.onTap, this.toggle});
  final IconData icon;
  final String label;
  final VoidCallback onTap;
  final bool? toggle;

  @override
  Widget build(BuildContext context) => InkWell(
        onTap: onTap,
        child: SizedBox(
          height: 64,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: 16),
            child: Row(children: [
              Icon(icon, size: 24, color: AppColors.textPrimary),
              const SizedBox(width: 16),
              Expanded(child: Text(label, style: AppText.bodyL)),
              if (toggle != null)
                _Switch(value: toggle!)
              else
                const Icon(Icons.chevron_right, color: AppColors.textSecondary),
            ]),
          ),
        ),
      );
}

/// Custom switch, 52 x 32: red track when on, grey when off, light knob.
class _Switch extends StatelessWidget {
  const _Switch({required this.value});
  final bool value;

  @override
  Widget build(BuildContext context) => AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        width: 52,
        height: 32,
        padding: const EdgeInsets.all(2),
        decoration: BoxDecoration(
          color: value ? AppColors.accent : AppColors.grey,
          borderRadius: BorderRadius.circular(16),
        ),
        child: AnimatedAlign(
          duration: const Duration(milliseconds: 200),
          alignment: value ? Alignment.centerRight : Alignment.centerLeft,
          child: Container(
            width: 28,
            height: 28,
            decoration: const BoxDecoration(color: AppColors.surfaceInverse, shape: BoxShape.circle),
          ),
        ),
      );
}
