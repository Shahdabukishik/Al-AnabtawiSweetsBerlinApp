import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Lang } from "@/features/store/types";
import { useAppStore } from "@/features/store/use-app-store";

type TimeFilter = "today" | "week" | "month" | "custom";
type PayFilter = "all" | "cash" | "card";
type SortBy = "date" | "amount";

const DAY_MS = 86_400_000;
const money = (price: number) => `€ ${price.toFixed(2)}`;

export function AccountantView({ lang }: { lang: Lang }) {
  const { roleAccess, orders } = useAppStore();
  const [section, setSection] = useState<"revenue" | "ledger">("revenue");
  const [timeFilter, setTimeFilter] = useState<TimeFilter>("month");
  const [customFrom, setCustomFrom] = useState("");
  const [customTo, setCustomTo] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [payFilter, setPayFilter] = useState<PayFilter>("all");
  const [sortBy, setSortBy] = useState<SortBy>("date");
  const [now] = useState(() => Date.now());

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

  const inTimeRange = (ms: number) => {
    if (timeFilter === "today") return now - ms <= DAY_MS;
    if (timeFilter === "week") return now - ms <= 7 * DAY_MS;
    if (timeFilter === "month") return now - ms <= 30 * DAY_MS;
    const fromMs = customFrom.trim() ? Date.parse(customFrom.trim()) : 0;
    const toMs = customTo.trim() ? Date.parse(customTo.trim()) + DAY_MS : Number.MAX_SAFE_INTEGER;
    if (Number.isNaN(fromMs) || Number.isNaN(toMs)) return true;
    return ms >= fromMs && ms <= toMs;
  };

  const timeFilteredOrders = orders.filter((o) => inTimeRange(o.createdAtMs));
  const totalOrderValue = timeFilteredOrders.reduce((sum, o) => sum + o.total, 0);
  const completedSales = timeFilteredOrders
    .filter((o) => o.status === "delivered")
    .reduce((sum, o) => sum + o.total, 0);
  const cancelledOrdersValue = timeFilteredOrders
    .filter((o) => o.status === "cancelled" || o.status === "failed_delivery")
    .reduce((sum, o) => sum + o.total, 0);
  const pendingPayments = timeFilteredOrders
    .filter(
      (o) =>
        o.status !== "delivered" && o.status !== "cancelled" && o.status !== "failed_delivery",
    )
    .reduce((sum, o) => sum + o.total, 0);

  const q = searchQuery.trim().toLowerCase();
  const ledgerOrders = timeFilteredOrders
    .filter((o) => {
      const matchSearch =
        !q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);
      const matchPay = payFilter === "all" || o.paymentMethod === payFilter;
      return matchSearch && matchPay;
    })
    .sort((a, b) =>
      sortBy === "amount" ? b.total - a.total : b.createdAtMs - a.createdAtMs,
    );

  const renderPill = (label: string, active: boolean, onPress: () => void) => (
    <Pressable onPress={onPress} style={[styles.pill, active && styles.pillActive]}>
      <Text style={[styles.pillText, active && styles.pillTextActive]}>{label}</Text>
    </Pressable>
  );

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
            {lang === "en"
              ? `Order Ledger (${ledgerOrders.length})`
              : `Buchungen (${ledgerOrders.length})`}
          </Text>
        </Pressable>
      </View>

      {/* Time Filter */}
      <View style={styles.cardBlock}>
        <Text style={styles.fieldLabel}>{lang === "en" ? "Time Range" : "Zeitraum"}</Text>
        <View style={styles.wrap}>
          {renderPill("Today", timeFilter === "today", () => setTimeFilter("today"))}
          {renderPill("This Week", timeFilter === "week", () => setTimeFilter("week"))}
          {renderPill("This Month", timeFilter === "month", () => setTimeFilter("month"))}
          {renderPill("Custom Range", timeFilter === "custom", () => setTimeFilter("custom"))}
        </View>
        {timeFilter === "custom" && (
          <View style={styles.customRow}>
            <TextInput
              placeholder="From (YYYY-MM-DD)"
              value={customFrom}
              onChangeText={setCustomFrom}
              style={styles.dateInput}
            />
            <TextInput
              placeholder="To (YYYY-MM-DD)"
              value={customTo}
              onChangeText={setCustomTo}
              style={styles.dateInput}
            />
          </View>
        )}
      </View>

      {section === "revenue" &&
        (roleAccess.accountant.canViewRevenue ? (
          <View style={styles.metricGrid}>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Total Order Value</Text>
              <Text style={styles.metricValue}>{money(totalOrderValue)}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Completed Sales</Text>
              <Text style={styles.metricValue}>{money(completedSales)}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Cancelled Value</Text>
              <Text style={styles.metricValue}>{money(cancelledOrdersValue)}</Text>
            </View>
            <View style={styles.metric}>
              <Text style={styles.metricLabel}>Pending Payments</Text>
              <Text style={styles.metricValue}>{money(pendingPayments)}</Text>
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
        ))}

      {section === "ledger" &&
        (roleAccess.accountant.canViewOrderLedger ? (
          <View style={styles.cardBlock}>
            <Text style={styles.blockHeading}>
              {lang === "en" ? "Order Financial Ledger" : "Bestell-Finanzübersicht"}
            </Text>

            <View style={styles.searchBox}>
              <Feather name="search" size={16} color="#B88A3E" />
              <TextInput
                placeholder={
                  lang === "en"
                    ? "Search order # or customer name..."
                    : "Bestellnr. oder Kunde suchen..."
                }
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={styles.searchInput}
              />
            </View>

            <View style={styles.wrap}>
              {renderPill("All Pay", payFilter === "all", () => setPayFilter("all"))}
              {renderPill("Cash", payFilter === "cash", () => setPayFilter("cash"))}
              {renderPill("Card / Visa", payFilter === "card", () => setPayFilter("card"))}
              {renderPill("Sort: Date", sortBy === "date", () => setSortBy("date"))}
              {renderPill("Sort: Amount", sortBy === "amount", () => setSortBy("amount"))}
            </View>

            {ledgerOrders.map((order) => (
              <View key={order.id} style={styles.ledgerRow}>
                <View style={styles.ledgerMeta}>
                  <Text style={styles.ledgerId}>
                    #{order.id} · {order.customerName}
                  </Text>
                  <Text style={styles.bodySmall}>
                    {order.createdAt} · {order.paymentMethod.toUpperCase()} ·{" "}
                    {order.status.replace(/_/g, " ")}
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
        ))}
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
  fieldLabel: {
    color: "#B88A3E",
    fontSize: 11,
    textTransform: "uppercase",
    fontWeight: "700",
    letterSpacing: 1,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  pill: {
    backgroundColor: "#F3ECE0",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  pillActive: { backgroundColor: "#B88A3E" },
  pillText: { color: "#3B2314", fontSize: 11, fontWeight: "700" },
  pillTextActive: { color: "#FFFFFF" },
  customRow: { flexDirection: "row", gap: 8 },
  dateInput: {
    flex: 1,
    backgroundColor: "#F3ECE0",
    borderRadius: 12,
    padding: 10,
    color: "#3B2314",
    fontSize: 12,
  },
  metricGrid: { flexDirection: "row", flexWrap: "wrap", gap: 9 },
  metric: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: "#3B2314",
    borderRadius: 20,
    padding: 14,
  },
  metricLabel: { color: "#E8DEC8", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 },
  metricValue: { color: "#FFFFFF", fontSize: 20, fontWeight: "700", marginTop: 6 },
  cardBlock: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 18, gap: 10 },
  blockHeading: { color: "#3B2314", fontSize: 20, fontWeight: "700" },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#F3ECE0",
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  searchInput: { flex: 1, color: "#3B2314", fontSize: 13 },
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
