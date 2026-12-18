import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { DeliveryStage, Lang, Order } from "@/features/store/types";
import { useAppStore } from "@/features/store/use-app-store";

const FAILURE_REASONS = [
  "Customer not answering",
  "Incorrect address",
  "Customer not available",
  "Customer refused order",
];
const money = (price: number) => `€ ${price.toFixed(2)}`;

export function DriverView({ lang }: { lang: Lang }) {
  const { session, orders, drivers, advanceDriverStage } = useAppStore();
  const [filter, setFilter] = useState<"not_done" | "done">("not_done");
  const [loadingOrderId, setLoadingOrderId] = useState<string | null>(null);

  // Delivery failure reason flying modal
  const [failOrder, setFailOrder] = useState<Order | null>(null);
  const [failReason, setFailReason] = useState(FAILURE_REASONS[0]!);
  const [customFailNote, setCustomFailNote] = useState("");
  const [isSubmittingFail, setIsSubmittingFail] = useState(false);

  const activeDriverId = session?.driverId ?? "drv-1";
  const driverProfile = drivers.find((d) => d.id === activeDriverId);
  const myOrders = orders.filter((o) => o.assignedDriverId === activeDriverId);
  const notDoneOrders = myOrders.filter(
    (o) => o.status === "preparing" || o.status === "out_for_delivery",
  );
  const doneOrders = myOrders.filter(
    (o) => o.status === "delivered" || o.status === "failed_delivery",
  );
  const deliveredOrders = myOrders.filter((o) => o.status === "delivered");
  const bucketTotal = deliveredOrders.reduce((sum, o) => sum + o.total, 0);

  const handleStageChange = (orderId: string, stage: DeliveryStage) => {
    if (loadingOrderId) return;
    setLoadingOrderId(orderId);
    setTimeout(() => {
      advanceDriverStage(orderId, stage);
      setLoadingOrderId(null);
    }, 1000);
  };

  const handleSubmitFailure = () => {
    if (!failOrder || isSubmittingFail) return;
    setIsSubmittingFail(true);
    const id = failOrder.id;
    const finalReason = customFailNote.trim() ? `${failReason} (${customFailNote.trim()})` : failReason;
    setTimeout(() => {
      advanceDriverStage(id, "failed", finalReason);
      setIsSubmittingFail(false);
      setFailOrder(null);
      setCustomFailNote("");
    }, 1000);
  };

  const stageLabel = (stage?: DeliveryStage) => {
    if (stage === "picked_up") return lang === "en" ? "Picked Up" : "Abgeholt";
    if (stage === "on_the_way") return lang === "en" ? "Out for Delivery" : "Unterwegs";
    if (stage === "delivered") return lang === "en" ? "Delivered" : "Geliefert";
    if (stage === "failed") return lang === "en" ? "Delivery Failed" : "Fehlgeschlagen";
    return lang === "en" ? "Assigned" : "Zugewiesen";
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
          {deliveredOrders.length} {lang === "en" ? "done" : "erledigt"}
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
              ? "Completed & Closed Orders"
              : "Abgeschlossene Bestellungen"}
        </Text>

        {visibleList.length === 0 ? (
          <Text style={styles.bodySmall}>
            {filter === "not_done"
              ? lang === "en"
                ? "No pending deliveries assigned to you."
                : "Keine offenen Lieferungen."
              : lang === "en"
                ? "No completed orders yet."
                : "Noch keine abgeschlossenen Bestellungen."}
          </Text>
        ) : (
          visibleList.map((order) => {
            const isLoading = loadingOrderId === order.id;
            const stage = order.deliveryStage ?? "assigned";
            const isDone = order.status === "delivered";
            const isFailed = order.status === "failed_delivery";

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

                <View style={styles.stageBadgeRow}>
                  <View style={[styles.stageBadge, isFailed && styles.failedBadge]}>
                    <Text style={[styles.stageBadgeText, isFailed && styles.failedBadgeText]}>
                      {stageLabel(stage)}
                    </Text>
                  </View>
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
                <Text style={styles.detailLine}>
                  <Text style={styles.detailLabel}>{lang === "en" ? "Payment: " : "Zahlung: "}</Text>
                  {order.paymentMethod.toUpperCase()}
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
                ) : isFailed ? (
                  <Text style={styles.failReasonText}>
                    {lang === "en" ? "Reason: " : "Grund: "}
                    {order.failureReason}
                  </Text>
                ) : (
                  <View style={styles.stageActions}>
                    {stage === "assigned" && (
                      <Pressable
                        onPress={() => handleStageChange(order.id, "picked_up")}
                        disabled={isLoading}
                        style={styles.primaryButton}
                      >
                        {isLoading ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <Text style={styles.primaryButtonText}>
                            {lang === "en" ? "Picked Up Order" : "Bestellung abgeholt"}
                          </Text>
                        )}
                      </Pressable>
                    )}
                    {stage === "picked_up" && (
                      <Pressable
                        onPress={() => handleStageChange(order.id, "on_the_way")}
                        disabled={isLoading}
                        style={styles.primaryButton}
                      >
                        {isLoading ? (
                          <ActivityIndicator size="small" color="#FFFFFF" />
                        ) : (
                          <Text style={styles.primaryButtonText}>
                            {lang === "en" ? "On the Way" : "Unterwegs"}
                          </Text>
                        )}
                      </Pressable>
                    )}
                    {stage === "on_the_way" && (
                      <View style={styles.dualRow}>
                        <Pressable
                          onPress={() => handleStageChange(order.id, "delivered")}
                          disabled={isLoading}
                          style={styles.deliverHalfBtn}
                        >
                          {isLoading ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <Text style={styles.primaryButtonText}>
                              {lang === "en" ? "Delivered" : "Geliefert"}
                            </Text>
                          )}
                        </Pressable>
                        <Pressable
                          onPress={() => {
                            setFailOrder(order);
                            setFailReason(FAILURE_REASONS[0]!);
                          }}
                          disabled={isLoading}
                          style={styles.failHalfBtn}
                        >
                          <Text style={styles.failHalfBtnText}>
                            {lang === "en" ? "Failed" : "Fehlgeschlagen"}
                          </Text>
                        </Pressable>
                      </View>
                    )}
                  </View>
                )}
              </View>
            );
          })
        )}
      </View>

      {/* Delivery Failure Reason Flying Modal */}
      <Modal
        visible={failOrder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSubmittingFail) setFailOrder(null);
        }}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalBackdrop}
        >
          <View style={styles.flyingModalCard}>
            <ScrollView
              keyboardShouldPersistTaps="handled"
              showsVerticalScrollIndicator={false}
              contentContainerStyle={styles.modalScrollContent}
            >
              <View style={styles.modalTopRow}>
                <Text style={styles.modalTitle}>
                  {lang === "en" ? "Delivery Failed Reason" : "Grund für Fehlschlag"}
                </Text>
                <Pressable
                  onPress={() => {
                    if (!isSubmittingFail) setFailOrder(null);
                  }}
                  style={styles.closeBtn}
                >
                  <Feather name="x" size={18} color="#3B2314" />
                </Pressable>
              </View>
              <View style={styles.reasonList}>
                {FAILURE_REASONS.map((r) => {
                  const active = failReason === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => setFailReason(r)}
                      style={[styles.reasonRow, active && styles.reasonRowActive]}
                    >
                      <Text style={[styles.reasonText, active && styles.reasonTextActive]}>{r}</Text>
                    </Pressable>
                  );
                })}
              </View>
              <TextInput
                placeholder={lang === "en" ? "Optional extra note..." : "Optionale Notiz..."}
                value={customFailNote}
                onChangeText={setCustomFailNote}
                style={styles.noteInput}
              />
              <Pressable
                onPress={handleSubmitFailure}
                disabled={isSubmittingFail}
                style={styles.failSubmitBtn}
              >
                {isSubmittingFail ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.primaryButtonText}>
                    {lang === "en" ? "Submit Failure" : "Absenden"}
                  </Text>
                )}
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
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
  stageBadgeRow: { flexDirection: "row" },
  stageBadge: {
    backgroundColor: "#3B2314",
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  failedBadge: { backgroundColor: "#FDECEC" },
  stageBadgeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  failedBadgeText: { color: "#9E3A2B" },
  detailLine: { color: "#3B2314", fontSize: 13, lineHeight: 19 },
  detailLabel: { fontWeight: "700" },
  stageActions: { marginTop: 4 },
  dualRow: { flexDirection: "row", gap: 8 },
  deliverHalfBtn: {
    flex: 1,
    backgroundColor: "#B88A3E",
    borderRadius: 18,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  failHalfBtn: {
    flex: 1,
    backgroundColor: "#FDECEC",
    borderRadius: 18,
    paddingVertical: 11,
    alignItems: "center",
    justifyContent: "center",
  },
  failHalfBtnText: { color: "#9E3A2B", fontWeight: "700", fontSize: 13 },
  primaryButton: {
    backgroundColor: "#B88A3E",
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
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
  failReasonText: { color: "#9E3A2B", fontSize: 12, fontWeight: "700" },
  modalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    backgroundColor: "rgba(59,35,20,0.55)",
  },
  flyingModalCard: {
    width: "100%",
    maxWidth: 420,
    maxHeight: "85%",
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 22,
    shadowColor: "#3B2314",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  modalScrollContent: { gap: 12 },
  modalTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: { color: "#3B2314", fontSize: 19, fontWeight: "700" },
  closeBtn: { padding: 6, borderRadius: 16, backgroundColor: "#F3ECE0" },
  reasonList: { gap: 8 },
  reasonRow: { backgroundColor: "#F3ECE0", borderRadius: 14, padding: 12 },
  reasonRowActive: { backgroundColor: "#3B2314" },
  reasonText: { color: "#3B2314", fontSize: 13, fontWeight: "700" },
  reasonTextActive: { color: "#FFFFFF" },
  noteInput: {
    backgroundColor: "#F3ECE0",
    borderRadius: 12,
    padding: 11,
    color: "#3B2314",
    fontSize: 13,
  },
  failSubmitBtn: {
    backgroundColor: "#9E3A2B",
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
