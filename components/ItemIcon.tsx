import { Ionicons } from "@expo/vector-icons";
import { SymbolView } from "expo-symbols";
import React from "react";
import { Platform } from "react-native";

type IconPair = { sf: string; ion: keyof typeof Ionicons.glyphMap };

export function pickIconFor(name: string): IconPair {
  const n = name.toLowerCase();
  if (/(water|bottle|hydr)/.test(n)) return { sf: "drop.fill", ion: "water" as any };
  if (/(snack|food|granola|cookie|chips|meal)/.test(n)) return { sf: "fork.knife", ion: "restaurant" as any };
  if (/(jacket|coat|sweater|hood|shirt|t\-?shirt|clothes|clothing)/.test(n))
    return { sf: "tshirt.fill", ion: "shirt" as any };
  if (/(flashlight|torch|lamp)/.test(n)) return { sf: "flashlight.on.fill", ion: "flashlight" as any };
  if (/(sock)/.test(n)) return { sf: "tshirt.fill", ion: "shirt" as any };
  if (/(tooth|brush|toothpaste|hygiene|wash)/.test(n)) return { sf: "sparkles", ion: "brush" as any };
  if (/(towel)/.test(n)) return { sf: "sparkles", ion: "brush" as any };
  if (/(sunscreen|sun screen|spf|sun)/.test(n)) return { sf: "sun.max.fill", ion: "sunny" as any };
  if (/(bug|mosquito|insect|spray)/.test(n)) return { sf: "ant.fill", ion: "bug" as any };
  if (/(hat|cap|beanie)/.test(n)) return { sf: "sun.max.fill", ion: "sunny" as any };
  if (/(name\s?tag|nametag|tag)/.test(n)) return { sf: "tag.fill", ion: "pricetag" as any };
  if (/(whistle|alarm|bell)/.test(n)) return { sf: "bell.fill", ion: "notifications" as any };
  if (/(backpack|pack|bag)/.test(n)) return { sf: "bag.fill", ion: "briefcase" as any };
  return { sf: "leaf.fill", ion: "leaf" as any };
}

export default function ItemIcon({
  name,
  size = 22,
  color = "#153418",
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const p = pickIconFor(name);
  if (Platform.OS === "ios") {
    return <SymbolView name={p.sf} pointSize={size} tintColor={color} style={{ width: size, height: size }} />;
  }
  return <Ionicons name={p.ion} size={size} color={color} />;
}
