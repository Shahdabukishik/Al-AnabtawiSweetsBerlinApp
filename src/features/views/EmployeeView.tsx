import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import { ActivityIndicator, Modal, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { ActionButton } from "@/components/ui/ActionButton";
import { Lang, Order } from "@/features/store/types";
import { getBestDriverForDistrict, useAppStore } from "@/features/store/use-app-store";

const money = (price: number) => `€ ${price.toFixed(2)}`;

export function EmployeeView({ lang }: { lang: Lang }) {
  const {
    roleAccess,
    orders,
    drivers,
    processOrderWithDriver,
    unassignOrderDriver,
    markOrderDelivered,
  } = useAppStore();
  const [section, setSection] = useState<"not_processed" | "processed">("not_processed");
  const [searchQuery, setSearchQuery] = useState("");

  // Order detail modal & driver assignment modal
  const [detailOrder, setDetailOrder] = useState<Order | null>(null);
  const [assignOrder, setAssignOrder] = useState<Order | null>(null);
  const [chosenDriverId, setChosenDriverId] = useState<string>("");
  const [isAssigning, setIsAssigning] = useState(false);
  const [deliveringOrderId, setDeliveringOrderId] = useState<string | null>(null);

  if (!roleAccess.employee.enabled) {
    return (
      <View style={styles.sectionNarrow}>
        <View style={styles.restrictedCard}>
          <Feather name="lock" size={28} color="#B88A3E" />
          <Text style={styles.blockHeading}>
            {lang === "en" ? "Employee Access Restricted" : "Mitarbeiter-Zugriff gesperrt"}
          </Text>
          <Text style={styles.body}>
            {lang === "en"
              ? "Admin has disabled access for the Employee role."
              : "Der Admin hat den Zugriff für die Mitarbeiter-Rolle deaktiviert."}
          </Text>
        </View>
      </View>
    );
  }

  const q = searchQuery.trim().toLowerCase();
  const matchesSearch = (o: Order) =>
    !q || o.id.toLowerCase().includes(q) || o.customerName.toLowerCase().includes(q);

  // Oldest to newest so older orders are never buried
  const notProcessed = orders
    .filter((o) => (o.status === "placed" || o.status === "confirmed") && matchesSearch(o))
    .sort((a, b) => a.createdAtMs - b.createdAtMs);

  const processed = orders
    .filter(
      (o) =>
        (o.status === "preparing" ||
          o.status === "out_for_delivery" ||
          o.status === "delivered" ||
          o.status === "failed_delivery") &&
        matchesSearch(o),
    )
    .sort((a, b) => a.createdAtMs - b.createdAtMs);

  const getDriverActiveCount = (driverId: string) =>
    orders.filter(
      (o) =>
        o.assignedDriverId === driverId &&
        (o.status === "preparing" || o.status === "out_for_delivery"),
    ).length;

  const openAssignModal = (order: Order) => {
    const best = getBestDriverForDistrict(drivers, order.district);
    setDetailOrder(null);
    setAssignOrder(order);
    setChosenDriverId(order.assignedDriverId ?? best?.id ?? drivers[0]?.id ?? "");
    setIsAssigning(false);
  };

  const handleSubmitAssignment = () => {
    if (!assignOrder || !chosenDriverId || isAssigning) return;
    setIsAssigning(true);
    const targetOrderId = assignOrder.id;
    const targetDriverId = chosenDriverId;
    setTimeout(() => {
      processOrderWithDriver(targetOrderId, targetDriverId);
      setIsAssigning(false);
      setAssignOrder(null);
    }, 1000);
  };

  const handleMarkDelivered = (orderId: string) => {
    if (deliveringOrderId) return;
    setDeliveringOrderId(orderId);
    setTimeout(() => {
      markOrderDelivered(orderId);
      setDeliveringOrderId(null);
      setDetailOrder(null);
    }, 1000);
  };

  const visibleOrders = section === "not_processed" ? notProcessed : processed;
  const bestDriverForModal = assignOrder
    ? getBestDriverForDistrict(drivers, assignOrder.district)
    : undefined;

  const liveDetailOrder = detailOrder
    ? (orders.find((o) => o.id === detailOrder.id) ?? detailOrder)
    : null;
  const assignedDriverForDetail = liveDetailOrder?.assignedDriverId
    ? drivers.find((d) => d.id === liveDetailOrder.assignedDriverId)
    : undefined;

  return (
    <View style={styles.sectionNarrow}>
      <Text style={styles.eyebrow}>Al-Anabtawi · Operations</Text>
      <Text style={styles.heading}>
        {lang === "en" ? "Employee Workspace" : "Mitarbeiterbereich"}
      </Text>

      {/* Search by Order ID or Customer Name */}
      <View style={styles.searchBox}>
        <Feather name="search" size={16} color="#B88A3E" />
        <TextInput
          placeholder={
            lang === "en"
              ? "Search by order # or customer name..."
              : "Nach Bestellnr. oder Kundenname suchen..."
          }
          value={searchQuery}
          onChangeText={setSearchQuery}
          style={styles.searchInput}
        />
      </View>

      {/* Feature Selector Buttons */}
      <View style={styles.tabRow}>
        <Pressable
          onPress={() => setSection("not_processed")}
          style={[styles.tabButton, section === "not_processed" && styles.tabButtonActive]}
        >
          <Feather
            name="clock"
            size={16}
            color={section === "not_processed" ? "#FFFFFF" : "#3B2314"}
          />
          <Text
            style={[
              styles.tabButtonText,
              section === "not_processed" && styles.tabButtonTextActive,
            ]}
          >
            {lang === "en"
              ? `Not Processed (${notProcessed.length})`
              : `Offen (${notProcessed.length})`}
          </Text>
        </Pressable>

        <Pressable
          onPress={() => setSection("processed")}
          style={[styles.tabButton, section === "processed" && styles.tabButtonActive]}
        >
          <Feather
            name="check-circle"
            size={16}
            color={section === "processed" ? "#FFFFFF" : "#3B2314"}
          />
          <Text
            style={[styles.tabButtonText, section === "processed" && styles.tabButtonTextActive]}
          >
            {lang === "en"
              ? `Processed (${processed.length})`
              : `Bearbeitet (${processed.length})`}
          </Text>
        </Pressable>
      </View>

      <View style={styles.cardBlock}>
        <Text style={styles.blockHeading}>
          {section === "not_processed"
            ? lang === "en"
              ? "Not Processed (Oldest First)"
              : "Unbearbeitet (Älteste zuerst)"
            : lang === "en"
              ? "Processed (Oldest First)"
              : "Bearbeitet (Älteste zuerst)"}
        </Text>

        {visibleOrders.length === 0 ? (
          <Text style={styles.bodySmall}>
            {lang === "en" ? "No matching orders." : "Keine passenden Bestellungen."}
          </Text>
        ) : (
          visibleOrders.map((order) => (
            <Pressable
              key={order.id}
              onPress={() => setDetailOrder(order)}
              style={styles.clientNameCard}
            >
              <Text style={styles.clientNameText}>{order.customerName}</Text>
              <Feather name="chevron-right" size={18} color="#B88A3E" />
            </Pressable>
          ))
        )}
      </View>

      {/* Flying Order Details Modal */}
      <Modal
        visible={liveDetailOrder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setDetailOrder(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.flyingModalCard}>
            {liveDetailOrder && (
              <>
                <View style={styles.modalTopRow}>
                  <View>
                    <Text style={styles.modalTitle}>{liveDetailOrder.customerName}</Text>
                    <Text style={styles.bodySmall}>
                      #{liveDetailOrder.id} · {liveDetailOrder.createdAt}
                    </Text>
                  </View>
                  <Pressable onPress={() => setDetailOrder(null)} style={styles.closeBtn}>
                    <Feather name="x" size={18} color="#3B2314" />
                  </Pressable>
                </View>

                <View style={styles.statusRow}>
                  <View
                    style={[
                      styles.statusBadge,
                      liveDetailOrder.status === "delivered" && styles.deliveredBadge,
                    ]}
                  >
                    <Text
                      style={[
                        styles.statusBadgeText,
                        liveDetailOrder.status === "delivered" && styles.deliveredBadgeText,
                      ]}
                    >
                      {liveDetailOrder.status.replace(/_/g, " ").toUpperCase()}
                    </Text>
                  </View>
                  <Text style={styles.price}>{money(liveDetailOrder.total)}</Text>
                </View>

                <View style={styles.detailsBox}>
                  {liveDetailOrder.originalOrderId && (
                    <Text style={styles.reshipTag}>
                      {lang === "en"
                        ? `Reshipment for #${liveDetailOrder.originalOrderId} (${liveDetailOrder.reshipReason ?? "Issue"})`
                        : `Nachlieferung für #${liveDetailOrder.originalOrderId}`}
                    </Text>
                  )}
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailLabel}>
                      {lang === "en" ? "Phone: " : "Telefon: "}
                    </Text>
                    {liveDetailOrder.phone}
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailLabel}>{lang === "en" ? "Place: " : "Bezirk: "}</Text>
                    {liveDetailOrder.district}
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailLabel}>
                      {lang === "en" ? "Village / Address: " : "Ort / Adresse: "}
                    </Text>
                    {liveDetailOrder.villageDescription}
                  </Text>
                  <Text style={styles.detailLine}>
                    <Text style={styles.detailLabel}>
                      {lang === "en" ? "Payment: " : "Zahlung: "}
                    </Text>
                    {liveDetailOrder.paymentMethod === "cash"
                      ? lang === "en"
                        ? "Cash"
                        : "Barzahlung"
                      : lang === "en"
                        ? "Card"
                        : "Karte"}
                  </Text>

                  <Text style={styles.itemsHeader}>
                    {lang === "en" ? "Items (Individual Prices):" : "Artikel (Einzelpreise):"}
                  </Text>
                  {liveDetailOrder.items.map((item, idx) => (
                    <View key={`${item.productId}-${idx}`} style={styles.itemPriceRow}>
                      <Text style={styles.itemLine}>
                        {item.quantity}× {item.name} ({item.weight})
                      </Text>
                      <Text style={styles.itemPriceVal}>
                        {money(item.price * item.quantity)}
                      </Text>
                    </View>
                  ))}
                </View>

                {assignedDriverForDetail && (
                  <View style={styles.driverSummary}>
                    <Feather name="truck" size={15} color="#B88A3E" />
                    <Text style={styles.bodySmall}>
                      {assignedDriverForDetail.name} ({assignedDriverForDetail.phone})
                    </Text>
                  </View>
                )}

                {(liveDetailOrder.status === "placed" || liveDetailOrder.status === "confirmed") &&
                  roleAccess.employee.canAssignDrivers &&
                  roleAccess.employee.canProcessOrders && (
                    <ActionButton
                      onPress={() => openAssignModal(liveDetailOrder)}
                      delayMs={220}
                      spinnerColor="#FFFFFF"
                      style={styles.primaryButton}
                    >
                      <Feather name="truck" size={15} color="#FFFFFF" />
                      <Text style={styles.primaryButtonText}>
                        {lang === "en" ? "Assign to Driver" : "Fahrer zuweisen"}
                      </Text>
                    </ActionButton>
                  )}

                {(liveDetailOrder.status === "preparing" ||
                  liveDetailOrder.status === "out_for_delivery") &&
                  roleAccess.employee.canProcessOrders && (
                    <View style={styles.actionStack}>
                      {roleAccess.employee.canAssignDrivers && (
                        <View style={styles.dualRow}>
                          <ActionButton
                            onPress={() => openAssignModal(liveDetailOrder)}
                            delayMs={220}
                            spinnerColor="#3B2314"
                            style={styles.secondaryHalfBtn}
                          >
                            <Text style={styles.secondaryButtonText}>
                              {lang === "en" ? "Change Driver" : "Fahrer ändern"}
                            </Text>
                          </ActionButton>
                          <ActionButton
                            onPress={() => {
                              unassignOrderDriver(liveDetailOrder.id);
                              setDetailOrder(null);
                            }}
                            delayMs={350}
                            spinnerColor="#9E3A2B"
                            style={styles.dangerHalfBtn}
                          >
                            <Text style={styles.dangerHalfBtnText}>
                              {lang === "en" ? "Unassign" : "Aufheben"}
                            </Text>
                          </ActionButton>
                        </View>
                      )}
                      <Pressable
                        onPress={() => handleMarkDelivered(liveDetailOrder.id)}
                        disabled={deliveringOrderId === liveDetailOrder.id}
                        style={styles.secondaryButton}
                      >
                        {deliveringOrderId === liveDetailOrder.id ? (
                          <ActivityIndicator size="small" color="#3B2314" />
                        ) : (
                          <Text style={styles.secondaryButtonText}>
                            {lang === "en" ? "Mark as Delivered" : "Als geliefert markieren"}
                          </Text>
                        )}
                      </Pressable>
                    </View>
                  )}
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Flying Driver Assignment Modal */}
      <Modal
        visible={assignOrder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isAssigning) setAssignOrder(null);
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.flyingModalCard}>
            {isAssigning ? (
              <View style={styles.loadingScreen}>
                <ActivityIndicator size="large" color="#B88A3E" />
                <Text style={styles.loadingTitle}>
                  {lang === "en" ? "Order Processed" : "Bestellung bearbeitet"}
                </Text>
                <Text style={styles.bodySmall}>
                  {lang === "en"
                    ? "Assigning driver and updating order status..."
                    : "Fahrer wird zugewiesen..."}
                </Text>
              </View>
            ) : (
              assignOrder && (
                <>
                  <View style={styles.modalTopRow}>
                    <Text style={styles.modalTitle}>
                      {lang === "en" ? "Assign to Driver" : "Fahrer zuweisen"}
                    </Text>
                    <Pressable onPress={() => setAssignOrder(null)} style={styles.closeBtn}>
                      <Feather name="x" size={18} color="#3B2314" />
                    </Pressable>
                  </View>

                  <Text style={styles.bodySmall}>
                    #{assignOrder.id} · {assignOrder.district}
                  </Text>
                  <Text style={styles.bodySmall}>{assignOrder.villageDescription}</Text>

                  <View style={styles.driverOptions}>
                    {drivers.map((drv) => {
                      const isBest = drv.id === bestDriverForModal?.id;
                      const isSelected = drv.id === chosenDriverId;
                      const activeCount = getDriverActiveCount(drv.id);
                      return (
                        <Pressable
                          key={drv.id}
                          onPress={() => setChosenDriverId(drv.id)}
                          style={[styles.driverOptionCard, isSelected && styles.driverOptionActive]}
                        >
                          <View style={styles.driverOptionInfo}>
                            <Text
                              style={[
                                styles.driverOptionName,
                                isSelected && styles.driverOptionTextActive,
                              ]}
                            >
                              {drv.name} {isBest ? "★ Best" : ""}
                            </Text>
                            <Text
                              style={[
                                styles.driverOptionSub,
                                isSelected && styles.driverOptionTextActive,
                              ]}
                            >
                              {lang === "en" ? "Coverage: " : "Gebiet: "}
                              {drv.bestDistricts.join(" · ")}
                            </Text>
                            <Text
                              style={[
                                styles.driverOptionSub,
                                isSelected && styles.driverOptionTextActive,
                              ]}
                            >
                              {drv.vehicle} · {activeCount}{" "}
                              {lang === "en" ? "active orders" : "aktive Bestellungen"}
                            </Text>
                          </View>
                          <Feather
                            name={isSelected ? "check-circle" : "circle"}
                            size={18}
                            color={isSelected ? "#FFFFFF" : "#B88A3E"}
                          />
                        </Pressable>
                      );
                    })}
                  </View>

                  <Pressable onPress={handleSubmitAssignment} style={styles.primaryButton}>
                    <Text style={styles.primaryButtonText}>
                      {lang === "en" ? "Submit" : "Bestätigen"}
                    </Text>
                  </Pressable>
                </>
              )
            )}
          </View>
        </View>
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
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderWidth: 1,
    borderColor: "#E8DEC8",
  },
  searchInput: { flex: 1, color: "#3B2314", fontSize: 14 },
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
  cardBlock: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 18, gap: 10 },
  blockHeading: { color: "#3B2314", fontSize: 20, fontWeight: "700" },
  body: { color: "#3B2314", fontSize: 14, lineHeight: 20, textAlign: "center" },
  bodySmall: { color: "#3B2314", opacity: 0.72, fontSize: 12, lineHeight: 17 },
  clientNameCard: {
    backgroundColor: "#F3ECE0",
    borderRadius: 18,
    paddingVertical: 16,
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  clientNameText: { color: "#3B2314", fontSize: 16, fontWeight: "700" },
  price: { color: "#B88A3E", fontSize: 16, fontWeight: "700" },
  statusRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  statusBadge: {
    backgroundColor: "#B88A3E",
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  deliveredBadge: { backgroundColor: "#E3F2E7" },
  statusBadgeText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  deliveredBadgeText: { color: "#2E6F40" },
  detailsBox: { gap: 5, backgroundColor: "#F3ECE0", borderRadius: 16, padding: 12 },
  reshipTag: { color: "#9E3A2B", fontSize: 12, fontWeight: "700" },
  detailLine: { color: "#3B2314", fontSize: 13, lineHeight: 19 },
  detailLabel: { fontWeight: "700" },
  itemsHeader: {
    color: "#B88A3E",
    fontSize: 11,
    fontWeight: "700",
    textTransform: "uppercase",
    marginTop: 6,
  },
  itemPriceRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 8,
  },
  itemLine: { flex: 1, color: "#3B2314", fontSize: 12 },
  itemPriceVal: { color: "#3B2314", fontWeight: "700", fontSize: 12 },
  primaryButton: {
    backgroundColor: "#B88A3E",
    borderRadius: 20,
    paddingVertical: 12,
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 13 },
  driverSummary: { flexDirection: "row", alignItems: "center", gap: 6 },
  actionStack: { gap: 8 },
  dualRow: { flexDirection: "row", gap: 8 },
  secondaryHalfBtn: {
    flex: 1,
    backgroundColor: "#F3ECE0",
    borderRadius: 18,
    paddingVertical: 10,
    alignItems: "center",
  },
  dangerHalfBtn: {
    flex: 1,
    backgroundColor: "#FDECEC",
    borderRadius: 18,
    paddingVertical: 10,
    alignItems: "center",
  },
  dangerHalfBtnText: { color: "#9E3A2B", fontWeight: "700", fontSize: 13 },
  secondaryButton: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#B88A3E",
    borderRadius: 20,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  secondaryButtonText: { color: "#3B2314", fontWeight: "700", fontSize: 13 },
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
    backgroundColor: "#FFFFFF",
    borderRadius: 28,
    padding: 22,
    gap: 12,
    shadowColor: "#3B2314",
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  modalTopRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: { color: "#3B2314", fontSize: 20, fontWeight: "700" },
  closeBtn: { padding: 6, borderRadius: 16, backgroundColor: "#F3ECE0" },
  driverOptions: { gap: 8, marginVertical: 4 },
  driverOptionCard: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#F3ECE0",
    borderRadius: 16,
    padding: 12,
    borderWidth: 1,
    borderColor: "#E8DEC8",
  },
  driverOptionActive: {
    backgroundColor: "#3B2314",
    borderColor: "#3B2314",
  },
  driverOptionInfo: { flex: 1, gap: 2 },
  driverOptionName: { color: "#3B2314", fontSize: 14, fontWeight: "700" },
  driverOptionSub: { color: "#3B2314", opacity: 0.78, fontSize: 12 },
  driverOptionTextActive: { color: "#FFFFFF" },
  loadingScreen: {
    paddingVertical: 32,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingTitle: { color: "#3B2314", fontSize: 18, fontWeight: "700" },
});
