import { Feather } from "@expo/vector-icons";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { ActionButton } from "@/components/ui/ActionButton";
import { DEFAULT_WEIGHT_PRICES, WEIGHTS } from "@/features/store/seed-data";
import { AccountUser, Category, Lang, Product, UserRole } from "@/features/store/types";
import { useAppStore } from "@/features/store/use-app-store";
import { getApiErrorMessage } from "@/services/api/errors";
import { getProductImageSource } from "@/services/api/mappers";

type AdminSection = "hub" | "sales" | "roles" | "layout" | "catalog" | "feedback";
type SalesPeriod = "weekly" | "monthly" | "yearly";

const SIZE_SHORT_LABELS = ["½ oz", "1 oz", "0.5 kg", "1.0 kg", "1.5 kg"];
const CATEGORIES: Category[] = ["hot", "room", "cold", "baklava", "maamoul", "cakes", "custom"];
const DAY_MS = 86_400_000;
const money = (price: number) => `€ ${price.toFixed(2)}`;

export function AdminView({ lang }: { lang: Lang }) {
  const {
    accounts,
    roleAccess,
    updateEmployeeAccess,
    updateAccountantAccess,
    updateAccountRole,
    updateAccountInfo,
    cardLayout,
    setCardLayout,
    products,
    updateProduct,
    updateProductSizePrice,
    addProduct,
    deleteProduct,
    moveProductInCategory,
    orders,
  } = useAppStore();

  const [section, setSection] = useState<AdminSection>("hub");
  const [editingProductId, setEditingProductId] = useState<string | null>(null);

  // Sales popup & period
  const [salesPopupOpen, setSalesPopupOpen] = useState(false);
  const [salesPeriod, setSalesPeriod] = useState<SalesPeriod>("weekly");

  // Add New Product modal
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newNameEn, setNewNameEn] = useState("");
  const [newNameDe, setNewNameDe] = useState("");
  const [newDescEn, setNewDescEn] = useState("");
  const [newCategory, setNewCategory] = useState<Category>("baklava");
  const [newImage, setNewImage] = useState("");
  const [newVegan, setNewVegan] = useState(true);
  const [newPrice, setNewPrice] = useState("4.5");

  // Flying Role / Edit modals for signed-up accounts
  const [roleModalAccount, setRoleModalAccount] = useState<AccountUser | null>(null);
  const [selectedRole, setSelectedRole] = useState<UserRole>("client");
  const [isSavingRole, setIsSavingRole] = useState(false);

  const [editModalAccount, setEditModalAccount] = useState<AccountUser | null>(null);
  const [editName, setEditName] = useState("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [isSavingInfo, setIsSavingInfo] = useState(false);
  const [now] = useState(() => Date.now());

  const validOrders = orders.filter((o) => o.status !== "cancelled");
  const totalSales = validOrders.reduce((sum, o) => sum + o.total, 0);
  const todaySales = validOrders
    .filter((o) => now - o.createdAtMs <= DAY_MS)
    .reduce((sum, o) => sum + o.total, 0);
  const weekSales = validOrders
    .filter((o) => now - o.createdAtMs <= 7 * DAY_MS)
    .reduce((sum, o) => sum + o.total, 0);
  const monthSales = validOrders
    .filter((o) => now - o.createdAtMs <= 30 * DAY_MS)
    .reduce((sum, o) => sum + o.total, 0);
  const yearSales = validOrders
    .filter((o) => now - o.createdAtMs <= 365 * DAY_MS)
    .reduce((sum, o) => sum + o.total, 0);

  // Best-selling & least-selling products
  const productSalesMap = products.map((p) => {
    let units = 0;
    let revenue = 0;
    validOrders.forEach((o) => {
      o.items.forEach((item) => {
        if (item.productId === p.id) {
          units += item.quantity;
          revenue += item.price * item.quantity;
        }
      });
    });
    return { product: p, units, revenue };
  });
  const sortedBySales = [...productSalesMap].sort((a, b) => b.units - a.units);
  const bestSelling = sortedBySales.slice(0, 3);
  const leastSelling = [...sortedBySales].reverse().slice(0, 3);

  const activeOrders = orders.filter(
    (o) => o.status !== "delivered" && o.status !== "cancelled",
  ).length;
  const ratedOrders = orders.filter((o) => typeof o.rating === "number");
  const avgRating =
    ratedOrders.length > 0
      ? ratedOrders.reduce((sum, o) => sum + (o.rating ?? 0), 0) / ratedOrders.length
      : 0;

  const ratingCounts = [5, 4, 3, 2, 1].map((star) => ({
    star,
    count: ratedOrders.filter((o) => o.rating === star).length,
  }));
  const maxRatingCount = Math.max(1, ...ratingCounts.map((r) => r.count));

  const lowRatings = ratedOrders.filter((o) => (o.rating ?? 0) <= 2);
  const midRatings = ratedOrders.filter((o) => (o.rating ?? 0) >= 3 && (o.rating ?? 0) <= 4);
  const topRatings = ratedOrders.filter((o) => o.rating === 5);

  const featureButtons: {
    key: "sales" | "roles" | "layout" | "catalog" | "feedback";
    icon: keyof typeof Feather.glyphMap;
    title: string;
    subtitle: string;
  }[] = [
    {
      key: "sales",
      icon: "trending-up",
      title: lang === "en" ? "Sales" : "Umsätze",
      subtitle:
        lang === "en"
          ? `Today ${money(todaySales)} · Week ${money(weekSales)} · Month ${money(monthSales)}`
          : `Heute ${money(todaySales)} · Woche ${money(weekSales)}`,
    },
    {
      key: "roles",
      icon: "users",
      title: lang === "en" ? "Role Access" : "Rollenzugriff",
      subtitle:
        lang === "en"
          ? `${accounts.length} accounts · Employee & Accountant permissions`
          : `${accounts.length} Konten · Rechte steuern`,
    },
    {
      key: "layout",
      icon: "layout",
      title: lang === "en" ? "Client Item Layout" : "Karten-Layout",
      subtitle:
        lang === "en"
          ? `Current: ${cardLayout === "grid" ? "Grid" : "Horizontal (4px gap)"}`
          : `Aktuell: ${cardLayout === "grid" ? "Raster" : "Horizontal (4px)"}`,
    },
    {
      key: "catalog",
      icon: "tag",
      title: lang === "en" ? "Menu, Items & Pricing" : "Sortiment & Preise",
      subtitle:
        lang === "en"
          ? `${products.length} items · Add, edit, reorder, categories & vegan`
          : `${products.length} Artikel · Hinzufügen & bearbeiten`,
    },
    {
      key: "feedback",
      icon: "bar-chart-2",
      title: lang === "en" ? "Feedback & Analysis" : "Feedback & Analyse",
      subtitle:
        lang === "en"
          ? `${ratedOrders.length} reviews · Avg ${avgRating.toFixed(1)} ★`
          : `${ratedOrders.length} Bewertungen · Ø ${avgRating.toFixed(1)} ★`,
    },
  ];

  const renderToggle = (label: string, active: boolean, onPress: () => void) => (
    <Pressable onPress={onPress} style={[styles.togglePill, active && styles.togglePillActive]}>
      <Text style={[styles.toggleText, active && styles.toggleTextActive]}>{label}</Text>
    </Pressable>
  );

  const renderBackButton = (title: string) => (
    <View style={styles.subHeader}>
      <Pressable
        onPress={() => {
          setSection("hub");
          setEditingProductId(null);
        }}
        style={styles.backButton}
      >
        <Feather name="arrow-left" size={16} color="#3B2314" />
        <Text style={styles.backButtonText}>
          {lang === "en" ? "All Admin Features" : "Alle Admin-Funktionen"}
        </Text>
      </Pressable>
      <Text style={styles.subTitle}>{title}</Text>
    </View>
  );

  const renderFeedbackGroup = (title: string, items: typeof ratedOrders, badgeColor: string) => (
    <View style={styles.feedbackGroup}>
      <View style={styles.feedbackGroupHeader}>
        <Text style={styles.groupTitle}>{title}</Text>
        <View style={[styles.groupCountBadge, { backgroundColor: badgeColor }]}>
          <Text style={styles.groupCountText}>{items.length}</Text>
        </View>
      </View>
      {items.length === 0 ? (
        <Text style={styles.bodySmall}>
          {lang === "en" ? "No feedback in this rating range yet." : "Noch kein Feedback."}
        </Text>
      ) : (
        items.map((o) => (
          <View key={o.id} style={styles.feedbackItem}>
            <View style={styles.feedbackItemTop}>
              <Text style={styles.itemName}>
                {o.customerName} · {o.id}
              </Text>
              <Text style={styles.starText}>{"★".repeat(o.rating ?? 0)}</Text>
            </View>
            <Text style={styles.body}>
              {o.feedbackText || (lang === "en" ? "No written comment." : "Kein Kommentar.")}
            </Text>
          </View>
        ))
      )}
    </View>
  );

  const editingProduct = products.find((p) => p.id === editingProductId) ?? null;

  const handleCreateProduct = () => {
    if (!newNameEn.trim()) return;
    const basePrice = Number(newPrice) > 0 ? Number(newPrice) : DEFAULT_WEIGHT_PRICES[0];
    const created: Product = {
      id: `prod-${Date.now()}`,
      name: newNameEn.trim(),
      de: newNameDe.trim() || newNameEn.trim(),
      description: newDescEn.trim() || "Authentic handcrafted sweet.",
      descriptionDe: newDescEn.trim() || "Handgemachte Spezialität.",
      category: newCategory,
      pricesBySize: [basePrice, basePrice * 1.8, basePrice * 4, basePrice * 7.5, basePrice * 11],
      image: newImage.trim() || "baklava.jpg",
      vegan: newVegan,
      available: true,
      showOnHome: true,
      showOnMenu: true,
    };
    addProduct(created);
    setAddModalOpen(false);
    setNewNameEn("");
    setNewNameDe("");
    setNewDescEn("");
  };

  return (
    <View style={styles.sectionNarrow}>
      <Text style={styles.eyebrow}>Al-Anabtawi · Berlin</Text>
      <Text style={styles.heading}>{lang === "en" ? "Admin Panel" : "Adminbereich"}</Text>

      <View style={styles.metricRow}>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>{lang === "en" ? "Orders" : "Bestellungen"}</Text>
          <Text style={styles.metricValue}>{orders.length}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>{lang === "en" ? "Total sales" : "Umsatz"}</Text>
          <Text style={styles.metricValue}>{money(totalSales)}</Text>
        </View>
        <View style={styles.metric}>
          <Text style={styles.metricLabel}>{lang === "en" ? "Active" : "Aktiv"}</Text>
          <Text style={styles.metricValue}>{activeOrders}</Text>
        </View>
      </View>

      {section === "hub" && (
        <View style={styles.hubGrid}>
          {featureButtons.map((feat) => (
            <Pressable
              key={feat.key}
              onPress={() => {
                if (feat.key === "sales") {
                  setSalesPopupOpen(true);
                } else {
                  setSection(feat.key);
                }
              }}
              style={styles.featureButtonCard}
            >
              <View style={styles.featureIconWrap}>
                <Feather name={feat.icon} size={20} color="#FFFFFF" />
              </View>
              <View style={styles.featureCopy}>
                <Text style={styles.featureTitle}>{feat.title}</Text>
                <Text style={styles.bodySmall}>{feat.subtitle}</Text>
              </View>
              <Feather name="chevron-right" size={20} color="#B88A3E" />
            </Pressable>
          ))}
        </View>
      )}

      {section === "sales" && (
        <View style={styles.cardBlock}>
          {renderBackButton(
            lang === "en"
              ? `Sales Report (${salesPeriod.toUpperCase()})`
              : `Umsatzbericht (${salesPeriod.toUpperCase()})`,
          )}

          <View style={styles.wrap}>
            {(["weekly", "monthly", "yearly"] as SalesPeriod[]).map((p) =>
              renderToggle(p.toUpperCase(), salesPeriod === p, () => setSalesPeriod(p)),
            )}
          </View>

          <View style={styles.salesGrid}>
            <View style={styles.salesStatCard}>
              <Text style={styles.salesStatLabel}>{lang === "en" ? "Today" : "Heute"}</Text>
              <Text style={styles.salesStatVal}>{money(todaySales)}</Text>
            </View>
            <View style={styles.salesStatCard}>
              <Text style={styles.salesStatLabel}>{lang === "en" ? "This Week" : "Woche"}</Text>
              <Text style={styles.salesStatVal}>{money(weekSales)}</Text>
            </View>
            <View style={styles.salesStatCard}>
              <Text style={styles.salesStatLabel}>{lang === "en" ? "This Month" : "Monat"}</Text>
              <Text style={styles.salesStatVal}>{money(monthSales)}</Text>
            </View>
            <View style={styles.salesStatCard}>
              <Text style={styles.salesStatLabel}>
                {salesPeriod === "weekly"
                  ? "Selected: Weekly"
                  : salesPeriod === "monthly"
                    ? "Selected: Monthly"
                    : "Selected: Yearly"}
              </Text>
              <Text style={styles.salesStatVal}>
                {money(
                  salesPeriod === "weekly"
                    ? weekSales
                    : salesPeriod === "monthly"
                      ? monthSales
                      : yearSales,
                )}
              </Text>
            </View>
          </View>

          <Text style={styles.fieldLabel}>
            {lang === "en" ? "Best-Selling Products" : "Meistverkaufte Produkte"}
          </Text>
          {bestSelling.map(({ product, units, revenue }) => (
            <View key={product.id} style={styles.salesRankRow}>
              <Text style={styles.itemName}>{lang === "en" ? product.name : product.de}</Text>
              <Text style={styles.price}>
                {units} sold · {money(revenue)}
              </Text>
            </View>
          ))}

          <Text style={styles.fieldLabel}>
            {lang === "en" ? "Least-Selling Products" : "Am wenigsten verkaufte Produkte"}
          </Text>
          {leastSelling.map(({ product, units, revenue }) => (
            <View key={product.id} style={styles.salesRankRow}>
              <Text style={styles.itemName}>{lang === "en" ? product.name : product.de}</Text>
              <Text style={styles.bodySmall}>
                {units} sold · {money(revenue)}
              </Text>
            </View>
          ))}
        </View>
      )}

      {section === "roles" && (
        <View style={styles.cardBlock}>
          {renderBackButton(lang === "en" ? "Role Access Control" : "Rollenzugriff")}

          <Text style={styles.fieldLabel}>
            {lang === "en" ? `Signed-Up Accounts (${accounts.length})` : `Konten (${accounts.length})`}
          </Text>
          {accounts.map((acc) => (
            <View key={acc.id} style={styles.accountCard}>
              <View style={styles.accountTop}>
                <View style={styles.accountInfo}>
                  <Text style={styles.itemName}>{acc.name}</Text>
                  <Text style={styles.bodySmall}>{acc.email}</Text>
                  <Text style={styles.bodySmall}>{acc.phone}</Text>
                </View>
                <View style={styles.roleBadge}>
                  <Text style={styles.roleBadgeText}>{acc.role.toUpperCase()}</Text>
                </View>
              </View>
              <View style={styles.accountActions}>
                <Pressable
                  onPress={() => {
                    setRoleModalAccount(acc);
                    setSelectedRole(acc.role);
                    setIsSavingRole(false);
                  }}
                  style={styles.accountActionPrimary}
                >
                  <Feather name="shield" size={14} color="#FFFFFF" />
                  <Text style={styles.accountActionPrimaryText}>
                    {lang === "en" ? "Role" : "Rolle"}
                  </Text>
                </Pressable>
                <Pressable
                  onPress={() => {
                    setEditModalAccount(acc);
                    setEditName(acc.name);
                    setEditEmail(acc.email);
                    setEditPhone(acc.phone);
                    setIsSavingInfo(false);
                  }}
                  style={styles.accountActionSecondary}
                >
                  <Feather name="edit-2" size={14} color="#3B2314" />
                  <Text style={styles.accountActionSecondaryText}>
                    {lang === "en" ? "Edit" : "Bearbeiten"}
                  </Text>
                </Pressable>
              </View>
            </View>
          ))}

          <View style={styles.roleBox}>
            <Text style={styles.itemName}>{lang === "en" ? "Employee Role" : "Mitarbeiter"}</Text>
            <View style={styles.wrap}>
              {renderToggle(
                roleAccess.employee.enabled ? "Access: Enabled" : "Access: Disabled",
                roleAccess.employee.enabled,
                () => updateEmployeeAccess({ enabled: !roleAccess.employee.enabled }),
              )}
              {renderToggle("Process Orders", roleAccess.employee.canProcessOrders, () =>
                updateEmployeeAccess({ canProcessOrders: !roleAccess.employee.canProcessOrders }),
              )}
              {renderToggle("Assign Drivers", roleAccess.employee.canAssignDrivers, () =>
                updateEmployeeAccess({ canAssignDrivers: !roleAccess.employee.canAssignDrivers }),
              )}
            </View>
          </View>

          <View style={styles.roleBox}>
            <Text style={styles.itemName}>{lang === "en" ? "Accountant Role" : "Buchhaltung"}</Text>
            <View style={styles.wrap}>
              {renderToggle(
                roleAccess.accountant.enabled ? "Access: Enabled" : "Access: Disabled",
                roleAccess.accountant.enabled,
                () => updateAccountantAccess({ enabled: !roleAccess.accountant.enabled }),
              )}
              {renderToggle("View Revenue", roleAccess.accountant.canViewRevenue, () =>
                updateAccountantAccess({ canViewRevenue: !roleAccess.accountant.canViewRevenue }),
              )}
              {renderToggle("Order Ledger", roleAccess.accountant.canViewOrderLedger, () =>
                updateAccountantAccess({
                  canViewOrderLedger: !roleAccess.accountant.canViewOrderLedger,
                }),
              )}
            </View>
          </View>
        </View>
      )}

      {section === "layout" && (
        <View style={styles.cardBlock}>
          {renderBackButton(lang === "en" ? "Client Item Layout" : "Karten-Layout")}
          <Text style={styles.bodySmall}>
            {lang === "en"
              ? "Choose how items appear to clients on Home and Menu."
              : "Wähle die Darstellung für Start und Menü."}
          </Text>
          <View style={styles.layoutChoices}>
            <Pressable
              onPress={() => setCardLayout("grid")}
              style={[styles.layoutChoiceCard, cardLayout === "grid" && styles.layoutChoiceActive]}
            >
              <Feather
                name="grid"
                size={22}
                color={cardLayout === "grid" ? "#FFFFFF" : "#3B2314"}
              />
              <Text
                style={[
                  styles.layoutChoiceTitle,
                  cardLayout === "grid" && styles.layoutChoiceTitleActive,
                ]}
              >
                {lang === "en" ? "2-Column Grid" : "Raster (2 Spalten)"}
              </Text>
            </Pressable>
            <Pressable
              onPress={() => setCardLayout("horizontal")}
              style={[
                styles.layoutChoiceCard,
                cardLayout === "horizontal" && styles.layoutChoiceActive,
              ]}
            >
              <Feather
                name="columns"
                size={22}
                color={cardLayout === "horizontal" ? "#FFFFFF" : "#3B2314"}
              />
              <Text
                style={[
                  styles.layoutChoiceTitle,
                  cardLayout === "horizontal" && styles.layoutChoiceTitleActive,
                ]}
              >
                {lang === "en" ? "Horizontal (4px gap)" : "Horizontal (4px)"}
              </Text>
            </Pressable>
          </View>
        </View>
      )}

      {section === "catalog" && (
        <View style={styles.cardBlock}>
          {renderBackButton(
            editingProduct
              ? lang === "en"
                ? editingProduct.name
                : editingProduct.de
              : lang === "en"
                ? "Menu, Items & Pricing"
                : "Sortiment & Preise",
          )}

          {!editingProduct && (
            <ActionButton
              onPress={() => setAddModalOpen(true)}
              delayMs={220}
              spinnerColor="#FFFFFF"
              style={styles.addNewBtn}
            >
              <Feather name="plus-circle" size={16} color="#FFFFFF" />
              <Text style={styles.addNewBtnText}>
                {lang === "en" ? "Add New Product" : "Neues Produkt hinzufügen"}
              </Text>
            </ActionButton>
          )}

          {editingProduct ? (
            <View style={styles.productControlCard}>
              <Pressable onPress={() => setEditingProductId(null)} style={styles.backToListButton}>
                <Feather name="chevron-left" size={16} color="#B88A3E" />
                <Text style={styles.backToListText}>
                  {lang === "en" ? "Back to item list" : "Zurück zur Liste"}
                </Text>
              </Pressable>

              <View style={styles.wrap}>
                {renderToggle(
                  editingProduct.available ? "Available" : "Unavailable",
                  editingProduct.available,
                  () => updateProduct(editingProduct.id, { available: !editingProduct.available }),
                )}
                {renderToggle("Show on Home", editingProduct.showOnHome, () =>
                  updateProduct(editingProduct.id, { showOnHome: !editingProduct.showOnHome }),
                )}
                {renderToggle("Show on Menu", editingProduct.showOnMenu, () =>
                  updateProduct(editingProduct.id, { showOnMenu: !editingProduct.showOnMenu }),
                )}
                {renderToggle(editingProduct.vegan ? "Vegan: Yes" : "Vegan: No", editingProduct.vegan, () =>
                  updateProduct(editingProduct.id, { vegan: !editingProduct.vegan }),
                )}
              </View>

              <Text style={styles.fieldLabel}>Name (EN)</Text>
              <TextInput
                value={editingProduct.name}
                onChangeText={(name) => updateProduct(editingProduct.id, { name })}
                style={styles.descInput}
              />

              <Text style={styles.fieldLabel}>Name (DE)</Text>
              <TextInput
                value={editingProduct.de}
                onChangeText={(de) => updateProduct(editingProduct.id, { de })}
                style={styles.descInput}
              />

              <Text style={styles.fieldLabel}>Category</Text>
              <View style={styles.wrap}>
                {CATEGORIES.map((cat) =>
                  renderToggle(cat.toUpperCase(), editingProduct.category === cat, () =>
                    updateProduct(editingProduct.id, { category: cat }),
                  ),
                )}
              </View>

              <Text style={styles.fieldLabel}>Image URL (Supabase)</Text>
              <TextInput
                value={editingProduct.image}
                onChangeText={(image) => updateProduct(editingProduct.id, { image })}
                placeholder="https://..."
                style={styles.descInput}
              />

              <Text style={styles.fieldLabel}>
                {lang === "en" ? "Description (EN)" : "Beschreibung (DE)"}
              </Text>
              <TextInput
                value={lang === "en" ? editingProduct.description : editingProduct.descriptionDe}
                onChangeText={(text) =>
                  updateProduct(
                    editingProduct.id,
                    lang === "en" ? { description: text } : { descriptionDe: text },
                  )
                }
                multiline
                style={styles.descInput}
              />

              <Text style={styles.fieldLabel}>
                {lang === "en" ? "Prices by Size (€)" : "Preise nach Größe (€)"}
              </Text>
              <View style={styles.sizeGrid}>
                {WEIGHTS.map((w, idx) => (
                  <View key={w} style={styles.sizePriceBox}>
                    <Text style={styles.sizeLabel}>{SIZE_SHORT_LABELS[idx] ?? w}</Text>
                    <TextInput
                      defaultValue={String(editingProduct.pricesBySize[idx] ?? 0)}
                      keyboardType="decimal-pad"
                      onEndEditing={(e) =>
                        updateProductSizePrice(
                          editingProduct.id,
                          idx,
                          Number(e.nativeEvent.text),
                        )
                      }
                      style={styles.priceInput}
                    />
                  </View>
                ))}
              </View>

              <ActionButton
                onPress={() => {
                  deleteProduct(editingProduct.id);
                  setEditingProductId(null);
                }}
                delayMs={350}
                spinnerColor="#FFFFFF"
                style={styles.deleteBtn}
              >
                <Feather name="trash-2" size={14} color="#FFFFFF" />
                <Text style={styles.deleteBtnText}>
                  {lang === "en" ? "Delete Product" : "Produkt löschen"}
                </Text>
              </ActionButton>
            </View>
          ) : (
            products.map((p) => (
              <View key={p.id} style={styles.productRowButton}>
                {getProductImageSource(p.image) ? (
                  <Image source={getProductImageSource(p.image)!} style={styles.adminImage} />
                ) : (
                  <View
                    style={[
                      styles.adminImage,
                      { backgroundColor: "#F3ECE0", alignItems: "center", justifyContent: "center" },
                    ]}
                  >
                    <Feather name="image" size={18} color="#B88A3E" />
                  </View>
                )}
                <View style={styles.adminMeta}>
                  <Text style={styles.itemName}>{lang === "en" ? p.name : p.de}</Text>
                  <Text style={styles.bodySmall}>
                    {(p.categoryNameEn || p.category).toUpperCase()} ·{" "}
                    {p.vegan ? "Vegan" : "Classic"} · {money(p.pricesBySize[0] ?? 0)}
                  </Text>
                </View>
                <View style={styles.reorderCols}>
                  <Pressable
                    onPress={() => moveProductInCategory(p.id, "up")}
                    style={styles.arrowBtn}
                  >
                    <Feather name="arrow-up" size={13} color="#3B2314" />
                  </Pressable>
                  <Pressable
                    onPress={() => moveProductInCategory(p.id, "down")}
                    style={styles.arrowBtn}
                  >
                    <Feather name="arrow-down" size={13} color="#3B2314" />
                  </Pressable>
                </View>
                <Pressable onPress={() => setEditingProductId(p.id)} style={styles.editPill}>
                  <Text style={styles.editPillText}>{lang === "en" ? "Edit" : "Edit"}</Text>
                </Pressable>
              </View>
            ))
          )}
        </View>
      )}

      {section === "feedback" && (
        <View style={styles.cardBlock}>
          {renderBackButton(lang === "en" ? "Feedback & Analysis" : "Feedback & Analyse")}
          <View style={styles.analysisCard}>
            <View style={styles.analysisSummary}>
              <Text style={styles.avgScore}>{avgRating.toFixed(1)}</Text>
              <View>
                <Text style={styles.starText}>
                  <Feather name="star" size={14} color="#B88A3E" /> {ratedOrders.length}{" "}
                  {lang === "en" ? "total reviews" : "Bewertungen"}
                </Text>
                <Text style={styles.bodySmall}>
                  {lang === "en" ? "Distribution across 1–5 rating" : "Verteilung 1–5 Sterne"}
                </Text>
              </View>
            </View>
            {ratingCounts.map(({ star, count }) => {
              const widthPct = `${Math.round((count / maxRatingCount) * 100)}%` as const;
              return (
                <View key={star} style={styles.barRow}>
                  <Text style={styles.barLabel}>{star} ★</Text>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { width: widthPct }]} />
                  </View>
                  <Text style={styles.barCount}>{count}</Text>
                </View>
              );
            })}
          </View>

          {renderFeedbackGroup(
            lang === "en" ? "Ratings 1 & 2 (Needs Attention)" : "Bewertung 1 & 2",
            lowRatings,
            "#9E3A2B",
          )}
          {renderFeedbackGroup(
            lang === "en" ? "Ratings 3 & 4 (Good)" : "Bewertung 3 & 4",
            midRatings,
            "#B88A3E",
          )}
          {renderFeedbackGroup(
            lang === "en" ? "Rating 5 (Excellent)" : "Bewertung 5 (Exzellent)",
            topRatings,
            "#2E6F40",
          )}
        </View>
      )}

      {/* Sales Period Popup */}
      <Modal
        visible={salesPopupOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setSalesPopupOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.flyingModalCard}>
            <View style={styles.modalTopRow}>
              <Text style={styles.modalTitle}>
                {lang === "en" ? "Select Sales Period" : "Zeitraum wählen"}
              </Text>
              <Pressable onPress={() => setSalesPopupOpen(false)} style={styles.closeBtn}>
                <Feather name="x" size={18} color="#3B2314" />
              </Pressable>
            </View>
            {(
              [
                { key: "weekly", label: lang === "en" ? "Weekly" : "Wöchentlich", val: weekSales },
                { key: "monthly", label: lang === "en" ? "Monthly" : "Monatlich", val: monthSales },
                { key: "yearly", label: lang === "en" ? "Yearly" : "Jährlich", val: yearSales },
              ] as const
            ).map((opt) => (
              <Pressable
                key={opt.key}
                onPress={() => {
                  setSalesPeriod(opt.key);
                  setSalesPopupOpen(false);
                  setSection("sales");
                }}
                style={styles.roleOptionRow}
              >
                <Text style={styles.roleOptionText}>{opt.label}</Text>
                <Text style={styles.price}>{money(opt.val)}</Text>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

      {/* Add New Product Modal */}
      <Modal
        visible={addModalOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setAddModalOpen(false)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.flyingModalCard}>
            <View style={styles.modalTopRow}>
              <Text style={styles.modalTitle}>
                {lang === "en" ? "Add New Product" : "Neues Produkt"}
              </Text>
              <Pressable onPress={() => setAddModalOpen(false)} style={styles.closeBtn}>
                <Feather name="x" size={18} color="#3B2314" />
              </Pressable>
            </View>
            <TextInput
              placeholder="Product Name (EN)"
              value={newNameEn}
              onChangeText={setNewNameEn}
              style={styles.modalInput}
            />
            <TextInput
              placeholder="Produktname (DE)"
              value={newNameDe}
              onChangeText={setNewNameDe}
              style={styles.modalInput}
            />
            <TextInput
              placeholder="Description"
              value={newDescEn}
              onChangeText={setNewDescEn}
              style={styles.modalInput}
            />
            <TextInput
              placeholder="Starting Price (€)"
              value={newPrice}
              onChangeText={setNewPrice}
              keyboardType="decimal-pad"
              style={styles.modalInput}
            />
            <TextInput
              placeholder="Image URL (https://...)"
              value={newImage}
              onChangeText={setNewImage}
              autoCapitalize="none"
              style={styles.modalInput}
            />
            <View style={styles.wrap}>
              {CATEGORIES.map((cat) =>
                renderToggle(cat, newCategory === cat, () => setNewCategory(cat)),
              )}
            </View>
            <View style={styles.wrap}>
              {renderToggle(newVegan ? "Vegan: Yes" : "Vegan: No", newVegan, () =>
                setNewVegan((v) => !v),
              )}
            </View>
            <ActionButton
              onPress={handleCreateProduct}
              delayMs={350}
              spinnerColor="#FFFFFF"
              style={styles.modalSubmitButton}
            >
              <Text style={styles.modalSubmitButtonText}>
                {lang === "en" ? "Create Product" : "Erstellen"}
              </Text>
            </ActionButton>
          </View>
        </View>
      </Modal>

      {/* Flying Role Change Modal */}
      <Modal
        visible={roleModalAccount !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSavingRole) setRoleModalAccount(null);
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.flyingModalCard}>
            {roleModalAccount && (
              <>
                <View style={styles.modalTopRow}>
                  <Text style={styles.modalTitle}>
                    {lang === "en" ? "Change User Role" : "Rolle ändern"}
                  </Text>
                  <Pressable
                    onPress={() => {
                      if (!isSavingRole) setRoleModalAccount(null);
                    }}
                    style={styles.closeBtn}
                  >
                    <Feather name="x" size={18} color="#3B2314" />
                  </Pressable>
                </View>
                <Text style={styles.bodySmall}>
                  {roleModalAccount.name} · {roleModalAccount.email}
                </Text>

                <View style={styles.roleSelectList}>
                  {(["client", "admin", "employee", "accountant", "driver"] as UserRole[]).map(
                    (roleItem) => {
                      const active = selectedRole === roleItem;
                      return (
                        <Pressable
                          key={roleItem}
                          onPress={() => setSelectedRole(roleItem)}
                          style={[styles.roleOptionRow, active && styles.roleOptionRowActive]}
                        >
                          <Text
                            style={[
                              styles.roleOptionText,
                              active && styles.roleOptionTextActive,
                            ]}
                          >
                            {roleItem}
                          </Text>
                          <Feather
                            name={active ? "check-circle" : "circle"}
                            size={18}
                            color={active ? "#FFFFFF" : "#B88A3E"}
                          />
                        </Pressable>
                      );
                    },
                  )}
                </View>

                <Pressable
                  disabled={isSavingRole}
                  onPress={() => {
                    if (isSavingRole) return;
                    setIsSavingRole(true);
                    const id = roleModalAccount.id;
                    const nextRole = selectedRole;
                    void Promise.resolve(updateAccountRole(id, nextRole))
                      .then(() => {
                        setRoleModalAccount(null);
                      })
                      .catch((error) => {
                        Alert.alert(
                          lang === "en" ? "Role update failed" : "Rollenänderung fehlgeschlagen",
                          getApiErrorMessage(error),
                        );
                      })
                      .finally(() => {
                        setIsSavingRole(false);
                      });
                  }}
                  style={styles.modalSubmitButton}
                >
                  {isSavingRole ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.modalSubmitButtonText}>
                      {lang === "en" ? "Submit" : "Bestätigen"}
                    </Text>
                  )}
                </Pressable>
              </>
            )}
          </View>
        </View>
      </Modal>

      {/* Flying Edit Account Info Modal */}
      <Modal
        visible={editModalAccount !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSavingInfo) setEditModalAccount(null);
        }}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.flyingModalCard}>
            {editModalAccount && (
              <>
                <View style={styles.modalTopRow}>
                  <Text style={styles.modalTitle}>
                    {lang === "en" ? "Edit Account Info" : "Kontodaten bearbeiten"}
                  </Text>
                  <Pressable
                    onPress={() => {
                      if (!isSavingInfo) setEditModalAccount(null);
                    }}
                    style={styles.closeBtn}
                  >
                    <Feather name="x" size={18} color="#3B2314" />
                  </Pressable>
                </View>

                <Text style={styles.fieldLabel}>{lang === "en" ? "Name" : "Name"}</Text>
                <TextInput value={editName} onChangeText={setEditName} style={styles.modalInput} />

                <Text style={styles.fieldLabel}>{lang === "en" ? "Email" : "E-Mail"}</Text>
                <TextInput
                  value={editEmail}
                  onChangeText={setEditEmail}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.modalInput}
                />

                <Text style={styles.fieldLabel}>{lang === "en" ? "Phone" : "Telefon"}</Text>
                <TextInput
                  value={editPhone}
                  onChangeText={setEditPhone}
                  keyboardType="phone-pad"
                  style={styles.modalInput}
                />

                <Pressable
                  disabled={isSavingInfo}
                  onPress={() => {
                    if (isSavingInfo) return;
                    setIsSavingInfo(true);
                    const id = editModalAccount.id;
                    const patch = { name: editName, email: editEmail, phone: editPhone };
                    void Promise.resolve(updateAccountInfo(id, patch))
                      .then(() => {
                        setEditModalAccount(null);
                      })
                      .catch((error) => {
                        Alert.alert(
                          lang === "en" ? "Update failed" : "Aktualisierung fehlgeschlagen",
                          getApiErrorMessage(error),
                        );
                      })
                      .finally(() => {
                        setIsSavingInfo(false);
                      });
                  }}
                  style={styles.modalSubmitButton}
                >
                  {isSavingInfo ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.modalSubmitButtonText}>
                      {lang === "en" ? "Submit" : "Speichern"}
                    </Text>
                  )}
                </Pressable>
              </>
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
  metricRow: { flexDirection: "row", gap: 9 },
  metric: { flex: 1, backgroundColor: "#3B2314", borderRadius: 20, padding: 14 },
  metricLabel: { color: "#E8DEC8", fontSize: 10, textTransform: "uppercase", letterSpacing: 1 },
  metricValue: { color: "#FFFFFF", fontSize: 20, fontWeight: "700", marginTop: 6 },
  hubGrid: { gap: 10 },
  featureButtonCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 22,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: "#E8DEC8",
  },
  featureIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#B88A3E",
    alignItems: "center",
    justifyContent: "center",
  },
  featureCopy: { flex: 1, gap: 3 },
  featureTitle: { color: "#3B2314", fontSize: 16, fontWeight: "700" },
  subHeader: { gap: 8, marginBottom: 4 },
  backButton: {
    alignSelf: "flex-start",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#F3ECE0",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 16,
  },
  backButtonText: { color: "#3B2314", fontSize: 12, fontWeight: "700" },
  subTitle: { color: "#3B2314", fontSize: 20, fontWeight: "700" },
  cardBlock: { backgroundColor: "#FFFFFF", borderRadius: 24, padding: 18, gap: 12 },
  body: { color: "#3B2314", fontSize: 14, lineHeight: 20 },
  bodySmall: { color: "#3B2314", opacity: 0.72, fontSize: 12, lineHeight: 17 },
  salesGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  salesStatCard: {
    width: "48%",
    flexGrow: 1,
    backgroundColor: "#F3ECE0",
    borderRadius: 16,
    padding: 12,
    gap: 4,
  },
  salesStatLabel: { color: "#B88A3E", fontSize: 11, fontWeight: "700", textTransform: "uppercase" },
  salesStatVal: { color: "#3B2314", fontSize: 18, fontWeight: "700" },
  salesRankRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F3ECE0",
    borderRadius: 14,
    padding: 10,
  },
  price: { color: "#B88A3E", fontWeight: "700", fontSize: 13 },
  roleBox: {
    borderWidth: 1,
    borderColor: "#E8DEC8",
    borderRadius: 16,
    padding: 12,
    gap: 8,
  },
  itemName: { color: "#3B2314", fontWeight: "700", fontSize: 14 },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  togglePill: {
    borderRadius: 18,
    paddingVertical: 7,
    paddingHorizontal: 11,
    borderWidth: 1,
    borderColor: "#E8DEC8",
    backgroundColor: "#F3ECE0",
  },
  togglePillActive: { backgroundColor: "#B88A3E", borderColor: "#B88A3E" },
  toggleText: { color: "#3B2314", fontSize: 11, fontWeight: "700" },
  toggleTextActive: { color: "#FFFFFF" },
  layoutChoices: { flexDirection: "row", gap: 10 },
  layoutChoiceCard: {
    flex: 1,
    backgroundColor: "#F3ECE0",
    borderRadius: 18,
    padding: 16,
    alignItems: "center",
    gap: 8,
    borderWidth: 1,
    borderColor: "#E8DEC8",
  },
  layoutChoiceActive: { backgroundColor: "#B88A3E", borderColor: "#B88A3E" },
  layoutChoiceTitle: { color: "#3B2314", fontSize: 13, fontWeight: "700", textAlign: "center" },
  layoutChoiceTitleActive: { color: "#FFFFFF" },
  addNewBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    backgroundColor: "#3B2314",
    borderRadius: 18,
    paddingVertical: 11,
  },
  addNewBtnText: { color: "#FFFFFF", fontSize: 13, fontWeight: "700" },
  productRowButton: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 10,
    borderRadius: 16,
    backgroundColor: "#F3ECE0",
  },
  reorderCols: { flexDirection: "row", gap: 4 },
  arrowBtn: {
    backgroundColor: "#FFFFFF",
    borderRadius: 10,
    padding: 6,
    borderWidth: 1,
    borderColor: "#E8DEC8",
  },
  editPill: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderWidth: 1,
    borderColor: "#B88A3E",
  },
  editPillText: { color: "#3B2314", fontSize: 11, fontWeight: "700" },
  backToListButton: { flexDirection: "row", alignItems: "center", gap: 4, alignSelf: "flex-start" },
  backToListText: { color: "#B88A3E", fontSize: 13, fontWeight: "700" },
  productControlCard: {
    borderWidth: 1,
    borderColor: "#E8DEC8",
    borderRadius: 18,
    padding: 12,
    gap: 10,
  },
  adminImage: { width: 46, height: 46, borderRadius: 12 },
  adminMeta: { flex: 1, gap: 3 },
  fieldLabel: {
    color: "#B88A3E",
    fontSize: 11,
    textTransform: "uppercase",
    fontWeight: "700",
    letterSpacing: 1,
  },
  descInput: {
    backgroundColor: "#F3ECE0",
    borderRadius: 10,
    padding: 9,
    color: "#3B2314",
    fontSize: 13,
  },
  sizeGrid: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  sizePriceBox: { width: 68, gap: 4 },
  sizeLabel: { color: "#3B2314", fontSize: 11, fontWeight: "700" },
  priceInput: {
    borderWidth: 1,
    borderColor: "#B88A3E",
    borderRadius: 8,
    padding: 6,
    color: "#3B2314",
    fontSize: 13,
    backgroundColor: "#FFFFFF",
  },
  deleteBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#9E3A2B",
    borderRadius: 16,
    paddingVertical: 10,
    marginTop: 4,
  },
  deleteBtnText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  analysisCard: {
    backgroundColor: "#F3ECE0",
    borderRadius: 18,
    padding: 14,
    gap: 8,
  },
  analysisSummary: { flexDirection: "row", alignItems: "center", gap: 14, marginBottom: 4 },
  avgScore: { fontSize: 34, fontWeight: "700", color: "#3B2314" },
  starText: { color: "#B88A3E", fontWeight: "700", fontSize: 13 },
  barRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  barLabel: { width: 34, color: "#3B2314", fontSize: 12, fontWeight: "700" },
  barTrack: {
    flex: 1,
    height: 10,
    backgroundColor: "#E8DEC8",
    borderRadius: 6,
    overflow: "hidden",
  },
  barFill: { height: "100%", backgroundColor: "#B88A3E", borderRadius: 6 },
  barCount: { width: 22, textAlign: "right", color: "#3B2314", fontSize: 12, fontWeight: "700" },
  feedbackGroup: {
    borderTopWidth: 1,
    borderTopColor: "#E8DEC8",
    paddingTop: 12,
    gap: 8,
  },
  feedbackGroupHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  groupTitle: { color: "#3B2314", fontWeight: "700", fontSize: 15 },
  groupCountBadge: {
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 3,
  },
  groupCountText: { color: "#FFFFFF", fontSize: 11, fontWeight: "700" },
  feedbackItem: {
    backgroundColor: "#F3ECE0",
    borderRadius: 14,
    padding: 10,
    gap: 4,
  },
  feedbackItemTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  accountCard: {
    backgroundColor: "#F3ECE0",
    borderRadius: 18,
    padding: 14,
    gap: 10,
  },
  accountTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
    gap: 8,
  },
  accountInfo: { flex: 1, gap: 2 },
  roleBadge: {
    backgroundColor: "#3B2314",
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  roleBadgeText: { color: "#FFFFFF", fontSize: 10, fontWeight: "700" },
  accountActions: { flexDirection: "row", gap: 8 },
  accountActionPrimary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#B88A3E",
    borderRadius: 16,
    paddingVertical: 9,
  },
  accountActionPrimaryText: { color: "#FFFFFF", fontSize: 12, fontWeight: "700" },
  accountActionSecondary: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#B88A3E",
    borderRadius: 16,
    paddingVertical: 9,
  },
  accountActionSecondaryText: { color: "#3B2314", fontSize: 12, fontWeight: "700" },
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
    gap: 10,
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
  roleSelectList: { gap: 8, marginVertical: 4 },
  roleOptionRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: "#F3ECE0",
    borderRadius: 14,
    padding: 12,
  },
  roleOptionRowActive: { backgroundColor: "#3B2314" },
  roleOptionText: {
    color: "#3B2314",
    fontSize: 14,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  roleOptionTextActive: { color: "#FFFFFF" },
  modalInput: {
    backgroundColor: "#F3ECE0",
    borderRadius: 12,
    padding: 11,
    color: "#3B2314",
    fontSize: 14,
  },
  modalSubmitButton: {
    backgroundColor: "#B88A3E",
    borderRadius: 20,
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 6,
  },
  modalSubmitButtonText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
});
