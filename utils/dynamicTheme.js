import {
  Hct,
  argbFromHex,
  hexFromArgb,
  MaterialDynamicColors,
  SchemeTonalSpot,
  SchemeVibrant,
  SchemeExpressive,
  SchemeFidelity,
  SchemeMonochrome,
} from '@material/material-color-utilities'

// Each style feeds the same seed color through a different Material 3 scheme.
export const THEME_VARIANTS = [
  { id: 'tonal', label: 'Tonal', description: 'Calm and balanced', Scheme: SchemeTonalSpot },
  { id: 'vibrant', label: 'Vibrant', description: 'Turned up', Scheme: SchemeVibrant },
  { id: 'expressive', label: 'Expressive', description: 'Hues wander off', Scheme: SchemeExpressive },
  { id: 'fidelity', label: 'Fidelity', description: 'True to your pick', Scheme: SchemeFidelity },
  { id: 'mono', label: 'Mono', description: 'No color at all', Scheme: SchemeMonochrome },
]

export const DEFAULT_VARIANT = 'tonal'

// Roles that the theme* utility classes in styles/globals.css read.
const ROLES = [
  'background', 'onBackground',
  'surface', 'onSurface', 'surfaceVariant', 'onSurfaceVariant',
  'inverseSurface', 'inverseOnSurface', 'inversePrimary',
  'outline', 'outlineVariant', 'shadow', 'scrim',
  'primary', 'onPrimary', 'primaryContainer', 'onPrimaryContainer',
  'secondary', 'onSecondary', 'secondaryContainer', 'onSecondaryContainer',
  'tertiary', 'onTertiary', 'tertiaryContainer', 'onTertiaryContainer',
  'error', 'onError', 'errorContainer', 'onErrorContainer',
]

const toToken = (role) => `--md-sys-color-${role.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase()}`

export const isValidVariant = (id) => THEME_VARIANTS.some((v) => v.id === id)

export const buildScheme = (hex, variantId = DEFAULT_VARIANT, dark = false) => {
  const variant = THEME_VARIANTS.find((v) => v.id === variantId) || THEME_VARIANTS[0]
  return new variant.Scheme(Hct.fromInt(argbFromHex(hex)), dark, 0)
}

export const roleHex = (scheme, role) => hexFromArgb(MaterialDynamicColors[role].getArgb(scheme))

export const applyDynamicTheme = (target, hex, variantId, dark) => {
  if (!target) return
  const scheme = buildScheme(hex, variantId, dark)
  ROLES.forEach((role) => target.style.setProperty(toToken(role), roleHex(scheme, role)))
}

// A random seed with enough chroma to be interesting, at least 45° of hue away
// from the current one so a shuffle always reads as a change.
export const randomSeedColor = (currentHex) => {
  const currentHue = currentHex ? Hct.fromInt(argbFromHex(currentHex)).hue : null
  let hue
  do {
    hue = Math.random() * 360
  } while (currentHue !== null && Math.abs(((hue - currentHue + 540) % 360) - 180) < 45)
  return hexFromArgb(Hct.from(hue, 48 + Math.random() * 32, 55 + Math.random() * 15).toInt())
}
