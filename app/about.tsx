// app/about.tsx
import { router } from "expo-router";
import React from "react";
import { Pressable, SafeAreaView, Text, View } from "react-native";

const theme = {
  bg: "#F3FAF5",
  card: "#FFFFFF",
  border: "#D9E6DB",
  primary: "#2E7D32",
  text: "#153418",
  textMuted: "#5F7A63",
};

export default function About() {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: theme.bg }}>
      <View style={{ padding: 18 }}>
        {/* top bar */}
        <View style={{
          padding: 16, borderRadius: 20, borderWidth: 1, borderColor: theme.border,
          backgroundColor: "#DFF2E1", flexDirection: "row", alignItems: "center", justifyContent: "space-between"
        }}>
          <Text style={{ fontSize: 24, fontWeight: "900", color: theme.primary }}>ℹ️ About Camp Pack</Text>
          <Pressable onPress={() => router.back()} style={{ paddingVertical: 8, paddingHorizontal: 12, borderWidth: 1, borderColor: theme.border, borderRadius: 10, backgroundColor: "#FFEDC2" }}>
            <Text style={{ fontWeight: "800", color: theme.text }}>Back</Text>
          </Pressable>
        </View>

        <View style={{
          marginTop: 16, backgroundColor: theme.card, borderWidth: 1, borderColor: theme.border,
          borderRadius: 16, padding: 16
        }}>
          <Text style={{ fontSize: 16, fontWeight: "800", color: theme.text }}>What is this?</Text>
          <Text style={{ marginTop: 6, color: theme.textMuted }}>
            Camp Pack is a kid-friendly checklist for camping. It ships with a preloaded list and lets you add your own items.
          </Text>

          <Text style={{ fontSize: 16, fontWeight: "800", color: theme.text, marginTop: 16 }}>Free vs Premium</Text>
          <Text style={{ marginTop: 6, color: theme.textMuted }}>
            Free: add items & check them off.{"\n"}
            Premium (coming soon): edit & delete any item.
          </Text>

          <Text style={{ fontSize: 16, fontWeight: "800", color: theme.text, marginTop: 16 }}>Support</Text>
          <Text style={{ marginTop: 6, color: theme.textMuted }}>
            Questions or ideas? Email support@example.com
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
}
