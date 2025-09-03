// theme.ts
export const theme = {
  colors: {
    // swap these with your Figma palette when you send it
    bg: "#F3FAF5",
    card: "#FFFFFF",
    border: "#D9E6DB",
    primary: "#2E7D32",
    accent: "#FFEDC2",
    accent2: "#DFF2E1",
    text: "#153418",
    textMuted: "#5F7A63",
  },
  radius: { sm: 10, md: 12, lg: 16, xl: 20 },
  spacing: { xs: 6, sm: 8, md: 12, lg: 16, xl: 20 },
  fonts: {
    regular: "Nunito_400Regular",
    bold: "Nunito_700Bold",
    heavy: "Nunito_800ExtraBold",
  },
};
export type Theme = typeof theme;
