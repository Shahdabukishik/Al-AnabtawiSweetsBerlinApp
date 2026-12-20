import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Image, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ActionButton } from "@/components/ui/ActionButton";
import { WEIGHTS } from "@/features/store/seed-data";
import { Lang, Product, SavedPlate } from "@/features/store/types";
import { useAppStore } from "@/features/store/use-app-store";
import { getProductImageSource } from "@/services/api/mappers";

const SIZE_SHORT_LABELS = ["½ oz", "1 oz", "0.5 kg", "1.0 kg", "1.5 kg"];
const money = (price: number) => `€ ${price.toFixed(2)}`;

export type PlateEntry = {
  id: string;
  product: Product;
  weightIndex: number;
  weight: string;
  price: number;
};

export function CustomPlateView({
  lang,
  onAddPlateToCart,
}: {
  lang: Lang;
  onAddPlateToCart: (entries: PlateEntry[], syrup: string, customName?: string) => void;
}) {
  const { session, products, savedPlates, saveCustomPlate, deleteSavedPlate } = useAppStore();
  const [plateEntries, setPlateEntries] = useState<PlateEntry[]>([]);
  const [selectedSizes, setSelectedSizes] = useState<Record<string, number>>({});
  const [syrup, setSyrup] = useState("standard");
  const [plateName, setPlateName] = useState("");
  const [savedNotice, setSavedNotice] = useState(false);

  const availableProducts = products.filter((p) => p.available);
  const plateTotal = plateEntries.reduce((sum, e) => sum + e.price, 0);
  const isLoggedIn = Boolean(session?.email);
  const mySavedPlates = isLoggedIn
    ? savedPlates.filter((p) => p.userEmail.toLowerCase() === session!.email.toLowerCase())
    : [];

  const handleSavePlate = () => {
    if (!session || plateEntries.length === 0 || !plateName.trim()) return;
    saveCustomPlate({
      name: plateName.trim(),
      userEmail: session.email,
      syrup,
      entries: plateEntries.map((e) => ({
        productId: e.product.id,
        productName: e.product.name,
        productNameDe: e.product.de,
        weightIndex: e.weightIndex,
        weight: e.weight,
        price: e.price,
        image: e.product.image,
      })),
      total: plateTotal,
      createdAt: "Saved",
    });
    setPlateName("");
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  const handleReorderSavedPlate = (plate: SavedPlate) => {
    const entries: PlateEntry[] = plate.entries.map((item, idx) => {
      const found = products.find((p) => p.id === item.productId);
      const fallbackProduct: Product = found ?? {
        id: item.productId,
        name: item.productName,
        de: item.productNameDe,
        description: "",
        descriptionDe: "",
        category: "custom",
        pricesBySize: [item.price],
        image: item.image,
        vegan: false,
        available: true,
        showOnHome: false,
        showOnMenu: false,
      };
      return {
        id: `${plate.id}-${idx}-${Date.now()}`,
        product: fallbackProduct,
        weightIndex: item.weightIndex,
        weight: item.weight,
        price: item.price,
      };
    });
    onAddPlateToCart(entries, plate.syrup, plate.name);
  };

  const addItemToPlate = (product: Product) => {
    const idx = selectedSizes[product.id] ?? 0;
    const weight = WEIGHTS[idx] ?? WEIGHTS[0];
    const price = product.pricesBySize[idx] ?? product.pricesBySize[0] ?? 0;
    setPlateEntries((prev) => [
      ...prev,
      { id: `${product.id}-${Date.now()}-${Math.random()}`, product, weightIndex: idx, weight, price },
    ]);
  };

  return (
    <View style={styles.sectionNarrow}>
      <Text style={styles.eyebrow}>
        {lang === "en" ? "Build your own" : "Eigener Teller"}
      </Text>
      <Text style={styles.heading}>
        {lang === "en" ? "Custom Sweet Plate" : "Individueller Teller"}
      </Text>
      <Text style={styles.bodySmall}>
        {lang === "en"
          ? "Pick any sweets and choose the exact weight for each item on your plate."
          : "Wähle deine Lieblingssorten mit dem gewünschten Gewicht für deinen Teller."}
      </Text>

      {/* Saved Named Plates (Logged-in Users Only) */}
      {isLoggedIn && mySavedPlates.length > 0 && (
        <View style={styles.cardBlock}>
          <Text style={styles.blockHeading}>
            {lang === "en" ? "Your Saved Plates" : "Gespeicherte Teller"}
          </Text>
          {mySavedPlates.map((plate) => (
            <View key={plate.id} style={styles.savedPlateRow}>
              <View style={styles.plateEntryInfo}>
                <Text style={styles.entryName}>{plate.name}</Text>
                <Text style={styles.bodySmall}>
                  {plate.entries.length} {lang === "en" ? "items" : "Sorten"} · {money(plate.total)}
                </Text>
              </View>
              <ActionButton
                onPress={() => handleReorderSavedPlate(plate)}
                delayMs={220}
                spinnerColor="#FFFFFF"
                style={styles.reorderBtn}
              >
                <Text style={styles.reorderBtnText}>
                  {lang === "en" ? "Order Again" : "Erneut bestellen"}
                </Text>
              </ActionButton>
              <Pressable onPress={() => deleteSavedPlate(plate.id)} style={styles.removeChip}>
                <Feather name="trash-2" size={14} color="#9E3A2B" />
              </Pressable>
            </View>
          ))}
        </View>
      )}

      {/* Current Plate Summary */}
      <View style={styles.plateSummaryCard}>
        <View style={styles.plateTopRow}>
          <View style={styles.plateIconWrap}>
            <Feather name="disc" size={22} color="#FFFFFF" />
          </View>
          <View style={styles.plateCopy}>
            <Text style={styles.blockHeading}>
              {lang === "en" ? `Your Plate (${plateEntries.length})` : `Dein Teller (${plateEntries.length})`}
            </Text>
            <Text style={styles.price}>{money(plateTotal)}</Text>
          </View>
        </View>

        {plateEntries.length === 0 ? (
          <Text style={styles.bodySmall}>
            {lang === "en"
              ? "Your plate is empty. Add items with your preferred weight below."
              : "Dein Teller ist leer. Füge unten Sorten hinzu."}
          </Text>
        ) : (
          <View style={styles.plateItemsList}>
            {plateEntries.map((entry) => (
              <View key={entry.id} style={styles.plateEntryRow}>
                <View style={styles.plateEntryInfo}>
                  <Text style={styles.entryName}>
                    {lang === "en" ? entry.product.name : entry.product.de}
                  </Text>
                  <Text style={styles.bodySmall}>
                    {entry.weight} · {money(entry.price)}
                  </Text>
                </View>
                <Pressable
                  onPress={() =>
                    setPlateEntries((prev) => prev.filter((item) => item.id !== entry.id))
                  }
                  style={styles.removeChip}
                >
                  <Feather name="trash-2" size={14} color="#9E3A2B" />
                </Pressable>
              </View>
            ))}

            <View style={styles.syrupRow}>
              {(["light", "standard", "separate"] as const).map((s) => (
                <Pressable
                  key={s}
                  onPress={() => setSyrup(s)}
                  style={[styles.syrupPill, syrup === s && styles.syrupPillActive]}
                >
                  <Text style={[styles.syrupText, syrup === s && styles.syrupTextActive]}>
                    {s === "light"
                      ? lang === "en"
                        ? "Light Syrup"
                        : "Wenig Sirup"
                      : s === "standard"
                        ? lang === "en"
                          ? "Standard"
                          : "Klassisch"
                        : lang === "en"
                          ? "Side Jug"
                          : "Separat"}
                  </Text>
                </Pressable>
              ))}
            </View>

            {isLoggedIn ? (
              <View style={styles.savePlateBox}>
                <Text style={styles.savePlateLabel}>
                  {lang === "en"
                    ? "Save this plate with a special name:"
                    : "Mit besonderem Namen speichern:"}
                </Text>
                <View style={styles.savePlateRow}>
                  <TextInput
                    placeholder={lang === "en" ? "e.g. Family Friday Box" : "z.B. Familien-Teller"}
                    value={plateName}
                    onChangeText={setPlateName}
                    style={styles.savePlateInput}
                  />
                  <ActionButton
                    onPress={handleSavePlate}
                    disabled={!plateName.trim()}
                    delayMs={220}
                    spinnerColor="#FFFFFF"
                    style={[styles.savePlateBtn, !plateName.trim() && styles.disabledBtn]}
                  >
                    <Feather name="bookmark" size={14} color="#FFFFFF" />
                    <Text style={styles.savePlateBtnText}>
                      {lang === "en" ? "Save" : "Speichern"}
                    </Text>
                  </ActionButton>
                </View>
                {savedNotice && (
                  <Text style={styles.savedNoticeText}>
                    {lang === "en" ? "Saved to Your Saved Plates!" : "Gespeichert!"}
                  </Text>
                )}
              </View>
            ) : (
              <Text style={styles.guestHint}>
                {lang === "en"
                  ? "Sign in to save this plate with a special name for quick re-ordering."
                  : "Melde dich an, um diesen Teller mit Namen zu speichern."}
              </Text>
            )}

            <ActionButton
              onPress={() => {
                onAddPlateToCart(plateEntries, syrup, plateName.trim() || undefined);
                setPlateEntries([]);
                setPlateName("");
              }}
              delayMs={350}
              spinnerColor="#FFFFFF"
              style={styles.addCartButton}
            >
              <Text style={styles.addCartButtonText}>
                {lang === "en"
                  ? `Add Plate to Cart · ${money(plateTotal)}`
                  : `In den Warenkorb · ${money(plateTotal)}`}
              </Text>
            </ActionButton>
          </View>
        )}
      </View>

      {/* Product Selector with Per-Item Weight Choice */}
      <View style={styles.cardBlock}>
        <Text style={styles.blockHeading}>
          {lang === "en" ? "Choose Items & Weight" : "Sorten & Gewicht wählen"}
        </Text>
        {availableProducts.map((product) => {
          const activeSize = selectedSizes[product.id] ?? 0;
          const activePrice = product.pricesBySize[activeSize] ?? product.pricesBySize[0] ?? 0;
          return (
            <View key={product.id} style={styles.productRow}>
              <View style={styles.productHeader}>
                {getProductImageSource(product.image) ? (
                  <Image source={getProductImageSource(product.image)!} style={styles.thumb} />
                ) : (
                  <View
                    style={[
                      styles.thumb,
                      { backgroundColor: "#F3ECE0", alignItems: "center", justifyContent: "center" },
                    ]}
                  >
                    <Feather name="image" size={18} color="#B88A3E" />
                  </View>
                )}
                <View style={styles.productMeta}>
                  <Text style={styles.entryName}>
                    {lang === "en" ? product.name : product.de}
                  </Text>
                  <Text style={styles.price}>{money(activePrice)}</Text>
                </View>
                <ActionButton
                  onPress={() => addItemToPlate(product)}
                  delayMs={220}
                  spinnerColor="#FFFFFF"
                  style={styles.addBtn}
                >
                  <Feather name="plus" size={16} color="#FFFFFF" />
                  <Text style={styles.addBtnText}>{lang === "en" ? "Add" : "Hinzufügen"}</Text>
                </ActionButton>
              </View>
              <View style={styles.sizesRow}>
                {SIZE_SHORT_LABELS.map((label, idx) => {
                  const selected = activeSize === idx;
                  return (
                    <Pressable
                      key={label}
                      onPress={() => setSelectedSizes((prev) => ({ ...prev, [product.id]: idx }))}
                      style={[styles.sizeChip, selected && styles.sizeChipActive]}
                    >
                      <Text style={[styles.sizeChipText, selected && styles.sizeChipTextActive]}>
                        {label} · {money(product.pricesBySize[idx] ?? 0)}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  sectionNarrow: {
    width: "100%",
    maxWidth: 850,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingVertical: 24,
    gap: 14,
  },
  eyebrow: {
    color: "#B88A3E",
    fontWeight: "700",
    letterSpacing: 2,
    fontSize: 11,
    textTransform: "uppercase",
  },
  heading: { fontSize: 30, lineHeight: 35, color: "#3B2314", fontWeight: "700" },
  bodySmall: { color: "#3B2314", opacity: 0.72, fontSize: 12, lineHeight: 17 },
  plateSummaryCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 18,
    gap: 12,
    borderWidth: 2,
    borderColor: "#B88A3E",
  },
  plateTopRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  plateIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#3B2314",
    alignItems: "center",
    justifyContent: "center",
  },
  plateCopy: { flex: 1 },
  blockHeading: { color: "#3B2314", fontSize: 19, fontWeight: "700" },
  price: { color: "#B88A3E", fontSize: 15, fontWeight: "700" },
  plateItemsList: { gap: 8 },
  plateEntryRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F3ECE0",
    borderRadius: 14,
    padding: 10,
  },
  plateEntryInfo: { flex: 1, gap: 2 },
  entryName: { color: "#3B2314", fontSize: 14, fontWeight: "700" },
  removeChip: { padding: 6 },
  syrupRow: { flexDirection: "row", gap: 6, marginTop: 4 },
  syrupPill: {
    flex: 1,
    backgroundColor: "#F3ECE0",
    borderRadius: 14,
    paddingVertical: 8,
    alignItems: "center",
  },
  syrupPillActive: { backgroundColor: "#3B2314" },
  syrupText: { color: "#3B2314", fontSize: 11, fontWeight: "700" },
  syrupTextActive: { color: "#FFFFFF" },
  addCartButton: {
    backgroundColor: "#B88A3E",
    borderRadius: 22,
    paddingVertical: 13,
    alignItems: "center",
    marginTop: 4,
  },
  addCartButtonText: { color: "#FFFFFF", fontSize: 14, fontWeight: "700" },
  cardBlock: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 18, gap: 12 },
  productRow: {
    backgroundColor: "#F3ECE0",
    borderRadius: 18,
    padding: 12,
    gap: 10,
  },
  productHeader: { flexDirection: "row", alignItems: "center", gap: 10 },
  thumb: { width: 48, height: 48, borderRadius: 12 },
  productMeta: { flex: 1, gap: 2 },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#B88A3E",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  addBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  sizesRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  sizeChip: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#E8DEC8",
  },
  sizeChipActive: { backgroundColor: "#3B2314", borderColor: "#3B2314" },
  sizeChipText: { color: "#3B2314", fontSize: 11, fontWeight: "700" },
  sizeChipTextActive: { color: "#FFFFFF" },
  savedPlateRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F3ECE0",
    borderRadius: 16,
    padding: 12,
  },
  reorderBtn: {
    backgroundColor: "#3B2314",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  reorderBtnText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  savePlateBox: {
    backgroundColor: "#F3ECE0",
    borderRadius: 16,
    padding: 12,
    gap: 8,
    marginTop: 4,
  },
  savePlateLabel: { color: "#3B2314", fontSize: 12, fontWeight: "700" },
  savePlateRow: { flexDirection: "row", gap: 8, alignItems: "center" },
  savePlateInput: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    color: "#3B2314",
    fontSize: 13,
    borderWidth: 1,
    borderColor: "#E8DEC8",
  },
  savePlateBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: "#3B2314",
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  savePlateBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  disabledBtn: { opacity: 0.45 },
  savedNoticeText: { color: "#2E6F40", fontSize: 12, fontWeight: "700" },
  guestHint: { color: "#3B2314", opacity: 0.7, fontSize: 12, fontStyle: "italic", marginTop: 4 },
});
