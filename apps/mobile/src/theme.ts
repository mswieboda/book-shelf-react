import { DarkTheme, type Theme } from '@react-navigation/native'

// Matches the web app's dark palette. The names in the comments are Tailwind's.
export const colors = {
  background: '#0a0a0a', // neutral-950
  surface: '#1d161e', // mauve-900
  itemBackground: '#2a212c', // bg-mauve-900
  border: '#2a212c', // mauve-800
  text: '#d4d4d4', // neutral-300
  accent: '#dab2ff', // purple-300
  accentActive: '#59168b', // purple-900
  onAccentActive: '#ffffff',
}

export const navigationTheme: Theme = {
  ...DarkTheme,
  colors: {
    ...DarkTheme.colors,
    primary: colors.accent,
    background: colors.background,
    card: colors.background,
    text: colors.text,
    border: colors.border,
  },
}
