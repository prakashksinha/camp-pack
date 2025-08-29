// app/(tabs)/index.tsx
import React, { Fragment, useCallback, useEffect, useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Linking,
  ListRenderItem,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  Share,
  StatusBar,
  Switch,
  Text,
  TextInput,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as Location from "expo-location";
import ItemIcon, { pickIconFor } from "@/components/ItemIcon";
import { theme } from "@/theme";

type Item = { id: string; name: string; checked: boolean; builtIn: boolean; type?: string };

const STORAGE_ITEMS = "camp-pack-items:v2";
const STORAGE_BASECAMP = "camp-pack-basecamp:v1";

const SEED_NAMES = [
  "Backpack",
  "Water bottle",
  "Snacks",
  "Jacket",
  "Flashlight",
  "Extra socks",
  "Toothbrush",
  "Small towel",
  "Sunscreen",
  "Bug spray",
  "Hat",
  "Name tag",
  "Whistle",
];
const PRELOADED: Item[] = SEED_NAMES.map((name, i) => ({
  id: `seed-${i}`,
  name,
  checked: false,
  builtIn: true,
}));

export default function Index() {
  const c = theme.colors;
  const f = theme.fonts;

  const [items, setItems] = useState<Item[]>([]);
  const [newName, setNewName] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingText, setEditingText] = useState("");
  const [kidMode, setKidMode] = useState(true);

  const [baseLat, setBaseLat] = useState<string>("");
  const [baseLng, setBaseLng] = useState<string>("");
  const [locDenied, setLocDenied] = useState(false);
  const [locLoading, setLocLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_ITEMS);
        const saved = raw ? (JSON.parse(raw) as Item[]) : [];
        setItems(mergeSeeds(saved));
      } catch {
        setItems(PRELOADED);
      }

      try {
        const rawBC = await AsyncStorage.getItem(STORAGE_BASECAMP);
        if (rawBC) {
          const { lat, lng } = JSON.parse(rawBC) as { lat: string; lng: string };
          setBaseLat(lat ?? "");
          setBaseLng(lng ?? "");
        }
      } catch {
        // ignore
      }

      if (!baseLat || !baseLng) await useMyLocation(true);
    })();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    AsyncStorage.setItem(STORAGE_ITEMS, JSON.stringify(items)).catch(() => {});
  }, [items]);

  const remaining = useMemo(() => items.filter((i) => !i.checked).length, [items]);

  function mergeSeeds(existing: Item[]) {
    const have = new Set(existing.map((i) => i.name.toLowerCase()));
    const add = PRELOADED.filter((s) => !have.has(s.name.toLowerCase()));
    const withTypes = existing.map((i) => (i.type ? i : { ...i, type: pickIconFor(i.name).sf }));
    return [...withTypes, ...add];
  }

  function addItem() {
    const name = newName.trim();
    if (!name) return;
    if (items.some((i) => i.name.toLowerCase() === name.toLowerCase())) {
      Alert.alert("Already added", "That item is already on your list.");
      return;
    }
    setItems((prev) => [
      { id: `u-${Date.now()}`, name, checked: false, builtIn: false, type: pickIconFor(name).sf },
      ...prev,
    ]);
    setNewName("");
  }

  function toggle(id: string) {
    setItems((prev) => prev.map((i) => (i.id === id ? { ...i, checked: !i.checked } : i)));
  }
  function startEdit(item: Item) {
    setEditingId(item.id);
    setEditingText(item.name);
  }
  function saveEdit() {
    const txt = editingText.trim();
    if (!editingId) return;
    if (!txt) return Alert.alert("Name required", "Please enter a name.");
    if (items.some((i) => i.id !== editingId && i.name.toLowerCase() === txt.toLowerCase()))
      return Alert.alert("Already exists", "Another item already has that name.");
    setItems((prev) => prev.map((i) => (i.id === editingId ? { ...i, name: txt, type: pickIconFor(txt).sf } : i)));
    setEditingId(null);
    setEditingText("");
  }
  function cancelEdit() {
    setEditingId(null);
    setEditingText("");
  }
  function deleteItem(id: string) {
    const it = items.find((i) => i.id === id);
    if (!it) return;
    Alert.alert("Delete item", `Remove “${it.name}”?`, [
      { text: "Cancel", style: "cancel" },
      { text: "Delete", style: "destructive", onPress: () => setItems((prev) => prev.filter((i) => i.id !== id)) },
    ]);
  }

  const fmt = (n: number) => n.toFixed(6);
  const useMyLocation = useCallback(async (silent = false) => {
    try {
      setLocLoading(true);
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setLocDenied(true);
        if (!silent) Alert.alert("Permission denied", "Enable location in Settings.");
        return;
      }
      setLocDenied(false);
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      const lat = fmt(pos.coords.latitude),
        lng = fmt(pos.coords.longitude);
      setBaseLat(lat);
      setBaseLng(lng);
      await AsyncStorage.setItem(STORAGE_BASECAMP, JSON.stringify({ lat, lng }));
      if (!silent) Alert.alert("Basecamp set", "Using your current location.");
    } catch {
      if (!silent) Alert.alert("Location error", "Could not get your location.");
    } finally {
      setLocLoading(false);
    }
  }, []);

  function manualSaveBasecamp() {
    const lat = parseFloat(baseLat),
      lng = parseFloat(baseLng);
    const valid = isFinite(lat) && isFinite(lng) && Math.abs(lat) <= 90 && Math.abs(lng) <= 180;
    if (!valid) return Alert.alert("Invalid coordinates", "Latitude −90..90, Longitude −180..180.");
    AsyncStorage.setItem(STORAGE_BASECAMP, JSON.stringify({ lat: baseLat, lng: baseLng })).catch(() => {});
    Alert.alert("Saved", "Basecamp location saved.");
  }

  async function openInMaps() {
    const lat = parseFloat(baseLat),
      lng = parseFloat(baseLng);
    if (!isFinite(lat) || !isFinite(lng)) return Alert.alert("Missing location", "We need a location first.");
    const label = encodeURIComponent("Basecamp 🏕️");
    const apple = `http://maps.apple.com/?ll=${lat},${lng}&q=${label}`;
    const google = `https://www.google.com/maps/search/?api=1&query=${lat},${lng}`;
    const url = Platform.OS === "ios" ? apple : google;
    const supported = await Linking.canOpenURL(url);
    if (supported) Linking.openURL(url);
    else Linking.openURL(google);
  }

  async function shareList() {
    const checked = items.filter((i) => i.checked).map((i) => `☑ ${i.name}`);
    const unchecked = items.filter((i) => !i.checked).map((i) => `□ ${i.name}`);
    let body = `⛺️ Camp Pack Checklist\n\n`;
    if (unchecked.length) body += `To Pack (${unchecked.length}):\n${unchecked.join("\n")}\n\n`;
    if (checked.length) body += `Packed (${checked.length}):\n${checked.join("\n")}\n\n`;
    const lat = parseFloat(baseLat),
      lng = parseFloat(baseLng);
    if (isFinite(lat) && isFinite(lng)) {
      const label = encodeURIComponent("Basecamp 🏕️");
      const apple = `http://maps.apple.com/?ll=${lat},${lng}&q=${label}`;
      body += `Basecamp: ${lat.toFixed(6)}, ${lng.toFixed(6)}\nApple Maps: ${apple}\n`;
    }
    try {
      await Share.share({ title: "Camp Pack Checklist", message: body });
    } catch {
      Alert.alert("Share failed", "Unable to open the share sheet.");
    }
  }

  const renderItem: ListRenderItem<Item> = ({ item }) => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        padding: kidMode ? 16 : 12,
        borderRadius: 16,
        borderWidth: 1,
        borderColor: c.border,
        marginVertical: 6,
        backgroundColor: c.card,
        opacity: item.checked ? 0.6 : 1,
      }}
    >
      <Pressable onPress={() => toggle(item.id)} hitSlop={kidMode ? 12 : 6} style={{ paddingRight: kidMode ? 14 : 10 }}>
        <Text style={{ fontSize: kidMode ? 26 : 22 }}>{item.checked ? "✅" : "⬜️"}</Text>
      </Pressable>
      <ItemIcon name={item.name} size={kidMode ? 22 : 20} color={c.text} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        <Text style={{ fontSize: kidMode ? 18 : 16, fontFamily: f.bold, color: c.text }}>
          {item.name} {item.builtIn ? "🌲" : "🧒"}
        </Text>
        <Text style={{ fontSize: kidMode ? 13 : 12, fontFamily: f.regular, color: c.textMuted }}>
          {item.builtIn ? "Preloaded" : "Added by you"}
        </Text>
      </View>
      <Pressable onPress={() => startEdit(item)} hitSlop={10} style={{ paddingHorizontal: 8 }}>
        <Text style={{ fontSize: kidMode ? 18 : 16 }}>✏️</Text>
      </Pressable>
      <Pressable onPress={() => deleteItem(item.id)} hitSlop={10} style={{ paddingLeft: 6 }}>
        <Text style={{ fontSize: kidMode ? 18 : 16 }}>🗑️</Text>
      </Pressable>
    </View>
  );

  const ListHeader = (
    <Fragment>
      {/* header card */}
      <View
        style={{
          padding: 16,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: c.border,
          backgroundColor: c.accent2,
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flexShrink: 1 }}>
          <Text style={{ fontSize: 28, fontFamily: f.heavy, color: c.primary }}>⛺️ Camp Pack</Text>
          <Text style={{ marginTop: 2, color: c.textMuted, fontFamily: f.bold }}>
            {remaining ? `${remaining} to pack` : "All packed! 🎉"}
          </Text>
        </View>
        <View style={{ alignItems: "flex-end" }}>
          <Text style={{ fontSize: 12, color: c.textMuted, marginBottom: 4, fontFamily: f.regular }}>Kid Mode</Text>
          <Switch value={kidMode} onValueChange={setKidMode} trackColor={{ false: "#ddd", true: c.accent }} thumbColor={kidMode ? c.primary : "#999"} />
          <Pressable
            onPress={shareList}
            style={{
              marginTop: 8,
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderWidth: 1,
              borderColor: c.border,
              borderRadius: 10,
              backgroundColor: c.accent,
            }}
          >
            <Text style={{ fontFamily: f.bold, color: c.text }}>Share</Text>
          </Pressable>
        </View>
      </View>

      {/* basecamp card */}
      <View style={{ marginTop: 16, padding: 12, backgroundColor: c.card, borderRadius: 18, borderWidth: 1, borderColor: c.border }}>
        <Text style={{ fontSize: 14, marginBottom: 8, fontFamily: f.bold, color: c.text }}>Basecamp (auto-detected) 🏕️</Text>
        {locDenied && (
          <Text style={{ color: "#B45309", marginBottom: 8, fontFamily: f.regular }}>
            Location permission denied. Enable it in Settings or enter manually below.
          </Text>
        )}
        <View style={{ flexDirection: "row", marginBottom: 10 }}>
          <Pressable
            onPress={() => useMyLocation()}
            style={{
              paddingVertical: kidMode ? 12 : 10,
              paddingHorizontal: kidMode ? 16 : 14,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: c.border,
              backgroundColor: c.accent2,
              marginRight: 10,
              opacity: locLoading ? 0.6 : 1,
            }}
            disabled={locLoading}
          >
            <Text style={{ fontFamily: f.bold, color: c.text }}>{locLoading ? "Finding…" : "Use my location"}</Text>
          </Pressable>
          <Pressable
            onPress={openInMaps}
            style={{
              paddingVertical: kidMode ? 12 : 10,
              paddingHorizontal: kidMode ? 16 : 14,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: c.border,
              backgroundColor: c.accent,
            }}
          >
            <Text style={{ fontFamily: f.bold, color: c.text }}>Open in Maps 🗺️</Text>
          </Pressable>
        </View>
        <View style={{ flexDirection: "row" }}>
          <TextInput
            value={baseLat}
            onChangeText={setBaseLat}
            placeholder="Latitude"
            keyboardType="numbers-and-punctuation"
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: c.border,
              borderRadius: 12,
              padding: kidMode ? 12 : 10,
              backgroundColor: "#FAFEFF",
              marginRight: 8,
              fontFamily: f.regular,
              color: c.text,
            }}
          />
          <TextInput
            value={baseLng}
            onChangeText={setBaseLng}
            placeholder="Longitude"
            keyboardType="numbers-and-punctuation"
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: c.border,
              borderRadius: 12,
              padding: kidMode ? 12 : 10,
              backgroundColor: "#FAFEFF",
              fontFamily: f.regular,
              color: c.text,
            }}
          />
        </View>
        <Pressable
          onPress={manualSaveBasecamp}
          style={{
            marginTop: 10,
            paddingVertical: kidMode ? 12 : 10,
            paddingHorizontal: kidMode ? 16 : 14,
            borderRadius: 12,
            borderWidth: 1,
            borderColor: c.border,
            backgroundColor: c.accent,
          }}
        >
          <Text style={{ fontFamily: f.bold, color: c.text }}>Save manually</Text>
        </Pressable>
      </View>

      {/* add item card */}
      <View style={{ marginTop: 16, padding: 12, backgroundColor: c.card, borderRadius: 18, borderWidth: 1, borderColor: c.border }}>
        <Text style={{ fontSize: 14, marginBottom: 8, fontFamily: f.bold, color: c.text }}>Add an item</Text>
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          <TextInput
            value={newName}
            onChangeText={setNewName}
            placeholder="e.g., Rain poncho"
            autoCapitalize="words"
            style={{
              flex: 1,
              borderWidth: 1,
              borderColor: c.border,
              borderRadius: 12,
              padding: kidMode ? 12 : 10,
              backgroundColor: "#FAFEFF",
              marginRight: 8,
              fontFamily: f.regular,
              color: c.text,
            }}
          />
          <Pressable
            onPress={addItem}
            style={{
              paddingVertical: kidMode ? 12 : 10,
              paddingHorizontal: kidMode ? 16 : 14,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: c.border,
              backgroundColor: c.accent,
            }}
          >
            <Text style={{ fontFamily: f.heavy, color: c.text }}>Add</Text>
          </Pressable>
        </View>
      </View>
    </Fragment>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: c.bg }}>
      <StatusBar barStyle="dark-content" />
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : undefined}>
        <FlatList
          data={items}
          keyExtractor={(it) => it.id}
          renderItem={renderItem}
          ListHeaderComponent={ListHeader}
          contentContainerStyle={{ padding: 18, paddingBottom: 40 }}
          keyboardShouldPersistTaps="handled"
        />
      </KeyboardAvoidingView>

      {/* edit modal */}
      <Modal transparent visible={editingId !== null} animationType="fade" onRequestClose={cancelEdit}>
        <View style={{ flex: 1, backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "center" }}>
          <View style={{ width: "88%", borderRadius: 18, padding: 16, backgroundColor: c.card, borderWidth: 1, borderColor: c.border }}>
            <Text style={{ fontSize: 16, fontFamily: f.bold, color: c.text }}>Edit item</Text>
            <TextInput
              value={editingText}
              onChangeText={setEditingText}
              autoFocus
              style={{
                marginTop: 10,
                borderWidth: 1,
                borderColor: c.border,
                borderRadius: 12,
                padding: 12,
                backgroundColor: "#FAFEFF",
                fontFamily: f.regular,
                color: c.text,
              }}
            />
            <View style={{ flexDirection: "row", justifyContent: "flex-end", marginTop: 12 }}>
              <Pressable onPress={cancelEdit} style={{ padding: 10, marginRight: 8 }}>
                <Text style={{ color: c.textMuted, fontFamily: f.bold }}>Cancel</Text>
              </Pressable>
              <Pressable
                onPress={saveEdit}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 14,
                  borderRadius: 10,
                  borderWidth: 1,
                  borderColor: c.border,
                  backgroundColor: c.accent,
                }}
              >
                <Text style={{ fontFamily: f.bold, color: c.text }}>Save</Text>
              </Pressable>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}
