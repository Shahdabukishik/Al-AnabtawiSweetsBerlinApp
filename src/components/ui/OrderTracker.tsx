import { Feather } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { Lang, Order, OrderStatus } from "@/features/store/types";

const STEPS: {
  key: OrderStatus;
  icon: keyof typeof Feather.glyphMap;
  en: string;
  de: string;
}[] = [
  { key: "placed", icon: "shopping-bag", en: "Order Placed", de: "Bestellt" },
  { key: "confirmed", icon: "check-circle", en: "Confirmed", de: "Bestätigt" },
  { key: "preparing", icon: "package", en: "Preparing", de: "In Zubereitung" },
  { key: "out_for_delivery", icon: "truck", en: "Out for Delivery", de: "Unterwegs" },
  { key: "delivered", icon: "home", en: "Delivered", de: "Geliefert" },
];

const STATUS_INDEX: Record<OrderStatus, number> = {
  placed: 0,
  confirmed: 1,
  preparing: 2,
  out_for_delivery: 3,
  delivered: 4,
  cancelled: -1,
  failed_delivery: -1,
};

export function OrderTracker({ order, lang }: { order: Order; lang: Lang }) {
  const currentIdx = STATUS_INDEX[order.status] ?? 0;
  const isErrorState = order.status === "cancelled" || order.status === "failed_delivery";

  return (
    <View style={styles.container}>
      {isErrorState ? (
        <View style={styles.errorBanner}>
          <Feather name="alert-circle" size={20} color="#9E3A2B" />
          <View style={styles.errorCopy}>
            <Text style={styles.errorTitle}>
              {order.status === "cancelled"
                ? lang === "en"
                  ? "Order Cancelled"
                  : "Bestellung storniert"
                : lang === "en"
                  ? "Delivery Failed"
                  : "Zustellung fehlgeschlagen"}
            </Text>
            {order.failureReason ? (
              <Text style={styles.errorSub}>{order.failureReason}</Text>
            ) : null}
          </View>
        </View>
      ) : (
        <View style={styles.timeline}>
          {STEPS.map((step, idx) => {
            const done = idx <= currentIdx;
            const active = idx === currentIdx;
            const isLast = idx === STEPS.length - 1;
            return (
              <View key={step.key} style={styles.stepRow}>
                <View style={styles.leftCol}>
                  <View
                    style={[
                      styles.dot,
                      done && styles.dotDone,
                      active && styles.dotActive,
                    ]}
                  >
                    <Feather
                      name={step.icon}
                      size={14}
                      color={done ? "#FFFFFF" : "#3B2314"}
                    />
                  </View>
                  {!isLast && (
                    <View style={[styles.line, idx < currentIdx && styles.lineDone]} />
                  )}
                </View>
                <View style={styles.stepContent}>
                  <Text style={[styles.stepTitle, active && styles.stepTitleActive]}>
                    {lang === "en" ? step.en : step.de}
                  </Text>
                  {active && (
                    <Text style={styles.stepSub}>
                      {lang === "en" ? "Current stage" : "Aktueller Status"}
                    </Text>
                  )}
                </View>
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: 10 },
  timeline: { paddingVertical: 4 },
  stepRow: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  leftCol: { alignItems: "center", width: 32 },
  dot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#E8DEC8",
    alignItems: "center",
    justifyContent: "center",
  },
  dotDone: { backgroundColor: "#B88A3E" },
  dotActive: {
    backgroundColor: "#3B2314",
    borderWidth: 2,
    borderColor: "#B88A3E",
  },
  line: {
    width: 2,
    height: 22,
    backgroundColor: "#E8DEC8",
    marginVertical: 2,
  },
  lineDone: { backgroundColor: "#B88A3E" },
  stepContent: { flex: 1, paddingTop: 5, paddingBottom: 14 },
  stepTitle: { color: "#3B2314", opacity: 0.55, fontSize: 14, fontWeight: "700" },
  stepTitleActive: { opacity: 1, color: "#3B2314", fontSize: 15 },
  stepSub: { color: "#B88A3E", fontSize: 11, fontWeight: "700", marginTop: 2 },
  errorBanner: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FDECEC",
    borderRadius: 16,
    padding: 14,
  },
  errorCopy: { flex: 1, gap: 2 },
  errorTitle: { color: "#9E3A2B", fontSize: 14, fontWeight: "700" },
  errorSub: { color: "#9E3A2B", fontSize: 12 },
});
