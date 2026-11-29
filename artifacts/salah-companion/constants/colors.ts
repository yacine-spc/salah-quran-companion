/**
 * Semantic design tokens for the mobile app.
 *
 * These tokens mirror the naming conventions used in web artifacts (index.css)
 * so that multi-artifact projects share a cohesive visual identity.
 *
 * Replace the placeholder values below with values that match the project's
 * brand. If a sibling web artifact exists, read its index.css and convert the
 * HSL values to hex so both artifacts use the same palette.
 *
 * To add dark mode, add a `dark` key with the same token names.
 * The useColors() hook will automatically pick it up.
 */

const colors = {
  light: {
    // Legacy aliases (kept for backward compatibility)
    text: '#18394a',
    tint: '#286f91',

    // Core surfaces
    background: '#e8f5fb',
    foreground: '#18394a',

    // Cards / elevated surfaces
    card: '#f8fdff',
    cardForeground: '#18394a',

    // Primary action color (buttons, links, active states)
    primary: '#286f91',
    primaryForeground: '#ffffff',

    // Secondary / less-emphasis interactive surfaces
    secondary: '#dceef5',
    secondaryForeground: '#23495b',

    // Muted / subdued elements (dividers, timestamps, placeholders)
    muted: '#dceef5',
    mutedForeground: '#607b88',

    // Accent highlights (badges, selected items, focus rings)
    accent: '#efd1a1',
    accentForeground: '#493c2b',

    // Destructive actions (delete, error states)
    destructive: '#c44c4c',
    destructiveForeground: '#ffffff',

    // Borders and input outlines
    border: '#d5e8ef',
    input: '#d5e8ef',
  },

  dark: {
    text: '#f5f8ff',
    tint: '#e8bd7b',
    background: '#0a1931',
    foreground: '#f5f8ff',
    card: '#142744',
    cardForeground: '#f5f8ff',
    primary: '#d8af71',
    primaryForeground: '#17253b',
    secondary: '#223956',
    secondaryForeground: '#ecf4ff',
    muted: '#223956',
    mutedForeground: '#bccddd',
    accent: '#d8af71',
    accentForeground: '#17253b',
    destructive: '#ff8b80',
    destructiveForeground: '#271c22',
    border: '#344965',
    input: '#344965',
  },

  // Border radius (in px). Sync from the sibling web artifact's --radius
  // CSS variable. This value applies to cards, buttons, inputs, and modals.
  radius: 22,
};

export default colors;
