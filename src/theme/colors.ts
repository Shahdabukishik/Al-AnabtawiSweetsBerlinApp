export const colors = {
  light: {
    background: "#FFF9F1",
    surface: "#FFFFFF",
    text: "#2B211B",
    muted: "#75685E",
    border: "#E9DED2",
    primary: "#713B32",
    onPrimary: "#FFFFFF",
    accent: "#C89A54",
    danger: "#B42318",
  },
  dark: {
    background: "#1F1916",
    surface: "#2B231F",
    text: "#FFF8F0",
    muted: "#C8B8AA",
    border: "#493B33",
    primary: "#E2A99A",
    onPrimary: "#241612",
    accent: "#E1B66F",
    danger: "#FF897D",
  },
} as const;

export type ColorScheme = keyof typeof colors;
export type ColorToken = keyof (typeof colors)["light"];
