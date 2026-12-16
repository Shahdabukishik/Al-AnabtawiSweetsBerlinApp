import { Feather } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";

export type NavTab = "home" | "menu" | "cart" | "account";

type BottomNavBarProps = {
  activeTab: string;
  bottomInset: number;
  cartCount: number;
  labels: Record<NavTab, string>;
  onSelect: (tab: NavTab) => void;
};

const NAV_ITEMS: { key: NavTab; icon: keyof typeof Feather.glyphMap }[] = [
  { key: "home", icon: "home" },
  { key: "menu", icon: "grid" },
  { key: "cart", icon: "shopping-bag" },
  { key: "account", icon: "user" },
];

export function BottomNavBar({
  activeTab,
  bottomInset,
  cartCount,
  labels,
  onSelect,
}: BottomNavBarProps) {
  return (
    <View style={[styles.container, { bottom: Math.max(bottomInset, 8) }]}>
      {NAV_ITEMS.map(({ key, icon }) => {
        const isActive = activeTab === key;
        return (
          <Pressable
            key={key}
            onPress={() => onSelect(key)}
            style={[styles.item, isActive && styles.itemActive]}
          >
            <View style={styles.iconWrap}>
              <Feather name={icon} size={18} color={isActive ? "#FFFFFF" : "#E8DEC8"} />
              {key === "cart" && cartCount > 0 && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{cartCount}</Text>
                </View>
              )}
            </View>
            <Text style={[styles.label, isActive && styles.labelActive]} numberOfLines={1}>
              {labels[key]}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    left: 8,
    right: 8,
    backgroundColor: "#3B2314",
    borderRadius: 24,
    paddingVertical: 8,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    shadowColor: "#3B2314",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 16,
    elevation: 8,
  },
  item: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 8,
    borderRadius: 18,
    gap: 4,
  },
  itemActive: {
    backgroundColor: "#B88A3E",
  },
  iconWrap: {
    position: "relative",
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -12,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    color: "#3B2314",
    fontSize: 10,
    fontWeight: "700",
  },
  label: {
    color: "#E8DEC8",
    fontSize: 11,
    fontWeight: "700",
  },
  labelActive: {
    color: "#FFFFFF",
  },
});

