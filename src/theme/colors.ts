export const colors = {
  light: {
    background: "#F3ECE0",
    surface: "#FFFFFF",
    text: "#3B2314",
    muted: "#3B2314",
    border: "#E8DEC8",
    primary: "#3B2314",
    onPrimary: "#FFFFFF",
    accent: "#B88A3E",
    danger: "#3B2314",
  },
  dark: {
    background: "#3B2314",
    surface: "#F3ECE0",
    text: "#FFFFFF",
    muted: "#E8DEC8",
    border: "#B88A3E",
    primary: "#B88A3E",
    onPrimary: "#FFFFFF",
    accent: "#C59B27",
    danger: "#C59B27",
  },
} as const;

export type ColorScheme = keyof typeof colors;
export type ColorToken = keyof (typeof colors)["light"];
