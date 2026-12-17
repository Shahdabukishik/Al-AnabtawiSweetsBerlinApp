import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Pressable, StyleSheet, Text, View } from "react-native";
import { Lang } from "@/features/store/types";
import { useAppStore } from "@/features/store/use-app-store";

const money = (price: number) => `€ ${price.toFixed(2)}`;

export function DriverView({ lang }: { lang: Lang }) {
  const { session, orders, drivers, markOrderDelivered } = useAppStore();
  const [filter, setFilter] = useState<"not_done" | "done">("not_done");
  const [deliveringId, setDeliveringId] = useState<string | null>(null);

  const activeDriverId = session?.driverId ?? "drv-1";
  const driverProfile = drivers.find((d) => d.id === activeDriverId);
  const myOrders = orders.filter((o) => o.assignedDriverId === activeDriverId);
  const notDoneOrders = myOrders.filter((o) => o.status === "assigned_to_driver");
  const doneOrders = myOrders.filter((o) => o.status === "delivered");
  const bucketTotal = doneOrders.reduce((sum, o) => sum + o.total, 0);

  const handleDeliver = (orderId: string) => {
    if (deliveringId) return;
    setDeliveringId(orderId);
    setTimeout(() => {
      markOrderDelivered(orderId);
      setDeliveringId(null);
    }, 1000);
  };

  const visibleList = filter === "not_done" ? notDoneOrders : doneOrders;

  return (
    <View style={styles.sectionNarrow}>
      <Text style={styles.eyebrow}>Al-Anabtawi · Driver</Text>
      <Text style={styles.heading}>
        {driverProfile?.name ?? (lang === "en" ? "Driver Portal" : "Fahrerbereich")}
      </Text>

      {/* Driver Bucket Card */}
      <View style={styles.bucketCard}>
        <View style={styles.bucketIconWrap}>
          <Feather name="briefcase" size={22} color="#FFFFFF" />
        </View>
        <View style={styles.bucketCopy}>
          <Text style={styles.bucketLabel}>
            {lang === "en" ? "Your Bucket (Delivered Orders)" : "Dein Guthaben (Geliefert)"}
          </Text>
          <Text style={styles.bucketAmount}>{money(bucketTotal)}</Text>
        </View>
        <Text style={styles.bucketCount}>
          {doneOrders.length} {lang === "en" ? "done" : "erledigt"}
        </Text>
      </View>

      {/* Filter Buttons: Not Done / Done */}
      <View style={styles.tabRow}>
        <Pressable
          onPress={() => setFilter("not_done")}
          style={[styles.tabButton, filter === "not_done" && styles.tabButtonActive]}
        >
          <Feather
            name="clock"
            size={16}
            color={filter === "not_done" ? "#FFFFFF" : "#3B2314"}
          />
          <Text style={[styles.tabButtonText, filter === "not_done" && styles.tabButtonTextActive]}>
            {lang === "en"
              ? `Not Done (${notDoneOrders.length})`
              : `Offen (${notDoneOrders.length})`}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setFilter("done")}
          style={[styles.tabButton, filter === "done" && styles.tabButtonActive]}
        >
          <Feather
            name="check-circle"
            size={16}
            color={filter === "done" ? "#FFFFFF" : "#3B2314"}
          />
          <Text style={[styles.tabButtonText, filter === "done" && styles.tabButtonTextActive]}>
            {lang === "en" ? `Done (${doneOrders.length})` : `Erledigt (${doneOrders.length})`}
          </Text>
        </Pressable>
      </View>

      {/* Orders List */}
      <View style={styles.cardBlock}>
        <Text style={styles.blockHeading}>
          {filter === "not_done"
            ? lang === "en"
              ? "Assigned Orders (Not Done)"
              : "Zugewiesene Bestellungen"
            : lang === "en"
              ? "Delivered Orders (Done)"
              : "Gelieferte Bestellungen"}
        </Text>

        {visibleList.length === 0 ? (
          <Text style={styles.bodySmall}>
            {filter === "not_done"
              ? lang === "en"
                ? "No pending deliveries assigned to you."
                : "Keine offenen Lieferungen."
              : lang === "en"
                ? "No delivered orders yet."
                : "Noch keine gelieferten Bestellungen."}
          </Text>
        ) : (
          visibleList.map((order) => {
            const isDelivering = deliveringId === order.id;
            const isDone = order.status === "delivered";
            return (
              <View key={order.id} style={styles.orderCard}>
                <View style={styles.orderHeader}>
                  <View>
                    <Text style={styles.orderId}>
                      {order.customerName} · #{order.id}
                    </Text>
                    <Text style={styles.bodySmall}>{order.createdAt}</Text>
                  </View>
                  <Text style={styles.price}>{money(order.total)}</Text>
                </View>

                <Text style={styles.detailLine}>
                  <Text style={styles.detailLabel}>{lang === "en" ? "Phone: " : "Telefon: "}</Text>
                  {order.phone}
                </Text>
                <Text style={styles.detailLine}>
                  <Text style={styles.detailLabel}>{lang === "en" ? "Place: " : "Bezirk: "}</Text>
                  {order.district}
                </Text>
                <Text style={styles.detailLine}>
                  <Text style={styles.detailLabel}>
                    {lang === "en" ? "Address: " : "Adresse: "}
                  </Text>
                  {order.villageDescription}
                </Text>
                <Text style={styles.itemsSummary}>
                  {order.items.map((i) => `${i.quantity}× ${i.name} (${i.weight})`).join(" · ")}
                </Text>

                {isDone ? (
                  <View style={styles.doneBadge}>
                    <Feather name="check-circle" size={14} color="#2E6F40" />
                    <Text style={styles.doneBadgeText}>
                      {lang === "en"
                        ? `Delivered · +${money(order.total)} to bucket`
                        : `Geliefert · +${money(order.total)}`}
                    </Text>
                  </View>
                ) : (
                  <Pressable
                    onPress={() => handleDeliver(order.id)}
                    disabled={isDelivering}
                    style={styles.primaryButton}
                  >
                    {isDelivering ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <Text style={styles.primaryButtonText}>
                        {lang === "en" ? "Mark as Delivered" : "Als geliefert markieren"}
                      </Text>
                    )}
                  </Pressable>
                )}
              </View>
            );
          })
        )}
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
  bucketCard: {
    backgroundColor: "#3B2314",
    borderRadius: 22,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  bucketIconWrap: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: "#B88A3E",
    alignItems: "center",
    justifyContent: "center",
  },
  bucketCopy: { flex: 1, gap: 2 },
  bucketLabel: { color: "#E8DEC8", fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  bucketAmount: { color: "#FFFFFF", fontSize: 26, fontWeight: "700" },
  bucketCount: { color: "#E8DEC8", fontSize: 12, fontWeight: "700" },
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
  cardBlock: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 18, gap: 12 },
  blockHeading: { color: "#3B2314", fontSize: 20, fontWeight: "700" },
  bodySmall: { color: "#3B2314", opacity: 0.72, fontSize: 12, lineHeight: 17 },
  orderCard: {
    backgroundColor: "#F3ECE0",
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  orderHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  orderId: { color: "#3B2314", fontSize: 15, fontWeight: "700" },
  price: { color: "#B88A3E", fontSize: 16, fontWeight: "700" },
  detailLine: { color: "#3B2314", fontSize: 13, lineHeight: 19 },
  detailLabel: { fontWeight: "700" },
  itemsSummary: { color: "#3B2314", opacity: 0.78, fontSize: 12, marginTop: 2 },
  primaryButton: {
    backgroundColor: "#B88A3E",
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 4,
  },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  doneBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    alignSelf: "flex-start",
    backgroundColor: "#E3F2E7",
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    marginTop: 2,
  },
  doneBadgeText: { color: "#2E6F40", fontSize: 12, fontWeight: "700" },
});
