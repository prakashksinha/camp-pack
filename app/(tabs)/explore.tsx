// app/(tabs)/explore.tsx
import React from "react";
import { ScrollView, View, Text } from "react-native";
import { theme } from "@/theme";

function Swatch({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 10 }}>
      <View
        style={{
          width: 40,
          height: 24,
          borderRadius: 6,
          backgroundColor: value,
          borderWidth: 1,
          borderColor: theme.colors.border,
        }}
      />
      <Text style={{ marginLeft: 10, color: theme.colors.text, fontFamily: theme.fonts.regular }}>
        {label}: {value}
      </Text>
    </View>
  );
}

export default function ThemeCheck() {
  return (
    <ScrollView style={{ flex: 1, backgroundColor: theme.colors.bg }} contentContainerStyle={{ padding: 16 }}>
      <Text style={{ fontSize: 22, fontFamily: theme.fonts.heavy, color: theme.colors.primary, marginBottom: 8 }}>
        Theme Check
      </Text>
      <Text style={{ color: theme.colors.textMuted, fontFamily: theme.fonts.regular, marginBottom: 16 }}>
        If these swatches & samples look right, your Figma tokens are live.
      </Text>

      <Text style={{ fontFamily: theme.fonts.bold, color: theme.colors.text, marginBottom: 8 }}>Colors</Text>
      <Swatch label="bg" value={theme.colors.bg} />
      <Swatch label="card" value={theme.colors.card} />
      <Swatch label="border" value={theme.colors.border} />
      <Swatch label="primary" value={theme.colors.primary} />
      <Swatch label="accent" value={theme.colors.accent} />
      <Swatch label="accent2" value={theme.colors.accent2} />
      <Swatch label="text" value={theme.colors.text} />
      <Swatch label="textMuted" value={theme.colors.textMuted} />

      <Text style={{ fontFamily: theme.fonts.bold, color: theme.colors.text, marginTop: 20, marginBottom: 8 }}>
        Typography
      </Text>
      <Text style={{ fontFamily: theme.fonts.heavy, fontSize: 28, color: theme.colors.text }}>
        Heavy – Nunito_800ExtraBold
      </Text>
      <Text style={{ fontFamily: theme.fonts.bold, fontSize: 18, color: theme.colors.text }}>
        Bold – Nunito_700Bold
      </Text>
      <Text style={{ fontFamily: theme.fonts.regular, fontSize: 16, color: theme.colors.text }}>
        Regular – Nunito_400Regular
      </Text>
    </ScrollView>
  );
}
