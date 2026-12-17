import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Lang } from "@/features/store/types";
import { useAppStore } from "@/features/store/use-app-store";

const money = (price: number) => `€ ${price.toFixed(2)}`;

export function AccountantView({ lang }: { lang: Lang }) {
  const { roleAccess, orders } = useAppStore();
  const [section, setSection] = useState<"revenue" | "ledger">("revenue");

  if (!roleAccess.accountant.enabled) {
    return (
      <View style={styles.sectionNarrow}>
        <View style={styles.restrictedCard}>
          <Feather name="lock" size={28} color="#B88A3E" />
          <Text style={styles.blockHeading}>
            {lang === "en" ? "Accountant Access Restricted" : "Buchhalter-Zugriff gesperrt"}
          </Text>
          <Text style={styles.body}>
            {lang === "en"
              ? "Admin has disabled access for the Accountant role."
              : "Der Admin hat den Zugriff für die Buchhalter-Rolle deaktiviert."}
          </Text>
        </View>
      </View>
    );
  }

  const totalRevenue = orders.reduce((sum, o) => sum + o.total, 0);
  const cashTotal = orders
    .filter((o) => o.paymentMethod === "cash")
    .reduce((sum, o) => sum + o.total, 0);
  const cardTotal = orders
    .filter((o) => o.paymentMethod === "card")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <View style={styles.sectionNarrow}>
      <Text style={styles.eyebrow}>Al-Anabtawi · Finance</Text>
      <Text style={styles.heading}>
        {lang === "en" ? "Accountant Dashboard" : "Buchhaltungsbereich"}
      </Text>

      {/* Feature Selector Buttons */}
      <View style={styles.tabRow}>
        <Pressable
          onPress={() => setSection("revenue")}
          style={[styles.tabButton, section === "revenue" && styles.tabButtonActive]}
        >
          <Feather
            name="dollar-sign"
            size={16}
            color={section === "revenue" ? "#FFFFFF" : "#3B2314"}
          />
          <Text style={[styles.tabButtonText, section === "revenue" && styles.tabButtonTextActive]}>
            {lang === "en" ? "Revenue Summary" : "Umsatzübersicht"}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setSection("ledger")}
          style={[styles.tabButton, section === "ledger" && styles.tabButtonActive]}
        >
          <Feather
            name="file-text"
            size={16}
            color={section === "ledger" ? "#FFFFFF" : "#3B2314"}
          />
          <Text style={[styles.tabButtonText, section === "ledger" && styles.tabButtonTextActive]}>
            {lang === "en" ? `Order Ledger (${orders.length})` : `Buchungen (${orders.length})`}
          </Text>
        </Pressable>
      </View>

      {section === "revenue" && (
        roleAccess.accountant.canViewRevenue ? (
          <View style={styles.metricRow}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>
                {lang === "en" ? "Total Revenue" : "Gesamtumsatz"}
              </Text>
              <Text style={styles.metricValue}>{money(totalRevenue)}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>{lang === "en" ? "Cash" : "Bar"}</Text>
              <Text style={styles.metricValue}>{money(cashTotal)}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>{lang === "en" ? "Card" : "Karte"}</Text>
              <Text style={styles.metricValue}>{money(cardTotal)}</Text>
            </View>
          </View>
        ) : (
          <View style={styles.cardBlock}>
            <Text style={styles.body}>
              {lang === "en"
                ? "Revenue summary is restricted by Admin."
                : "Umsatzübersicht durch Admin gesperrt."}
            </Text>
          </View>
        )
      )}

      {section === "ledger" && (
        roleAccess.accountant.canViewOrderLedger ? (
          <View style={styles.cardBlock}>
            <Text style={styles.blockHeading}>
              {lang === "en" ? "Order Financial Ledger" : "Bestell-Finanzübersicht"}
            </Text>
            {orders.map((order) => (
              <View key={order.id} style={styles.ledgerRow}>
                <View style={styles.ledgerMeta}>
                  <Text style={styles.ledgerId}>
                    #{order.id} · {order.customerName}
                  </Text>
                  <Text style={styles.bodySmall}>
                    {order.district} · {order.paymentMethod.toUpperCase()} · {order.status}
                  </Text>
                </View>
                <Text style={styles.price}>{money(order.total)}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.cardBlock}>
            <Text style={styles.body}>
              {lang === "en"
                ? "Order ledger is restricted by Admin."
                : "Bestellübersicht durch Admin gesperrt."}
            </Text>
          </View>
        )
      )}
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
  tabRow: { flexDirection: "row", gap: 8 },
  tabButton: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 7,
    backgroundColor: "#FFFFFF",
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderWidth: 1,
    borderColor: "#E8DEC8",
  },
  tabButtonActive: { backgroundColor: "#3B2314", borderColor: "#3B2314" },
  tabButtonText: { color: "#3B2314", fontSize: 13, fontWeight: "700" },
  tabButtonTextActive: { color: "#FFFFFF" },
  restrictedCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 28,
    alignItems: "center",
    gap: 10,
  },
  metricRow: { flexDirection: "row", gap: 9 },
  metric: { flex: 1, backgroundColor: "#3B2314", borderRadius: 20, padding: 14 },
  metricLabel: { color: "#E8DEC8", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 },
  metricValue: { color: "#FFFFFF", fontSize: 20, fontWeight: "700", marginTop: 6 },
  cardBlock: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 18, gap: 10 },
  blockHeading: { color: "#3B2314", fontSize: 20, fontWeight: "700" },
  body: { color: "#3B2314", fontSize: 14, lineHeight: 20, textAlign: "center" },
  bodySmall: { color: "#3B2314", opacity: 0.72, fontSize: 12, lineHeight: 17 },
  ledgerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: "#E8DEC8",
  },
  ledgerMeta: { flex: 1, gap: 2 },
  ledgerId: { color: "#3B2314", fontWeight: "700", fontSize: 14 },
  price: { color: "#B88A3E", fontWeight: "700", fontSize: 15 },
});
