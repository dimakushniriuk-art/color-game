import 'package:google_fonts/google_fonts.dart';
import 'package:material_ui/material_ui.dart';

/// Colours from the Figma file "Color Game", page "Color App", dark theme (the only one in the MVP).
class AppColors {
  static const bg = Color(0xFF171717);
  static const surface = Color(0xFF2D2D2D);
  static const surfaceInverse = Color(0xFFF4F4F4);
  static const surfaceAccent = Color(0xFFB44333);
  static const surfaceBeige = Color(0xFFFFF0DD);
  static const surfaceDisabled = Color(0xFF1C1C1C);
  static const panel = Color(0xFF0E0E0E);
  static const accent = Color(0xFFB44333);
  static const textPrimary = Color(0xFFF4F4F4);
  static const textSecondary = Color(0xFF9C9C9C);
  static const textInverse = Color(0xFF171717);
  static const textDisabled = Color(0xFF474747);
  static const iconPrimary = Color(0xFFF4F4F4);
  static const yellow = Color(0xFFEEB50B);
  static const grey = Color(0xFF8B8B8B);
}

/// Text styles from the Figma text section.
class AppText {
  static TextStyle titleS = GoogleFonts.crimsonText(fontSize: 40, height: 1.0, color: AppColors.textPrimary);
  static TextStyle titleXS = GoogleFonts.crimsonText(fontSize: 32, height: 1.2, color: AppColors.textPrimary);
  static TextStyle bodyL = GoogleFonts.outfit(fontSize: 17, height: 1.3, fontWeight: FontWeight.w500, color: AppColors.textPrimary);
  static TextStyle bodyM = GoogleFonts.outfit(fontSize: 17, height: 1.3, fontWeight: FontWeight.w400, color: AppColors.textPrimary);
  static TextStyle bodyS = GoogleFonts.outfit(fontSize: 14, height: 1.3, fontWeight: FontWeight.w500, color: AppColors.textPrimary);
  static TextStyle bodyXS = GoogleFonts.outfit(fontSize: 14, height: 1.3, fontWeight: FontWeight.w400, color: AppColors.textPrimary);
  static TextStyle captionS = GoogleFonts.outfit(fontSize: 12, height: 1.3, fontWeight: FontWeight.w500, letterSpacing: 1, color: AppColors.textSecondary);
  static TextStyle captionXS = GoogleFonts.outfit(fontSize: 11, height: 1.2, fontWeight: FontWeight.w500, color: AppColors.textPrimary);
  static TextStyle tabLabel = GoogleFonts.outfit(fontSize: 11, height: 1.2, fontWeight: FontWeight.w500, color: AppColors.textPrimary);
  static TextStyle statValue = GoogleFonts.outfit(fontSize: 20, height: 1.2, fontWeight: FontWeight.w500, color: AppColors.textInverse);
  static TextStyle digit(double size, Color color) =>
      GoogleFonts.outfit(fontSize: size, height: 1.2, fontWeight: FontWeight.w500, color: color);
}

ThemeData buildTheme() {
  final base = ThemeData(brightness: Brightness.dark, useMaterial3: true);
  return base.copyWith(
    scaffoldBackgroundColor: AppColors.bg,
    colorScheme: const ColorScheme.dark(
      surface: AppColors.bg,
      primary: AppColors.surfaceInverse,
      onPrimary: AppColors.textInverse,
      secondary: AppColors.accent,
    ),
    textTheme: GoogleFonts.outfitTextTheme(base.textTheme).apply(
      bodyColor: AppColors.textPrimary,
      displayColor: AppColors.textPrimary,
    ),
    snackBarTheme: SnackBarThemeData(
      backgroundColor: AppColors.surface,
      contentTextStyle: AppText.bodyS,
      behavior: SnackBarBehavior.floating,
    ),
  );
}
