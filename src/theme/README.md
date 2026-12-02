# WPT 201 - A Theme System

This folder contains the shared design tokens and theme configuration used throughout WPT 201 - A.

## Theme modes

WPT 201 - A supports three theme modes:

| Mode   | Behavior                                           |
| ------ | -------------------------------------------------- |
| System | Follows the operating system or browser appearance |
| Light  | Always uses the light palette                      |
| Dark   | Always uses the dark palette                       |

The selected preference defaults to System and is persisted using AsyncStorage. System mode follows
the operating system or browser appearance. The production Settings screen contains only the Log
out row; it does not expose a theme selector. Mode changes are available through the development-only
theme preview and `setMode()` API.

Implementation: `theme-context.tsx`. Native routes wait for theme hydration before mounting,
preventing an initial palette flash; the root status bar follows the resolved mode.

## Theme files

| File                | Responsibility                                       |
| ------------------- | ---------------------------------------------------- |
| `colors.ts`         | Brand colours and light/dark semantic colours        |
| `tag-colors.ts`     | 16 named tag colours for both modes                  |
| `typography.ts`     | Inter font families, sizes, weights and line heights |
| `spacing.ts`        | Shared spacing values                                |
| `radius.ts`         | Shared corner radius values                          |
| `controls.ts`       | Minimum interactive tap target size                  |
| `theme-context.tsx` | Theme state, persistence and `useTheme()`            |
| `index.ts`          | Public theme exports                                 |

## Using theme colours

Use `useTheme()` inside components rendered within `ThemeProvider`.

```tsx
import { useTheme } from '../../theme/theme-context';

export default function ExampleScreen() {
  const { colors, mode, resolvedMode, setMode } = useTheme();

  return (
    // Use colors.background, colors.text,
    // colors.primary and other semantic tokens.
    null
  );
}
```

Use `setMode('system')`, `setMode('light')` or `setMode('dark')` to change the selected mode from
code. `setMode()` persists the local selection in AsyncStorage for the development-only preview.
Authenticated startup reads only the current user's `user_settings.theme` through the existing
SessionProvider query. Valid `system`, `light`, and `dark` values apply in memory; a missing row,
null, invalid value, query error, logout, or account switch falls back to System. The preference is
never written by theme loading, and stale responses cannot replace a newer account's value.

`resolvedMode` indicates the actual light or dark palette currently in use.

## Using typography

Use the shared typography definitions:

```tsx
import { typography } from '../../theme/typography';

const titleStyle = {
  fontFamily: typography.fontFamily.bold,
  fontSize: typography.fontSize.xxl,
  lineHeight: typography.lineHeight.xxl,
};
```

For ordinary screen text, use the shared `AppText` component:

```tsx
import Text from '../../components/AppText';
```

Inter font files are loaded in the root application layout.

## Using spacing and radius

```tsx
import { spacing } from '../../theme/spacing';
import { radius } from '../../theme/radius';

const styles = {
  padding: spacing.lg,
  borderRadius: radius.medium,
};
```

## Tag colours

Use `tagColors` from `useTheme()` for mode-aware tag backgrounds.

The available named colours are:

Red, Coral, Orange, Gold, Lime, Green, Teal, Cyan, Blue, Indigo, Purple, Pink, Magenta, Brown, Olive and Grey.

## Development rules

- Use tokens only. No typed hex codes.
- Use semantic theme colours in screens and components.
- Use shared typography, spacing and radius tokens.
- Make sure text remains readable in both modes.
- Check inputs, borders, icons and surfaces in both modes.
- Preserve System, Light and Dark behavior.
- Avoid creating separate colour values inside individual screens.

Raw colour values should be maintained in the theme token files.

## Theme preview

The theme preview route is:

`/theme-preview`

It is a development-only route behind the root authentication guard. It displays the selected
System, Light or Dark palette, all tag colours, typography, spacing, radius and control sizes.

## Design Pack status

The official Design Pack v1.0 was not present in the project documentation when this README was updated.

The brand colours currently documented by the project are:

- Teal: `#0F6E56`
- Gold: `#854F0B`

Other palette values are provisional implementation values and must be verified against the approved Design Pack before claiming exact design compliance.

**Owner:** To be confirmed (Tech Arch 4).
