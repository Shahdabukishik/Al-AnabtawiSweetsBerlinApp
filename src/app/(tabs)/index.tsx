import { Feather, Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { BottomNavBar } from "@/components/layout/BottomNavBar";
import { ActionButton } from "@/components/ui/ActionButton";
import { OrderTracker } from "@/components/ui/OrderTracker";
import { getApiErrorMessage } from "@/services/api/errors";
import { DISTRICTS, WEIGHTS } from "@/features/store/seed-data";
import {
  CartItem,
  Lang,
  Order,
  PaymentMethod,
  Product,
  Tab,
  UserRole,
} from "@/features/store/types";
import { useAppStore } from "@/features/store/use-app-store";
import { AccountantView } from "@/features/views/AccountantView";
import { AdminView } from "@/features/views/AdminView";
import { CustomPlateView, PlateEntry } from "@/features/views/CustomPlateView";
import { DriverView } from "@/features/views/DriverView";
import { EmployeeView } from "@/features/views/EmployeeView";
import { getProductImageSource } from "@/services/api/mappers";

const ANABTAWI_LOGO = require("../../../assets/images/anabtawi-logo.png");
const ANABTAWI_LOGO_LIGHT = require("../../../assets/images/anabtawi-logo-light.png");

const translations = {
  en: {
    home: "Home",
    menu: "Menu",
    plate: "Plate",
    cart: "Cart",
    account: "Account",
    admin: "Admin",
    employee: "Employee",
    accountant: "Finance",
    driver: "Driver",
    hero: "Palestinian craft, baked for Berlin.",
    heroSub:
      "Hand-layered baklava, warm kunafa and celebration cakes from a family tradition since 1983.",
    story: "Our story",
    storyText:
      "Founded in 1983 in Palestine, Al-Anabtawi Sweets brings over four decades of authentic Oriental pastry craftsmanship from Nablus & Tulkarm to the heart of Berlin.",
    finder: "New to Oriental Sweets?",
    finderText:
      "Not sure what to pick? Tap here to answer 4 quick questions and get your ideal match!",
    explore: "Explore the menu",
    all: "All",
    hot: "Hot",
    room: "Moderate / Room Temp",
    cold: "Cold",
    baklava: "Baklava & Kunafa",
    maamoul: "Barazek & Maamoul",
    cakes: "Ready-Made Cakes",
    custom: "Custom Orders",
    choose: "Choose your serving",
    weight: "Weight",
    syrup: "Syrup preference",
    light: "Light Syrup",
    standard: "Standard Syrup",
    separate: "Separate Side Syrup Jug",
    add: "Add to cart",
    bag: "Your cart",
    empty: "Your pastry box is empty.",
    subtotal: "Subtotal",
    checkout: "Berlin delivery checkout",
    name: "Customer name",
    mobile: "German mobile number",
    village: "Village / street description",
    district: "Berlin delivery place",
    payment: "Payment method",
    cash: "Cash",
    card: "Card on delivery",
    orderBtn: "Order",
    confirm: "Confirm order",
    success: "Order confirmed",
    continue: "Continue shopping",
    signIn: "Sign in",
    signUp: "Create account",
    email: "Email",
    password: "Password",
    profile: "Your profile",
    intro: "Save your Berlin address and see every order in one place.",
    logout: "Sign out",
    history: "Order history",
    q1: "How do you prefer your dessert served?",
    q2: "Which flavor profile excites you most?",
    q3: "How sweet do you like your treats?",
    q4: "Do you have any dietary preferences?",
    restart: "Start again",
    result: "Your ideal match",
  },
  de: {
    home: "Start",
    menu: "Menü",
    plate: "Teller",
    cart: "Warenkorb",
    account: "Konto",
    admin: "Admin",
    employee: "Team",
    accountant: "Finanzen",
    driver: "Fahrer",
    hero: "Palästinensisches Handwerk für Berlin.",
    heroSub:
      "Handgeschichtetes Baklava, warme Kunafa und Festtagstorten aus Familientradition seit 1983.",
    story: "Unsere Geschichte",
    storyText:
      "1983 in Palästina gegründet, bringt Al-Anabtawi Sweets über vier Jahrzehnte authentischer orientalischer Backkunst aus Nablus und Tulkarm ins Herz Berlins.",
    finder: "Neu bei orientalischen Süßigkeiten?",
    finderText:
      "Nicht sicher, was du wählen sollst? Tippe hier, beantworte 4 kurze Fragen und finde deine perfekte Empfehlung!",
    explore: "Unser Sortiment",
    all: "Alle",
    hot: "Heiß",
    room: "Zimmertemperatur",
    cold: "Kalt",
    baklava: "Baklava & Kunafa",
    maamoul: "Barazek & Maamoul",
    cakes: "Fertige Torten",
    custom: "Sonderanfertigungen",
    choose: "Portion auswählen",
    weight: "Gewicht",
    syrup: "Sirup-Wunsch",
    light: "Wenig Sirup",
    standard: "Klassischer Sirup",
    separate: "Sirup separat im Kännchen",
    add: "In den Warenkorb",
    bag: "Dein Warenkorb",
    empty: "Deine Gebäckbox ist leer.",
    subtotal: "Zwischensumme",
    checkout: "Lieferung in Berlin",
    name: "Kundenname",
    mobile: "Deutsche Mobilnummer",
    village: "Ort / Straßenbeschreibung",
    district: "Berliner Lieferbezirk",
    payment: "Zahlungsart",
    cash: "Barzahlung",
    card: "Kartenzahlung bei Lieferung",
    orderBtn: "Bestellen",
    confirm: "Bestellung bestätigen",
    success: "Bestellung bestätigt",
    continue: "Weiter einkaufen",
    signIn: "Anmelden",
    signUp: "Konto erstellen",
    email: "E-Mail",
    password: "Passwort",
    profile: "Dein Profil",
    intro: "Speichere deine Berliner Adresse und behalte alle Bestellungen im Blick.",
    logout: "Abmelden",
    history: "Bestellverlauf",
    q1: "Wie genießt du dein Dessert am liebsten?",
    q2: "Welches Geschmacksprofil begeistert dich?",
    q3: "Wie süß magst du deine Leckereien?",
    q4: "Hast du besondere Ernährungswünsche?",
    restart: "Neu starten",
    result: "Deine perfekte Empfehlung",
  },
} as const;

const syrupOptions = [
  ["light", "Light Syrup"],
  ["standard", "Standard Syrup"],
  ["separate", "Separate Side Syrup Jug"],
] as const;
const quizAnswers = [
  ["Hot & Melty", "Room Temperature & Crispy", "Chilled & Creamy"],
  [
    "Warm Sweet Cheese & Crisp Pastry",
    "Roasted Pistachios & Cashews",
    "Natural Dates & Sesame",
    "Chocolate & Modern Cake",
  ],
  ["Lightly Sweetened", "Control My Own Syrup (Side Jug)", "Classic Rich Sweetness"],
  ["Halal / No Restrictions", "100% Vegan (Plant-Based)"],
];
const RESHIP_REASONS = [
  "Damaged item",
  "Wrong item delivered",
  "Missing item",
  "Quality / temperature issue",
];
const money = (price: number) => `€ ${price.toFixed(2)}`;

export default function Storefront() {
  const insets = useSafeAreaInsets();
  const {
    session,
    categories,
    roleAccess,
    cardLayout,
    products,
    orders,
    apiStatus,
    apiError,
    bootstrapBackend,
    refreshCatalog,
    refreshOrders,
    signInWithBackend,
    signInWithGoogleBackend,
    signUpWithBackend,
    signOut,
    placeOrder,
    submitCheckoutToBackend,
    requestOrderReship,
    submitOrderFeedback,
    submitReviewToBackend,
  } = useAppStore();

  useEffect(() => {
    void bootstrapBackend();
  }, [bootstrapBackend]);

  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<Tab>("home");
  const [filter, setFilter] = useState<string>("all");
  const [menuSearch, setMenuSearch] = useState("");
  const [veganOnly, setVeganOnly] = useState(false);
  const [menuSort, setMenuSort] = useState<"name" | "price_asc" | "price_desc">("name");
  const [isRefreshingMenu, setIsRefreshingMenu] = useState(false);
  const [selected, setSelected] = useState<Product | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const [weight, setWeight] = useState(0);
  const [syrup, setSyrup] = useState("standard");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [confirmed, setConfirmed] = useState<string | null>(null);

  // Checkout controlled fields
  const [customerName, setCustomerName] = useState("");
  const [phone, setPhone] = useState("");
  const [district, setDistrict] = useState<string>(DISTRICTS[0]);
  const [villageDescription, setVillageDescription] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cash");

  // Auth controlled fields
  const [authMode, setAuthMode] = useState<"signIn" | "signUp">("signIn");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);
  const [isSubmittingGoogle, setIsSubmittingGoogle] = useState(false);
  const googleLoading = isSubmittingGoogle && !session?.isAuthenticated;

  // Client feedback flying template state
  const [feedbackOrder, setFeedbackOrder] = useState<Order | null>(null);
  const [feedbackRating, setFeedbackRating] = useState<number>(5);
  const [feedbackText, setFeedbackText] = useState("");
  const [isConfirmingOrder, setIsConfirmingOrder] = useState(false);
  const [isSubmittingFeedback, setIsSubmittingFeedback] = useState(false);
  const [accountModal, setAccountModal] = useState<"none" | "info">("none");
  const [uncheckedCartIds, setUncheckedCartIds] = useState<string[]>([]);
  const [orderConfirmPopupOpen, setOrderConfirmPopupOpen] = useState(false);
  const [reshipOrder, setReshipOrder] = useState<Order | null>(null);
  const [reshipReason, setReshipReason] = useState(RESHIP_REASONS[0]!);
  const [reshipNote, setReshipNote] = useState("");
  const [isSubmittingReship, setIsSubmittingReship] = useState(false);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const [isRefreshingTrack, setIsRefreshingTrack] = useState(false);
  const [selectedQuizOption, setSelectedQuizOption] = useState<number | null>(null);

  useEffect(() => {
    if (!trackingOrderId || !session?.isAuthenticated) return;
    const timer = setInterval(() => {
      void refreshOrders().catch(() => undefined);
    }, 8000);
    return () => clearInterval(timer);
  }, [trackingOrderId, session?.isAuthenticated, refreshOrders]);

  const tx = translations[lang];
  const homeProducts = useMemo(
    () => products.filter((p) => p.available && p.showOnHome),
    [products],
  );
  const visibleProducts = useMemo(() => {
    const q = menuSearch.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (!p.available || !p.showOnMenu) return false;
      if (filter !== "all" && p.categoryId !== filter && p.category !== filter) return false;
      if (veganOnly && !p.vegan) return false;
      if (q) {
        const haystack = [
          p.name,
          p.de,
          p.description,
          p.descriptionDe,
          p.categoryNameEn ?? "",
          p.categoryNameDe ?? "",
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
    return [...filtered].sort((a, b) => {
      const aPrice = a.pricesBySize[0] ?? 0;
      const bPrice = b.pricesBySize[0] ?? 0;
      if (menuSort === "price_asc") return aPrice - bPrice;
      if (menuSort === "price_desc") return bPrice - aPrice;
      const nameCmp = (lang === "en" ? a.name : a.de)
        .trim()
        .localeCompare((lang === "en" ? b.name : b.de).trim(), undefined, { sensitivity: "base" });
      if (nameCmp !== 0) return nameCmp;
      return (lang === "en" ? a.description : a.descriptionDe)
        .trim()
        .localeCompare((lang === "en" ? b.description : b.descriptionDe).trim(), undefined, {
          sensitivity: "base",
        });
    });
  }, [products, filter, veganOnly, menuSearch, menuSort, lang]);

  const groupedMenuSections = useMemo(() => {
    if (filter !== "all" || menuSearch.trim().length > 0) return null;
    const map = new Map<string, { id: string; title: string; items: Product[] }>();
    for (const p of visibleProducts) {
      const key = p.categoryId ?? p.category;
      const label =
        lang === "en"
          ? (p.categoryNameEn ?? p.category)
          : (p.categoryNameDe ?? p.categoryNameEn ?? p.category);
      const existing = map.get(key);
      if (existing) {
        existing.items.push(p);
      } else {
        map.set(key, { id: key, title: label, items: [p] });
      }
    }
    return Array.from(map.values());
  }, [filter, menuSearch, visibleProducts, lang]);
  const checkedCartItems = cart.filter((item) => !uncheckedCartIds.includes(item.id));
  const checkedTotal = checkedCartItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const finderProduct =
    (answers[1] === 0
      ? products[0]
      : answers[1] === 1
        ? products[1]
        : answers[1] === 2
          ? products[5]
          : products[8]) ?? products[0];
  const activeVariants = selected?.variants && selected.variants.length > 0 ? selected.variants : null;
  const chosenWeight = activeVariants
    ? (activeVariants[weight]?.size ?? activeVariants[0]?.size ?? WEIGHTS[0])
    : (WEIGHTS[weight] ?? WEIGHTS[0]);
  const chosenPrice = activeVariants
    ? (activeVariants[weight]?.price ?? activeVariants[0]?.price ?? 0)
    : selected
      ? (selected.pricesBySize[weight] ?? selected.pricesBySize[0] ?? 0)
      : 0;

  const extraTab =
    session?.role === "admin"
      ? "admin"
      : session?.role === "employee" && roleAccess.employee.enabled
        ? "employee"
        : session?.role === "accountant" && roleAccess.accountant.enabled
          ? "accountant"
          : session?.role === "driver" && roleAccess.driver.enabled
            ? "driver"
            : null;

  const navigate = (next: Tab) => {
    setTab(next);
    setConfirmed(null);
  };
  const openProduct = (product: Product) => {
    setSelected(product);
    setWeight(0);
    setSyrup("standard");
  };
  const addToCart = (product = selected) => {
    if (!product) return;
    const pVariants = product.variants && product.variants.length > 0 ? product.variants : null;
    const selectedVariant = pVariants ? (pVariants[weight] ?? pVariants[0]) : undefined;
    const price = selectedVariant
      ? selectedVariant.price
      : (product.pricesBySize[weight] ?? product.pricesBySize[0] ?? 0);
    const labelWeight = selectedVariant ? selectedVariant.size : chosenWeight;
    const itemKey = `${product.id}:${weight}:${syrup}`;
    setCart((current) => {
      const existing = current.find(
        (item) => `${item.product.id}:${item.weightIndex}:${item.syrup}` === itemKey,
      );
      if (existing)
        return current.map((item) =>
          `${item.product.id}:${item.weightIndex}:${item.syrup}` === itemKey
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      return [
        ...current,
        {
          id: `${itemKey}-${Date.now()}`,
          product,
          variantId: selectedVariant?.id,
          weightIndex: weight,
          weight: labelWeight,
          syrup,
          price,
          quantity: 1,
        },
      ];
    });
    setSelected(null);
    navigate("cart");
  };

  const addCustomPlateToCart = (
    entries: PlateEntry[],
    plateSyrup: string,
    customName?: string,
  ) => {
    if (entries.length === 0) return;
    const plateTotal = entries.reduce((sum, e) => sum + e.price, 0);
    const summary = entries.map((e) => `${e.product.name} (${e.weight})`).join(", ");
    const firstProduct = entries[0]!.product;
    const displayEn = customName ? `${customName} (${entries.length} items)` : `Custom Plate (${entries.length} items)`;
    const displayDe = customName ? `${customName} (${entries.length})` : `Individueller Teller (${entries.length})`;
    setCart((current) => [
      ...current,
      {
        id: `plate-${Date.now()}`,
        product: {
          ...firstProduct,
          id: `custom-plate-${Date.now()}`,
          name: displayEn,
          de: displayDe,
        },
        weightIndex: 0,
        weight: `${entries.length} items`,
        syrup: plateSyrup,
        price: plateTotal,
        quantity: 1,
        isCustomPlate: true,
        plateSummary: summary,
      },
    ]);
    navigate("cart");
  };

  const navigateByRole = (role: UserRole) => {
    if (role === "admin") navigate("admin");
    else if (role === "employee" && roleAccess.employee.enabled) navigate("employee");
    else if (role === "accountant" && roleAccess.accountant.enabled) navigate("accountant");
    else if (role === "driver" && roleAccess.driver.enabled) navigate("driver");
  };

  const handleBackendAuth = async () => {
    if (isSubmittingAuth) return;
    setAuthError(null);
    setAuthNotice(null);
    if (!email.trim() || !password) {
      setAuthError(
        lang === "en"
          ? "Please enter both email and password."
          : "Bitte E-Mail und Passwort eingeben.",
      );
      return;
    }
    setIsSubmittingAuth(true);
    try {
      if (authMode === "signIn") {
        const role = await signInWithBackend(email, password);
        navigateByRole(role);
      } else {
        const result = await signUpWithBackend(email, password);
        if (result.needsEmailConfirmation) {
          setAuthNotice(
            lang === "en"
              ? "Account created! Please check your email to confirm before signing in."
              : "Konto erstellt! Bitte bestätige deine E-Mail-Adresse.",
          );
          setAuthMode("signIn");
        } else if (result.role) {
          navigateByRole(result.role);
        }
      }
    } catch (error) {
      setAuthError(getApiErrorMessage(error));
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleGoogleSignIn = async () => {
    if (isSubmittingGoogle || isSubmittingAuth) return;
    setAuthError(null);
    setAuthNotice(null);
    setIsSubmittingGoogle(true);
    try {
      const result = await signInWithGoogleBackend();
      if (result.redirected) {
        return;
      }
      if (result.cancelled) {
        return;
      }
      if (result.role) {
        navigateByRole(result.role);
      }
    } catch (error) {
      setAuthError(getApiErrorMessage(error));
    } finally {
      setIsSubmittingGoogle(false);
    }
  };

  const button = (label: string, action: () => void, filled = false, style?: object) => (
    <ActionButton
      onPress={action}
      delayMs={250}
      spinnerColor={filled ? C.white : C.brown}
      style={[styles.button, filled && styles.filledButton, style]}
    >
      <Text style={[styles.buttonText, filled && styles.filledButtonText]}>{label}</Text>
    </ActionButton>
  );
  const title = (text: string) => <Text style={styles.heading}>{text}</Text>;
  const eyebrow = (text: string) => <Text style={styles.eyebrow}>{text}</Text>;
  const imageSource = (file: string) => getProductImageSource(file);
  const heroImageUri = useMemo(() => {
    const withImage = products.filter((p) => getProductImageSource(p.image) !== null);
    const kunafa = withImage.find((p) => p.name.toLowerCase().includes("kunafa"));
    return (kunafa ?? withImage[0])?.image ?? null;
  }, [products]);

  const renderCard = (p: Product, horizontal: boolean) => {
    const imgSrc = imageSource(p.image);
    const categoryLabel =
      lang === "en" ? (p.categoryNameEn ?? "") : (p.categoryNameDe ?? p.categoryNameEn ?? "");
    const variantCount = p.variants?.length ?? 0;
    return (
      <Pressable
        key={p.id}
        onPress={() => openProduct(p)}
        style={[styles.productCard, horizontal && styles.productCardHorizontal]}
      >
        <View style={styles.productImageWrap}>
          {imgSrc ? (
            <Image source={imgSrc} style={styles.productImage} resizeMode="cover" />
          ) : (
            <View style={[styles.productImage, styles.imagePlaceholder]}>
              <Feather name="image" size={28} color={C.gold} />
            </View>
          )}
          {p.vegan ? (
            <View style={styles.veganBadge}>
              <Text style={styles.veganBadgeText}>VEGAN</Text>
            </View>
          ) : null}
        </View>
        <View style={styles.productInfo}>
          {categoryLabel ? (
            <Text style={styles.cardCategoryLabel} numberOfLines={1}>
              {categoryLabel}
            </Text>
          ) : null}
          <Text style={styles.productName} numberOfLines={2}>
            {lang === "en" ? p.name : p.de}
          </Text>
          <Text style={styles.bodySmall} numberOfLines={horizontal ? 2 : 2}>
            {lang === "en" ? p.description : p.descriptionDe}
          </Text>
          <View style={styles.cardAddRow}>
            <View style={styles.priceCol}>
              <Text style={styles.price}>
                {lang === "en" ? "from " : "ab "}
                {money(p.pricesBySize[0] ?? 0)}
              </Text>
              {variantCount > 0 ? (
                <Text style={styles.sizeCountText}>
                  {variantCount} {lang === "en" ? (variantCount === 1 ? "size" : "sizes") : variantCount === 1 ? "Größe" : "Größen"}
                </Text>
              ) : null}
            </View>
            <ActionButton
              onPress={() => openProduct(p)}
              delayMs={180}
              spinnerColor={C.white}
              style={styles.cardAddButton}
            >
              <Feather name="plus" size={18} color={C.white} />
            </ActionButton>
          </View>
        </View>
      </Pressable>
    );
  };

  const productCards = (items: Product[]) => {
    if (items.length === 0) {
      if (apiStatus === "loading" || apiStatus === "idle") {
        return (
          <View style={styles.cardBlock}>
            <ActivityIndicator size="small" color={C.gold} />
            <Text style={styles.bodySmall}>
              {lang === "en" ? "Loading products..." : "Produkte werden geladen..."}
            </Text>
          </View>
        );
      }
      return (
        <View style={styles.cardBlock}>
          <Text style={styles.bodySmall}>
            {apiStatus === "offline"
              ? apiError ||
                (lang === "en"
                  ? "Could not load products from server."
                  : "Produkte konnten nicht geladen werden.")
              : lang === "en"
                ? "No products available yet."
                : "Noch keine Produkte verfügbar."}
          </Text>
          {apiStatus === "offline" &&
            button(lang === "en" ? "Retry" : "Erneut versuchen", () => void bootstrapBackend())}
        </View>
      );
    }
    if (cardLayout === "horizontal") {
      return (
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.horizontalCardsContent}
        >
          {items.map((p) => renderCard(p, true))}
        </ScrollView>
      );
    }
    return <View style={styles.grid}>{items.map((p) => renderCard(p, false))}</View>;
  };

  const homeScreen = () => (
    <>
      <View style={styles.hero}>
        {heroImageUri ? (
          <Image
            source={{ uri: heroImageUri }}
            style={StyleSheet.absoluteFill}
            resizeMode="cover"
          />
        ) : null}
        <View style={styles.heroTint} />
        <View style={styles.heroContent}>
          <View style={styles.heroBrandRow}>
            <Image source={ANABTAWI_LOGO_LIGHT} style={styles.heroLogo} resizeMode="contain" />
            <Text style={styles.heroKicker}>حلويات العنبتاوي · Berlin</Text>
          </View>
          <Text style={styles.heroTitle}>{tx.hero}</Text>
          <Text style={styles.heroSub}>{tx.heroSub}</Text>
          {button(tx.explore, () => navigate("menu"), true)}
        </View>
      </View>
      <View style={styles.section}>
        <Pressable onPress={() => setStoryOpen(true)} style={styles.storyShortcut}>
          <View style={styles.storyShortcutIcon}>
            <Feather name="book-open" size={20} color={C.white} />
          </View>
          <View style={styles.finderText}>
            <Text style={styles.storyShortcutTitle}>{tx.story}</Text>
            <Text style={styles.bodySmall} numberOfLines={1}>
              {tx.storyText}
            </Text>
          </View>
          <Feather name="chevron-right" size={22} color={C.gold} />
        </Pressable>
        <Pressable
          onPress={() => {
            setAnswers([]);
            setQuizStep(0);
            navigate("finder");
          }}
          style={styles.finderBanner}
        >
          <View style={styles.questionBadge}>
            <Text style={styles.questionMark}>?</Text>
          </View>
          <View style={styles.finderText}>
            <Text style={styles.finderTitle}>{tx.finder}</Text>
            <Text style={styles.body}>{tx.finderText}</Text>
          </View>
          <Feather name="arrow-right" size={25} color={C.gold} />
        </Pressable>
        <View style={styles.sectionTitleRow}>
          <View style={styles.sectionTitleCopy}>
            {eyebrow("Berlin favourites")}
            <Text style={styles.sectionHeading}>{tx.explore}</Text>
          </View>
          {button(`${tx.menu} →`, () => navigate("menu"), false, styles.fixedMenuButton)}
        </View>
        {productCards(homeProducts)}
      </View>
    </>
  );

  const handleRefreshMenu = () => {
    if (isRefreshingMenu) return;
    setIsRefreshingMenu(true);
    void refreshCatalog().finally(() => setIsRefreshingMenu(false));
  };

  const hasActiveMenuFilters = filter !== "all" || veganOnly || menuSearch.trim().length > 0;

  const menuScreen = () => (
    <View style={styles.section}>
      <View style={styles.menuHeaderRow}>
        <View style={styles.menuHeaderCopy}>
          {eyebrow("Oriental patisserie · Berlin")}
          {title(tx.explore)}
        </View>
        <Pressable
          onPress={handleRefreshMenu}
          disabled={isRefreshingMenu}
          style={styles.menuRefreshBtn}
        >
          {isRefreshingMenu ? (
            <ActivityIndicator size="small" color={C.brown} />
          ) : (
            <Feather name="refresh-cw" size={17} color={C.brown} />
          )}
        </Pressable>
      </View>

      <View style={styles.menuSearchBox}>
        <Feather name="search" size={17} color={C.gold} />
        <TextInput
          placeholder={
            lang === "en" ? "Search sweets, cakes, descriptions..." : "Suche nach Süßigkeiten..."
          }
          placeholderTextColor="#9C8773"
          value={menuSearch}
          onChangeText={setMenuSearch}
          style={styles.menuSearchInput}
        />
        {menuSearch.length > 0 ? (
          <Pressable onPress={() => setMenuSearch("")} style={styles.menuSearchClear}>
            <Feather name="x" size={16} color={C.brown} />
          </Pressable>
        ) : null}
      </View>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        <Pressable
          key="all"
          onPress={() => setFilter("all")}
          style={[styles.filterChip, filter === "all" && styles.activeChip]}
        >
          <Text style={[styles.filterText, filter === "all" && styles.activeChipText]}>
            {tx.all}
          </Text>
        </Pressable>
        {categories.map((cat) => (
          <Pressable
            key={cat.id}
            onPress={() => setFilter(cat.id)}
            style={[styles.filterChip, filter === cat.id && styles.activeChip]}
          >
            <Text style={[styles.filterText, filter === cat.id && styles.activeChipText]}>
              {lang === "en" ? cat.nameEn : cat.nameDe || cat.nameEn}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.menuControlsRow}>
        <Pressable
          onPress={() => setVeganOnly((v) => !v)}
          style={[styles.menuControlChip, veganOnly && styles.menuControlChipVegan]}
        >
          <Feather name="check" size={13} color={veganOnly ? C.white : "#2E6B42"} />
          <Text style={[styles.menuControlText, veganOnly && styles.menuControlTextActive]}>
            Vegan
          </Text>
        </Pressable>
        <Pressable
          onPress={() =>
            setMenuSort((s) =>
              s === "name" ? "price_asc" : s === "price_asc" ? "price_desc" : "name",
            )
          }
          style={styles.menuControlChip}
        >
          <Feather name="sliders" size={13} color={C.brown} />
          <Text style={styles.menuControlText}>
            {menuSort === "name"
              ? lang === "en"
                ? "Sort: Name"
                : "Sort: Name"
              : menuSort === "price_asc"
                ? lang === "en"
                  ? "Price: Low → High"
                  : "Preis: Aufsteigend"
                : lang === "en"
                  ? "Price: High → Low"
                  : "Preis: Absteigend"}
          </Text>
        </Pressable>
        <Text style={styles.menuCountText}>
          {visibleProducts.length}{" "}
          {lang === "en"
            ? visibleProducts.length === 1
              ? "item"
              : "items"
            : visibleProducts.length === 1
              ? "Artikel"
              : "Artikel"}
        </Text>
      </View>

      {visibleProducts.length === 0 && hasActiveMenuFilters && products.length > 0 ? (
        <View style={styles.cardBlock}>
          <Text style={styles.bodySmall}>
            {lang === "en"
              ? "No products match your current filter."
              : "Keine Produkte entsprechen deinem Filter."}
          </Text>
          {button(lang === "en" ? "Clear filters" : "Filter zurücksetzen", () => {
            setFilter("all");
            setVeganOnly(false);
            setMenuSearch("");
          })}
        </View>
      ) : groupedMenuSections && groupedMenuSections.length > 0 ? (
        <View style={styles.menuSectionsWrap}>
          {groupedMenuSections.map((section) => (
            <View key={section.id} style={styles.menuCategorySection}>
              <View style={styles.menuCategoryHeader}>
                <Text style={styles.menuCategoryTitle}>{section.title}</Text>
                <Text style={styles.menuCategoryCount}>{section.items.length}</Text>
              </View>
              {productCards(section.items)}
            </View>
          ))}
        </View>
      ) : (
        productCards(visibleProducts)
      )}
    </View>
  );

  const cartScreen = () => (
    <View style={styles.sectionNarrow}>
      {eyebrow("Berlin delivery")}
      {title(tx.bag)}
      {confirmed ? (
        <View style={styles.cardBlock}>
          <Text style={styles.heading}>{tx.success}</Text>
          <Text style={styles.storyText}>#{confirmed}</Text>
          <View style={styles.wrap}>
            {button(
              lang === "en" ? "Track Order Live" : "Bestellung verfolgen",
              () => setTrackingOrderId(confirmed),
              true,
            )}
            {button(tx.continue, () => navigate("menu"))}
          </View>
        </View>
      ) : cart.length === 0 ? (
        <View style={[styles.cardBlock, styles.emptyCart]}>
          <Text style={styles.storyText}>{tx.empty}</Text>
          {button(tx.explore, () => navigate("menu"), true)}
        </View>
      ) : (
        <>
          {cart.map((item) => {
            const isChecked = !uncheckedCartIds.includes(item.id);
            return (
              <View key={item.id} style={styles.cartItem}>
                <Pressable
                  onPress={() =>
                    setUncheckedCartIds((prev) =>
                      isChecked ? [...prev, item.id] : prev.filter((id) => id !== item.id),
                    )
                  }
                  style={styles.cartCheckBtn}
                >
                  <Feather
                    name={isChecked ? "check-square" : "square"}
                    size={22}
                    color={isChecked ? C.gold : C.brown}
                  />
                </Pressable>
                {imageSource(item.product.image) ? (
                  <Image source={imageSource(item.product.image)!} style={styles.cartImage} />
                ) : (
                  <View style={[styles.cartImage, styles.imagePlaceholder]}>
                    <Feather name="image" size={18} color={C.gold} />
                  </View>
                )}
                <View style={styles.cartInfo}>
                  <Text style={styles.productName}>
                    {lang === "en" ? item.product.name : item.product.de}
                  </Text>
                  <Text style={styles.bodySmall}>
                    {item.plateSummary ? item.plateSummary : `${item.weight} · ${item.syrup}`}
                  </Text>
                  <Text style={styles.price}>{money(item.price * item.quantity)}</Text>
                  <View style={styles.qtyRow}>
                    {button(
                      "−",
                      () =>
                        setCart((c) =>
                          c.map((x) =>
                            x === item ? { ...x, quantity: Math.max(1, x.quantity - 1) } : x,
                          ),
                        ),
                      false,
                      styles.qtyButton,
                    )}
                    <Text>{item.quantity}</Text>
                    {button(
                      "+",
                      () =>
                        setCart((c) =>
                          c.map((x) => (x === item ? { ...x, quantity: x.quantity + 1 } : x)),
                        ),
                      false,
                      styles.qtyButton,
                    )}
                    {button(
                      lang === "en" ? "Remove" : "Entfernen",
                      () => setCart((c) => c.filter((x) => x !== item)),
                      false,
                      styles.removeButton,
                    )}
                  </View>
                </View>
              </View>
            );
          })}
          <View style={styles.subtotal}>
            <Text style={styles.productName}>
              {tx.subtotal} ({checkedCartItems.length}/{cart.length})
            </Text>
            <Text style={styles.heading}>{money(checkedTotal)}</Text>
          </View>
          <View style={styles.cardBlock}>
            <Text style={styles.blockHeading}>{tx.checkout}</Text>
            <Text style={styles.fieldLabel}>{tx.name}</Text>
            <TextInput
              placeholder={tx.name}
              value={customerName}
              onChangeText={setCustomerName}
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>{tx.mobile}</Text>
            <TextInput
              placeholder={tx.mobile}
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>{tx.district}</Text>
            <View style={styles.wrap}>
              {DISTRICTS.map((d) => (
                <Pressable
                  key={d}
                  onPress={() => setDistrict(d)}
                  style={[styles.button, styles.optionButton, district === d && styles.activeChoice]}
                >
                  <Text style={[styles.buttonText, district === d && styles.activeChoiceText]}>
                    {d}
                  </Text>
                </Pressable>
              ))}
            </View>
            <Text style={styles.fieldLabel}>{tx.village}</Text>
            <TextInput
              placeholder={
                lang === "en"
                  ? "Street, building, floor, entrance notes..."
                  : "Straße, Hausnummer, Etage..."
              }
              value={villageDescription}
              onChangeText={setVillageDescription}
              multiline
              style={styles.input}
            />
            <Text style={styles.fieldLabel}>{tx.payment}</Text>
            <View style={styles.wrap}>
              <Pressable
                onPress={() => setPaymentMethod("cash")}
                style={[
                  styles.button,
                  styles.optionButton,
                  paymentMethod === "cash" && styles.activeChoice,
                ]}
              >
                <Text
                  style={[styles.buttonText, paymentMethod === "cash" && styles.activeChoiceText]}
                >
                  {tx.cash}
                </Text>
              </Pressable>
              <Pressable
                onPress={() => setPaymentMethod("card")}
                style={[
                  styles.button,
                  styles.optionButton,
                  paymentMethod === "card" && styles.activeChoice,
                ]}
              >
                <Text
                  style={[styles.buttonText, paymentMethod === "card" && styles.activeChoiceText]}
                >
                  {tx.card}
                </Text>
              </Pressable>
            </View>
            <ActionButton
              disabled={checkedCartItems.length === 0}
              delayMs={250}
              spinnerColor={C.white}
              onPress={() => {
                if (checkedCartItems.length > 0) setOrderConfirmPopupOpen(true);
              }}
              style={[
                styles.button,
                styles.filledButton,
                checkedCartItems.length === 0 && styles.disabledBtn,
              ]}
            >
              <Text style={[styles.buttonText, styles.filledButtonText]}>
                {tx.orderBtn} · {money(checkedTotal)}
              </Text>
            </ActionButton>
          </View>
        </>
      )}
    </View>
  );

  const openFeedbackTemplate = (order: Order, star: number) => {
    setFeedbackOrder(order);
    setFeedbackRating(star);
    setFeedbackText(order.feedbackText ?? "");
  };

  const accountScreen = () => {
    if (session) {
      const clientOrders = orders.filter(
        (o) =>
          o.customerEmail?.toLowerCase() === session.email.toLowerCase() ||
          session.role === "client",
      );
      return (
        <View style={styles.sectionNarrow}>
          {eyebrow(tx.account)}
          {title(tx.profile)}
          <Pressable onPress={() => setAccountModal("info")} style={styles.userNameOnlyCard}>
            <View style={styles.avatarSmall}>
              <Text style={styles.avatarSmallText}>{session.name.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={styles.userNameOnlyText}>{session.name}</Text>
            <Feather name="chevron-right" size={20} color={C.gold} />
          </Pressable>

          <View style={styles.cardBlock}>
            <Text style={styles.blockHeading}>{tx.history}</Text>
            {clientOrders.length === 0 ? (
              <Text style={styles.bodySmall}>{tx.empty}</Text>
            ) : (
              clientOrders.map((order) => (
                <View key={order.id} style={styles.orderHistoryItem}>
                  <View style={styles.orderHistoryTop}>
                    <Text style={styles.productName}>#{order.id}</Text>
                    <Text style={styles.price}>{money(order.total)}</Text>
                  </View>
                  <Text style={styles.bodySmall}>
                    {order.district} · {order.status.replace(/_/g, " ").toUpperCase()} ·{" "}
                    {order.createdAt}
                  </Text>
                  <ActionButton
                    onPress={() => setTrackingOrderId(order.id)}
                    delayMs={180}
                    spinnerColor={C.white}
                    style={styles.trackLiveBtn}
                  >
                    <Feather name="navigation" size={13} color={C.white} />
                    <Text style={styles.trackLiveBtnText}>
                      {lang === "en" ? "Track Order Live" : "Live-Tracking"}
                    </Text>
                  </ActionButton>
                  {order.status === "delivered" && !order.rating && (
                    <View style={styles.ratePrompt}>
                      <Text style={styles.ratePromptTitle}>
                        {lang === "en"
                          ? "Delivered! How was your experience?"
                          : "Geliefert! Wie war deine Erfahrung?"}
                      </Text>
                      <View style={styles.starsRow}>
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Pressable
                            key={star}
                            onPress={() => openFeedbackTemplate(order, star)}
                            style={styles.starButton}
                          >
                            <Text style={styles.starButtonText}>{star} ★</Text>
                          </Pressable>
                        ))}
                      </View>
                    </View>
                  )}
                  {typeof order.rating === "number" && (
                    <View style={styles.savedFeedback}>
                      <Text style={styles.savedStars}>{"★".repeat(order.rating)}</Text>
                      {order.feedbackText ? (
                        <Text style={styles.bodySmall}>{order.feedbackText}</Text>
                      ) : null}
                    </View>
                  )}
                  {order.status === "delivered" &&
                    (order.reshipRequested ? (
                      <View style={styles.reshipBadge}>
                        <Feather name="refresh-cw" size={13} color={C.brown} />
                        <Text style={styles.reshipBadgeText}>
                          {lang === "en"
                            ? `Reshipment Requested: ${order.reshipReason}`
                            : `Nachlieferung angefordert: ${order.reshipReason}`}
                        </Text>
                      </View>
                    ) : (
                      <ActionButton
                        onPress={() => {
                          setReshipOrder(order);
                          setReshipReason(RESHIP_REASONS[0]!);
                          setReshipNote("");
                        }}
                        delayMs={220}
                        spinnerColor={C.brown}
                        style={styles.reshipBtn}
                      >
                        <Feather name="refresh-cw" size={13} color={C.brown} />
                        <Text style={styles.reshipBtnText}>
                          {lang === "en"
                            ? "Issue with order? Request Reshipment"
                            : "Problem? Nachlieferung anfordern"}
                        </Text>
                      </ActionButton>
                    ))}
                </View>
              ))
            )}
          </View>
        </View>
      );
    }

    return (
      <View style={styles.authCenterWrap}>
        <View style={styles.flyingAuthCard}>
          <View style={styles.authHeaderCenter}>
            {eyebrow(tx.account)}
            <Text style={styles.authTitle}>{authMode === "signIn" ? tx.signIn : tx.signUp}</Text>
            <Text style={styles.authIntro}>{tx.intro}</Text>
          </View>
          <Text style={styles.fieldLabel}>{tx.email}</Text>
          <TextInput
            placeholder={tx.email}
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            style={styles.input}
          />
          <Text style={styles.fieldLabel}>{tx.password}</Text>
          <TextInput
            placeholder={tx.password}
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            style={styles.input}
          />
          {authError ? (
            <Text style={{ color: "#9B1C1C", fontSize: 13, marginBottom: 8 }}>{authError}</Text>
          ) : null}
          {authNotice ? (
            <Text style={{ color: "#1F5E3B", fontSize: 13, marginBottom: 8 }}>{authNotice}</Text>
          ) : null}
          <Pressable
            disabled={isSubmittingAuth || isSubmittingGoogle}
            onPress={() => {
              void handleBackendAuth();
            }}
            style={[styles.button, styles.filledButton, styles.authSubmitButton]}
          >
            {isSubmittingAuth ? (
              <ActivityIndicator size="small" color={C.white} />
            ) : (
              <Text style={[styles.buttonText, styles.filledButtonText]}>
                {authMode === "signIn" ? tx.signIn : tx.signUp}
              </Text>
            )}
          </Pressable>

          <View style={styles.authDividerRow}>
            <View style={styles.authDividerLine} />
            <Text style={styles.authDividerText}>{lang === "en" ? "OR" : "ODER"}</Text>
            <View style={styles.authDividerLine} />
          </View>

          <Pressable
            disabled={googleLoading || isSubmittingAuth}
            onPress={() => {
              void handleGoogleSignIn();
            }}
            style={[styles.button, styles.googleButton, styles.authSubmitButton]}
          >
            {googleLoading ? (
              <ActivityIndicator size="small" color={C.brown} />
            ) : (
              <View style={styles.googleButtonInner}>
                <Ionicons name="logo-google" size={18} color="#DB4437" />
                <Text style={styles.googleButtonText}>
                  {lang === "en" ? "Continue with Google" : "Mit Google anmelden"}
                </Text>
              </View>
            )}
          </Pressable>
          <Pressable
            onPress={() => {
              setAuthError(null);
              setAuthNotice(null);
              setAuthMode((m) => (m === "signIn" ? "signUp" : "signIn"));
            }}
            style={styles.authSwitchWrap}
          >
            <Text style={styles.linkText}>{authMode === "signIn" ? tx.signUp : tx.signIn}</Text>
          </Pressable>

          <View style={styles.quickTestBox}>
            <Text style={styles.quickTestLabel}>
              {lang === "en"
                ? `Authenticated via Supabase · API: ${apiStatus.toUpperCase()}`
                : `Anmeldung über Supabase · API: ${apiStatus.toUpperCase()}`}
            </Text>
          </View>
        </View>
      </View>
    );
  };

  const finderScreen = () => (
    <View style={styles.sectionNarrow}>
      {eyebrow("Sweet Finder")}
      {quizStep < 4 ? (
        <>
          <Text style={styles.progress}>0{quizStep + 1} / 04</Text>
          {title([tx.q1, tx.q2, tx.q3, tx.q4][quizStep] ?? tx.q1)}
          <View style={styles.quizOptions}>
            {(quizAnswers[quizStep] ?? []).map((answer, i) => {
              const isChosen = selectedQuizOption === i;
              return (
                <Pressable
                  key={answer}
                  disabled={selectedQuizOption !== null}
                  onPress={() => {
                    setSelectedQuizOption(i);
                    setTimeout(() => {
                      setAnswers((a) => [...a.slice(0, quizStep), i]);
                      setQuizStep((s) => s + 1);
                      setSelectedQuizOption(null);
                    }, 260);
                  }}
                  style={({ pressed }) => [
                    styles.quizOption,
                    pressed && styles.quizOptionPressed,
                    isChosen && styles.quizOptionActive,
                  ]}
                >
                  <Text style={[styles.productName, isChosen && styles.quizOptionTextActive]}>
                    {answer}
                  </Text>
                  {isChosen ? (
                    <ActivityIndicator size="small" color={C.white} />
                  ) : (
                    <Feather name="arrow-right" size={18} color={C.gold} />
                  )}
                </Pressable>
              );
            })}
          </View>
        </>
      ) : (
        <>
          <Text style={styles.progress}>{tx.result}</Text>
          {finderProduct && productCards([finderProduct])}
          {button(
            tx.restart,
            () => {
              setAnswers([]);
              setQuizStep(0);
            },
            true,
          )}
        </>
      )}
    </View>
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <View style={styles.header}>
        <Pressable onPress={() => navigate("home")} style={styles.brand}>
          <Image source={ANABTAWI_LOGO} style={styles.headerLogo} resizeMode="contain" />
          <Text style={styles.brandName} numberOfLines={1}>
            Al-Anabtawi Sweets
          </Text>
        </Pressable>
        <View style={styles.headerActions}>
          <Pressable
            onPress={() => setLang("en")}
            style={[styles.language, lang === "en" && styles.languageActive]}
          >
            <Text style={styles.languageText}>EN</Text>
          </Pressable>
          <Pressable
            onPress={() => setLang("de")}
            style={[styles.language, lang === "de" && styles.languageActive]}
          >
            <Text style={styles.languageText}>DE</Text>
          </Pressable>
          <Pressable onPress={() => navigate("cart")} style={styles.cartHeader}>
            <Feather name="shopping-bag" size={17} color={C.brown} />
            <Text style={styles.cartHeaderText}>{money(total)}</Text>
            {cartCount > 0 && <Text style={styles.count}>{cartCount}</Text>}
          </Pressable>
        </View>
      </View>

      <ScrollView
        style={styles.page}
        contentContainerStyle={[
          styles.pageContent,
          { paddingBottom: 92 + Math.max(insets.bottom, 8) },
          tab === "account" && !session && styles.pageContentCentered,
        ]}
      >
        {tab === "home" && homeScreen()}
        {tab === "menu" && menuScreen()}
        {tab === "plate" && <CustomPlateView lang={lang} onAddPlateToCart={addCustomPlateToCart} />}
        {tab === "cart" && cartScreen()}
        {tab === "account" && accountScreen()}
        {tab === "admin" && <AdminView lang={lang} />}
        {tab === "employee" && <EmployeeView lang={lang} />}
        {tab === "accountant" && <AccountantView lang={lang} />}
        {tab === "driver" && <DriverView lang={lang} />}
        {tab === "finder" && finderScreen()}
        {!(tab === "account" && !session) && (
          <View style={styles.footer}>
            <Image source={ANABTAWI_LOGO_LIGHT} style={styles.footerLogo} resizeMode="contain" />
            <Text style={styles.footerTagline}>
              Al-Anabtawi Sweets — From Palestine to Berlin Since 1983.
            </Text>
            <Text style={styles.footerLabel}>Visit</Text>
            <Text style={styles.footerLink}>Facebook · AnabtawiSweets</Text>
            <Text style={styles.footerLabel}>WhatsApp</Text>
            <Text style={styles.footerLink}>+49 30 12345678</Text>
            <Text style={styles.footerLink}>+970 59 000 0000</Text>
          </View>
        )}
      </ScrollView>

      <BottomNavBar
        activeTab={tab}
        bottomInset={insets.bottom}
        cartCount={cartCount}
        extraTab={extraTab}
        labels={{
          home: tx.home,
          menu: tx.menu,
          plate: tx.plate,
          cart: tx.cart,
          account: tx.account,
          admin: tx.admin,
          employee: tx.employee,
          accountant: tx.accountant,
          driver: tx.driver,
        }}
        onSelect={navigate}
      />

      {/* Order Confirmation Popup Modal */}
      <Modal
        visible={orderConfirmPopupOpen}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isConfirmingOrder) setOrderConfirmPopupOpen(false);
        }}
      >
        <View style={styles.centerModalBackdrop}>
          <View style={styles.flyingAuthCard}>
            <Text style={styles.authTitle}>
              {lang === "en" ? "Confirm Your Order" : "Bestellung bestätigen"}
            </Text>
            <Text style={styles.authIntro}>
              {district} · {paymentMethod.toUpperCase()} · {money(checkedTotal)}
            </Text>
            <View style={styles.confirmSummaryBox}>
              {checkedCartItems.map((c) => (
                <Text key={c.id} style={styles.bodySmall}>
                  • {c.quantity}× {lang === "en" ? c.product.name : c.product.de} ({c.weight}) —{" "}
                  {money(c.price * c.quantity)}
                </Text>
              ))}
            </View>
            <Pressable
              disabled={isConfirmingOrder}
              onPress={() => {
                if (isConfirmingOrder) return;
                setIsConfirmingOrder(true);
                const snapshotItems = checkedCartItems.map((c) => ({
                  productId: c.product.id,
                  name: c.product.name,
                  weight: c.weight,
                  syrup: c.syrup,
                  quantity: c.quantity,
                  price: c.price,
                }));
                const snapshotTotal = checkedTotal;
                const remaining = cart.filter((c) => uncheckedCartIds.includes(c.id));
                const allBackendItems =
                  checkedCartItems.length > 0 &&
                  checkedCartItems.every(
                    (c) => !c.isCustomPlate && c.product.isFromBackend && Boolean(c.variantId),
                  );

                if (allBackendItems) {
                  void submitCheckoutToBackend({
                    customerName,
                    phone,
                    district,
                    villageDescription,
                    paymentMethod,
                    items: checkedCartItems.map((c) => ({
                      productId: c.product.id,
                      variantId: c.variantId!,
                      quantity: c.quantity,
                      syrup: c.syrup,
                    })),
                  })
                    .then((createdOrder) => {
                      setConfirmed(
                        createdOrder.orderNumber
                          ? `#${createdOrder.orderNumber}`
                          : createdOrder.id,
                      );
                      setCart(remaining);
                      setOrderConfirmPopupOpen(false);
                    })
                    .catch((error) => {
                      Alert.alert(
                        lang === "en" ? "Order failed" : "Bestellung fehlgeschlagen",
                        getApiErrorMessage(error),
                      );
                    })
                    .finally(() => {
                      setIsConfirmingOrder(false);
                    });
                  return;
                }

                setTimeout(() => {
                  const newId = placeOrder({
                    customerName,
                    phone,
                    district,
                    villageDescription,
                    paymentMethod,
                    items: snapshotItems,
                    total: snapshotTotal,
                  });
                  setConfirmed(newId);
                  setCart(remaining);
                  setIsConfirmingOrder(false);
                  setOrderConfirmPopupOpen(false);
                }, 1000);
              }}
              style={[styles.button, styles.filledButton, styles.authSubmitButton]}
            >
              {isConfirmingOrder ? (
                <ActivityIndicator size="small" color={C.white} />
              ) : (
                <Text style={[styles.buttonText, styles.filledButtonText]}>{tx.confirm}</Text>
              )}
            </Pressable>
            {!isConfirmingOrder &&
              button(
                lang === "en" ? "Cancel" : "Abbrechen",
                () => setOrderConfirmPopupOpen(false),
                false,
                styles.authSubmitButton,
              )}
          </View>
        </View>
      </Modal>

      {/* Flying User Info & Role Selection Modals */}
      <Modal
        visible={session !== null && accountModal !== "none"}
        transparent
        animationType="fade"
        onRequestClose={() => setAccountModal("none")}
      >
        <View style={styles.centerModalBackdrop}>
          {accountModal === "info" && session && (
            <View style={styles.flyingAuthCard}>
              <Pressable onPress={() => setAccountModal("none")} style={styles.close}>
                <Feather name="x" size={20} color={C.brown} />
              </Pressable>
              <View style={styles.profileTop}>
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{session.name.charAt(0).toUpperCase()}</Text>
                </View>
                <View style={styles.profileMeta}>
                  <Text style={styles.blockHeading}>{session.name}</Text>
                  <Text style={styles.bodySmall}>{session.email}</Text>
                  <View style={styles.rolePill}>
                    <Text style={styles.rolePillText}>{session.role.toUpperCase()}</Text>
                  </View>
                </View>
              </View>
              {extraTab &&
                button(
                  `${lang === "en" ? "Open" : "Öffnen"} ${tx[extraTab]}`,
                  () => {
                    setAccountModal("none");
                    navigate(extraTab);
                  },
                  true,
                  styles.authSubmitButton,
                )}
              {button(
                tx.logout,
                () => {
                  setAccountModal("none");
                  signOut();
                  navigate("account");
                },
                false,
                styles.authSubmitButton,
              )}
            </View>
          )}
        </View>
      </Modal>

      {/* Story Modal */}
      <Modal
        visible={storyOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setStoryOpen(false)}
      >
        <View style={styles.centerModalBackdrop}>
          <View style={styles.storyModalCard}>
            <Pressable onPress={() => setStoryOpen(false)} style={styles.close}>
              <Feather name="x" size={22} color={C.brown} />
            </Pressable>
            <View style={styles.logoPanel}>
              <Image source={ANABTAWI_LOGO} style={styles.logo} resizeMode="contain" />
            </View>
            <View style={styles.storyCopy}>
              {eyebrow(tx.story)}
              <Text style={styles.storyText}>{tx.storyText}</Text>
            </View>
          </View>
        </View>
      </Modal>

      {/* Order Reshipment Popup Modal */}
      <Modal
        visible={reshipOrder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => {
          if (!isSubmittingReship) setReshipOrder(null);
        }}
      >
        <View style={styles.centerModalBackdrop}>
          <View style={styles.flyingFeedbackCard}>
            <Pressable
              onPress={() => {
                if (!isSubmittingReship) setReshipOrder(null);
              }}
              style={styles.close}
            >
              <Feather name="x" size={20} color={C.brown} />
            </Pressable>
            <Text style={styles.authTitle}>
              {lang === "en" ? "Request Reshipment" : "Nachlieferung anfordern"}
            </Text>
            <Text style={styles.authIntro}>
              {reshipOrder ? `#${reshipOrder.id}` : ""} ·{" "}
              {lang === "en"
                ? "Select the issue with your delivered order"
                : "Wähle das Problem mit deiner Lieferung"}
            </Text>
            <View style={styles.reshipReasonList}>
              {RESHIP_REASONS.map((r) => {
                const active = reshipReason === r;
                return (
                  <Pressable
                    key={r}
                    onPress={() => setReshipReason(r)}
                    style={[styles.reshipReasonRow, active && styles.reshipReasonRowActive]}
                  >
                    <Text
                      style={[styles.reshipReasonText, active && styles.reshipReasonTextActive]}
                    >
                      {r}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <TextInput
              placeholder={lang === "en" ? "Extra details (optional)..." : "Weitere Details..."}
              value={reshipNote}
              onChangeText={setReshipNote}
              style={styles.input}
            />
            <Pressable
              disabled={isSubmittingReship}
              onPress={() => {
                if (!reshipOrder || isSubmittingReship) return;
                setIsSubmittingReship(true);
                const id = reshipOrder.id;
                const finalReason = reshipNote.trim()
                  ? `${reshipReason} (${reshipNote.trim()})`
                  : reshipReason;
                setTimeout(() => {
                  requestOrderReship(id, finalReason);
                  setIsSubmittingReship(false);
                  setReshipOrder(null);
                }, 1000);
              }}
              style={[styles.button, styles.filledButton, styles.authSubmitButton]}
            >
              {isSubmittingReship ? (
                <ActivityIndicator size="small" color={C.white} />
              ) : (
                <Text style={[styles.buttonText, styles.filledButtonText]}>
                  {lang === "en" ? "Submit Reshipment" : "Nachlieferung absenden"}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Flying Feedback Modal */}
      <Modal
        visible={feedbackOrder !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setFeedbackOrder(null)}
      >
        <View style={styles.centerModalBackdrop}>
          <View style={styles.flyingFeedbackCard}>
            <Pressable onPress={() => setFeedbackOrder(null)} style={styles.close}>
              <Feather name="x" size={20} color={C.brown} />
            </Pressable>
            <Text style={styles.authTitle}>
              {lang === "en" ? "Share your feedback" : "Dein Feedback"}
            </Text>
            <Text style={styles.authIntro}>
              {feedbackOrder ? `#${feedbackOrder.id}` : ""} · {feedbackRating} / 5 ★
            </Text>
            <View style={styles.starsRowCenter}>
              {[1, 2, 3, 4, 5].map((star) => (
                <Pressable
                  key={star}
                  onPress={() => setFeedbackRating(star)}
                  style={[
                    styles.starSelectPill,
                    feedbackRating === star && styles.starSelectPillActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.starSelectText,
                      feedbackRating === star && styles.starSelectTextActive,
                    ]}
                  >
                    {star} ★
                  </Text>
                </Pressable>
              ))}
            </View>
            <TextInput
              placeholder={
                lang === "en"
                  ? "Tell us about the sweets and delivery..."
                  : "Wie waren die Süßigkeiten und die Lieferung?"
              }
              value={feedbackText}
              onChangeText={setFeedbackText}
              multiline
              style={styles.feedbackInput}
            />
            <Pressable
              disabled={isSubmittingFeedback}
              onPress={() => {
                if (!feedbackOrder || isSubmittingFeedback) return;
                setIsSubmittingFeedback(true);
                const targetOrder = feedbackOrder;
                const ratingVal = feedbackRating;
                const textVal = feedbackText;
                if (targetOrder.isFromBackend && session?.isAuthenticated) {
                  void submitReviewToBackend(targetOrder.id, ratingVal, textVal)
                    .then(() => {
                      setFeedbackOrder(null);
                    })
                    .catch((error) => {
                      Alert.alert(
                        lang === "en" ? "Feedback failed" : "Feedback fehlgeschlagen",
                        getApiErrorMessage(error),
                      );
                    })
                    .finally(() => {
                      setIsSubmittingFeedback(false);
                    });
                  return;
                }
                setTimeout(() => {
                  submitOrderFeedback(targetOrder.id, ratingVal, textVal);
                  setIsSubmittingFeedback(false);
                  setFeedbackOrder(null);
                }, 1000);
              }}
              style={[styles.button, styles.filledButton, styles.authSubmitButton]}
            >
              {isSubmittingFeedback ? (
                <ActivityIndicator size="small" color={C.white} />
              ) : (
                <Text style={[styles.buttonText, styles.filledButtonText]}>
                  {lang === "en" ? "Submit Feedback" : "Feedback absenden"}
                </Text>
              )}
            </Pressable>
          </View>
        </View>
      </Modal>

      {/* Live Order Tracking Modal */}
      <Modal
        visible={trackingOrderId !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setTrackingOrderId(null)}
      >
        <View style={styles.centerModalBackdrop}>
          <View style={styles.flyingProductCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {(() => {
                const trackedOrder = orders.find((o) => o.id === trackingOrderId);
                if (!trackedOrder) {
                  return (
                    <View style={styles.modalContent}>
                      <Pressable onPress={() => setTrackingOrderId(null)} style={styles.close}>
                        <Feather name="x" size={20} color={C.brown} />
                      </Pressable>
                      <Text style={styles.authTitle}>
                        {lang === "en" ? "Order Tracking" : "Bestellverfolgung"}
                      </Text>
                      <Text style={styles.bodySmall}>#{trackingOrderId}</Text>
                    </View>
                  );
                }
                return (
                  <View style={styles.modalContent}>
                    <Pressable onPress={() => setTrackingOrderId(null)} style={styles.close}>
                      <Feather name="x" size={20} color={C.brown} />
                    </Pressable>
                    <Text style={styles.eyebrow}>
                      {lang === "en" ? "Live Order Tracking" : "Live-Bestellverfolgung"}
                    </Text>
                    <Text style={styles.blockHeading}>#{trackedOrder.id}</Text>
                    <Text style={styles.bodySmall}>
                      {trackedOrder.district} · {trackedOrder.villageDescription}
                    </Text>
                    <OrderTracker order={trackedOrder} lang={lang} />
                    <View style={styles.confirmSummaryBox}>
                      {trackedOrder.items.map((item, idx) => (
                        <Text key={`${item.productId}-${idx}`} style={styles.bodySmall}>
                          • {item.quantity}× {item.name} ({item.weight}) —{" "}
                          {money(item.price * item.quantity)}
                        </Text>
                      ))}
                      <Text style={styles.price}>
                        {tx.subtotal}: {money(trackedOrder.total)}
                      </Text>
                    </View>
                    {session?.isAuthenticated && (
                      <Pressable
                        disabled={isRefreshingTrack}
                        onPress={() => {
                          setIsRefreshingTrack(true);
                          void refreshOrders()
                            .catch(() => undefined)
                            .finally(() => setIsRefreshingTrack(false));
                        }}
                        style={[styles.button, styles.filledButton, styles.authSubmitButton]}
                      >
                        {isRefreshingTrack ? (
                          <ActivityIndicator size="small" color={C.white} />
                        ) : (
                          <Text style={[styles.buttonText, styles.filledButtonText]}>
                            {lang === "en" ? "Refresh Status" : "Status aktualisieren"}
                          </Text>
                        )}
                      </Pressable>
                    )}
                  </View>
                );
              })()}
            </ScrollView>
          </View>
        </View>
      </Modal>

      {/* Product Detail Flying Modal */}
      <Modal
        visible={selected !== null}
        transparent
        animationType="fade"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.centerModalBackdrop}>
          <View style={styles.flyingProductCard}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {selected && (
                <>
                  {imageSource(selected.image) ? (
                    <Image
                      source={imageSource(selected.image)!}
                      style={styles.modalImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <View style={[styles.modalImage, styles.imagePlaceholder]}>
                      <Feather name="image" size={36} color={C.gold} />
                    </View>
                  )}
                  <View style={styles.modalContent}>
                    <Pressable onPress={() => setSelected(null)} style={styles.close}>
                      <Feather name="x" size={22} color={C.brown} />
                    </Pressable>
                    <Text style={styles.productName}>
                      {lang === "en" ? selected.name : selected.de}
                    </Text>
                    <Text style={styles.body}>
                      {lang === "en" ? selected.description : selected.descriptionDe}
                    </Text>
                    <Text style={styles.fieldLabel}>{tx.weight}</Text>
                    {activeVariants
                      ? activeVariants.map((variant, i) => (
                          <Pressable
                            key={variant.id}
                            onPress={() => setWeight(i)}
                            style={[styles.selectOption, i === weight && styles.selectOptionActive]}
                          >
                            <Text style={styles.productName}>{variant.size}</Text>
                            <Text style={styles.price}>{money(variant.price)}</Text>
                          </Pressable>
                        ))
                      : WEIGHTS.map((w, i) => (
                          <Pressable
                            key={w}
                            onPress={() => setWeight(i)}
                            style={[styles.selectOption, i === weight && styles.selectOptionActive]}
                          >
                            <Text style={styles.productName}>{w}</Text>
                            <Text style={styles.price}>
                              {money(selected.pricesBySize[i] ?? 0)}
                            </Text>
                          </Pressable>
                        ))}
                    <Text style={styles.fieldLabel}>{tx.syrup}</Text>
                    {syrupOptions.map(([id, defaultLabel]) => {
                      const label =
                        id === "light" ? tx.light : id === "standard" ? tx.standard : tx.separate;
                      return (
                        <Pressable
                          key={id}
                          onPress={() => setSyrup(id)}
                          style={[styles.selectOption, syrup === id && styles.selectOptionActive]}
                        >
                          <Text style={styles.body}>{label ?? defaultLabel}</Text>
                          <Feather
                            name={syrup === id ? "check-circle" : "circle"}
                            size={18}
                            color={C.gold}
                          />
                        </Pressable>
                      );
                    })}
                    {button(`${tx.add} · ${money(chosenPrice)}`, () => addToCart(), true)}
                  </View>
                </>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const C = {
  sand: "#E8DEC8",
  cream: "#F3ECE0",
  brown: "#3B2314",
  gold: "#B88A3E",
  white: "#FFFFFF",
};
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.cream },
  header: {
    minHeight: 66,
    backgroundColor: C.white,
    paddingLeft: 12,
    paddingRight: 12,
    paddingVertical: 8,
    gap: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.sand,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 8, flexShrink: 1 },
  headerLogo: { width: 48, height: 42 },
  brandName: { color: C.brown, fontWeight: "700", fontSize: 15, flexShrink: 1 },
  headerActions: { flexDirection: "row", alignItems: "center", gap: 5 },
  language: { paddingVertical: 6, paddingHorizontal: 8, borderRadius: 16 },
  languageActive: { backgroundColor: C.gold },
  languageText: { color: C.brown, fontSize: 12, fontWeight: "700" },
  cartHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    marginLeft: 6,
    padding: 7,
    borderRadius: 20,
    backgroundColor: C.cream,
  },
  cartHeaderText: { color: C.brown, fontSize: 11, fontWeight: "700" },
  count: {
    color: C.white,
    backgroundColor: C.brown,
    overflow: "hidden",
    borderRadius: 12,
    paddingHorizontal: 5,
    fontSize: 11,
  },
  page: { flex: 1 },
  pageContent: { paddingBottom: 0 },
  pageContentCentered: { flexGrow: 1, justifyContent: "center" },
  hero: {
    minHeight: 400,
    justifyContent: "flex-end",
    overflow: "hidden",
    backgroundColor: C.brown,
  },
  heroTint: { ...StyleSheet.absoluteFill, backgroundColor: "rgba(59,35,20,0.68)" },
  heroContent: {
    paddingLeft: 14,
    paddingRight: 20,
    paddingTop: 34,
    paddingBottom: 28,
    gap: 10,
  },
  heroBrandRow: {
    alignItems: "flex-start",
    gap: 6,
  },
  heroLogo: {
    width: 96,
    height: 85,
    marginTop: -12,
    marginBottom: 4,
  },
  heroKicker: {
    color: C.sand,
    letterSpacing: 2,
    fontSize: 16,
    fontWeight: "700",
    marginTop: 4,
  },
  heroTitle: { color: C.white, fontSize: 32, fontWeight: "700", lineHeight: 36, maxWidth: 460 },
  heroSub: { color: C.cream, fontSize: 14, lineHeight: 20, maxWidth: 420 },
  section: {
    width: "100%",
    maxWidth: 1120,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingVertical: 28,
    gap: 20,
  },
  sectionNarrow: {
    width: "100%",
    maxWidth: 850,
    alignSelf: "center",
    paddingHorizontal: 18,
    paddingVertical: 30,
    gap: 18,
  },
  eyebrow: {
    color: C.gold,
    fontWeight: "700",
    letterSpacing: 2,
    fontSize: 11,
    textTransform: "uppercase",
    marginBottom: 8,
  },
  heading: { fontSize: 34, lineHeight: 39, color: C.brown, fontWeight: "700" },
  storyShortcut: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.sand,
    borderRadius: 22,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  storyShortcutIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.brown,
    alignItems: "center",
    justifyContent: "center",
  },
  storyShortcutTitle: { color: C.brown, fontSize: 17, fontWeight: "700" },
  centerModalBackdrop: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 18,
    backgroundColor: "rgba(59,35,20,0.55)",
  },
  storyModalCard: {
    width: "100%",
    maxWidth: 460,
    backgroundColor: C.white,
    borderRadius: 26,
    overflow: "hidden",
    paddingTop: 12,
  },
  logoPanel: {
    backgroundColor: C.sand,
    minHeight: 120,
    alignItems: "center",
    justifyContent: "center",
  },
  logo: { width: 140, height: 110 },
  storyCopy: { padding: 24 },
  storyText: { color: C.brown, fontSize: 21, lineHeight: 29, fontWeight: "600" },
  finderBanner: {
    backgroundColor: C.white,
    borderWidth: 2,
    borderColor: C.gold,
    borderRadius: 27,
    padding: 17,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  questionBadge: {
    width: 52,
    height: 52,
    backgroundColor: C.gold,
    borderRadius: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  questionMark: { color: C.white, fontSize: 23, fontWeight: "700" },
  finderText: { flex: 1, gap: 5 },
  finderTitle: { color: C.brown, fontSize: 21, fontWeight: "700" },
  body: { color: C.brown, fontSize: 15, lineHeight: 22 },
  sectionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 12,
    marginTop: 12,
  },
  sectionTitleCopy: {
    flex: 1,
    flexShrink: 1,
  },
  sectionHeading: {
    fontSize: 22,
    lineHeight: 26,
    color: C.brown,
    fontWeight: "700",
  },
  fixedMenuButton: {
    marginTop: 0,
    flexShrink: 0,
  },
  button: {
    alignSelf: "flex-start",
    borderWidth: 1,
    borderColor: `${C.gold}80`,
    backgroundColor: C.white,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 30,
    marginTop: 8,
  },
  filledButton: {
    backgroundColor: C.gold,
    borderColor: C.gold,
    paddingVertical: 14,
    paddingHorizontal: 22,
  },
  buttonText: { color: C.brown, fontWeight: "700", fontSize: 14 },
  filledButtonText: { color: C.white },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  horizontalCardsContent: { gap: 8, paddingVertical: 4 },
  productCard: {
    width: "48%",
    flexGrow: 1,
    flexBasis: 152,
    overflow: "hidden",
    borderRadius: 20,
    backgroundColor: C.white,
    borderColor: C.sand,
    borderWidth: 1,
    shadowColor: C.brown,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.06,
    shadowRadius: 8,
    elevation: 2,
  },
  productCardHorizontal: {
    width: 215,
    flexGrow: 0,
    flexBasis: "auto",
  },
  productImageWrap: {
    position: "relative",
    width: "100%",
    height: 155,
    backgroundColor: C.sand,
  },
  productImage: { width: "100%", height: "100%", backgroundColor: C.sand },
  veganBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "#2E6B42",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 12,
  },
  veganBadgeText: { color: C.white, fontSize: 10, fontWeight: "700", letterSpacing: 0.6 },
  productInfo: { padding: 12, gap: 5, flex: 1 },
  cardCategoryLabel: {
    color: C.gold,
    fontSize: 10,
    fontWeight: "700",
    letterSpacing: 0.8,
    textTransform: "uppercase",
  },
  cardAddRow: {
    marginTop: "auto",
    paddingTop: 8,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 8,
  },
  priceCol: { flex: 1, gap: 1 },
  sizeCountText: { color: C.brown, opacity: 0.55, fontSize: 11 },
  menuHeaderRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: 12,
  },
  menuHeaderCopy: { flex: 1 },
  menuRefreshBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.sand,
    alignItems: "center",
    justifyContent: "center",
  },
  menuSearchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: C.white,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: C.sand,
    paddingHorizontal: 13,
    height: 46,
    gap: 9,
  },
  menuSearchInput: {
    flex: 1,
    color: C.brown,
    fontSize: 14,
    paddingVertical: 0,
  },
  menuSearchClear: {
    padding: 4,
  },
  menuControlsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
    marginBottom: 4,
  },
  menuControlChip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    paddingVertical: 7,
    paddingHorizontal: 12,
    borderRadius: 18,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.sand,
  },
  menuControlChipVegan: {
    backgroundColor: "#2E6B42",
    borderColor: "#2E6B42",
  },
  menuControlText: { color: C.brown, fontSize: 12, fontWeight: "700" },
  menuControlTextActive: { color: C.white },
  menuCountText: {
    marginLeft: "auto",
    color: C.brown,
    opacity: 0.65,
    fontSize: 12,
    fontWeight: "600",
  },
  menuSectionsWrap: { gap: 18 },
  menuCategorySection: { gap: 10 },
  menuCategoryHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.sand,
    paddingBottom: 6,
  },
  menuCategoryTitle: { color: C.brown, fontSize: 17, fontWeight: "700" },
  menuCategoryCount: {
    color: C.gold,
    fontSize: 12,
    fontWeight: "700",
    backgroundColor: C.white,
    borderRadius: 12,
    paddingHorizontal: 9,
    paddingVertical: 2,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: C.sand,
  },
  cardAddButton: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: C.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  price: { color: C.gold, fontWeight: "700", fontSize: 14 },
  productName: { color: C.brown, fontWeight: "700", fontSize: 16, lineHeight: 21 },
  bodySmall: { color: C.brown, opacity: 0.7, fontSize: 12, lineHeight: 17 },
  filters: { gap: 8, paddingVertical: 8 },
  filterChip: {
    borderRadius: 22,
    paddingVertical: 9,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: `${C.gold}70`,
    backgroundColor: C.white,
  },
  activeChip: { backgroundColor: C.gold, borderColor: C.gold },
  filterText: { color: C.brown, fontWeight: "700", fontSize: 12 },
  activeChipText: { color: C.white },
  cardBlock: { backgroundColor: C.white, borderRadius: 25, padding: 22, gap: 12, marginTop: 6 },
  emptyCart: { alignItems: "center", paddingVertical: 44 },
  cartItem: {
    backgroundColor: C.white,
    padding: 14,
    borderRadius: 23,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  cartCheckBtn: { padding: 4 },
  disabledBtn: { opacity: 0.5 },
  confirmSummaryBox: {
    backgroundColor: C.cream,
    borderRadius: 14,
    padding: 12,
    gap: 4,
  },
  cartImage: { width: 92, height: 92, borderRadius: 18 },
  cartInfo: { flex: 1, gap: 5 },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  qtyButton: { paddingVertical: 5, paddingHorizontal: 11, marginTop: 0 },
  removeButton: { marginLeft: "auto", borderWidth: 0, paddingHorizontal: 3, marginTop: 0 },
  subtotal: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderTopWidth: 1,
    borderTopColor: C.gold,
    paddingTop: 14,
  },
  blockHeading: { color: C.brown, fontSize: 22, fontWeight: "700" },
  fieldLabel: {
    color: C.gold,
    fontSize: 12,
    textTransform: "uppercase",
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 8,
  },
  input: {
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.sand,
    borderRadius: 13,
    padding: 13,
    color: C.brown,
    fontSize: 15,
  },
  wrap: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  optionButton: { marginTop: 0, paddingVertical: 9, paddingHorizontal: 11 },
  activeChoice: { backgroundColor: C.gold, borderColor: C.gold },
  activeChoiceText: { color: C.white },
  profileTop: { flexDirection: "row", alignItems: "center", gap: 14 },
  profileMeta: { flex: 1, gap: 4 },
  rolePill: {
    alignSelf: "flex-start",
    backgroundColor: C.cream,
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  rolePillText: { color: C.brown, fontSize: 11, fontWeight: "700" },
  orderHistoryItem: {
    backgroundColor: C.cream,
    borderRadius: 16,
    padding: 12,
    gap: 6,
  },
  orderHistoryTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  ratePrompt: {
    marginTop: 6,
    backgroundColor: C.white,
    borderRadius: 12,
    padding: 10,
    gap: 8,
    borderWidth: 1,
    borderColor: C.gold,
  },
  ratePromptTitle: { color: C.brown, fontWeight: "700", fontSize: 13 },
  starsRow: { flexDirection: "row", gap: 6 },
  starButton: {
    flex: 1,
    backgroundColor: C.cream,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: "center",
  },
  starButtonText: { color: C.brown, fontWeight: "700", fontSize: 12 },
  savedFeedback: { marginTop: 4, gap: 2 },
  savedStars: { color: C.gold, fontSize: 14, fontWeight: "700" },
  reshipBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: C.white,
    borderWidth: 1,
    borderColor: C.gold,
    borderRadius: 14,
    paddingVertical: 8,
    marginTop: 4,
  },
  reshipBtnText: { color: C.brown, fontSize: 12, fontWeight: "700" },
  reshipBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: C.sand,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 4,
  },
  reshipBadgeText: { flex: 1, color: C.brown, fontSize: 11, fontWeight: "700" },
  reshipReasonList: { gap: 6 },
  reshipReasonRow: { backgroundColor: C.cream, borderRadius: 12, padding: 11 },
  reshipReasonRowActive: { backgroundColor: C.brown },
  reshipReasonText: { color: C.brown, fontSize: 13, fontWeight: "700" },
  reshipReasonTextActive: { color: C.white },
  authCenterWrap: {
    flex: 1,
    width: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 18,
    paddingVertical: 24,
  },
  flyingAuthCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: C.white,
    borderRadius: 28,
    padding: 24,
    gap: 10,
    borderWidth: 1,
    borderColor: C.sand,
    shadowColor: C.brown,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.14,
    shadowRadius: 24,
    elevation: 8,
  },
  flyingFeedbackCard: {
    width: "100%",
    maxWidth: 420,
    backgroundColor: C.white,
    borderRadius: 28,
    padding: 22,
    gap: 12,
    shadowColor: C.brown,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.18,
    shadowRadius: 24,
    elevation: 10,
  },
  starsRowCenter: { flexDirection: "row", justifyContent: "center", gap: 8 },
  starSelectPill: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 14,
    backgroundColor: C.cream,
  },
  starSelectPillActive: { backgroundColor: C.gold },
  starSelectText: { color: C.brown, fontWeight: "700", fontSize: 13 },
  starSelectTextActive: { color: C.white },
  feedbackInput: {
    backgroundColor: C.cream,
    borderRadius: 14,
    padding: 12,
    minHeight: 86,
    color: C.brown,
    textAlignVertical: "top",
  },
  authHeaderCenter: {
    alignItems: "center",
    marginBottom: 6,
  },
  authTitle: {
    fontSize: 28,
    lineHeight: 33,
    color: C.brown,
    fontWeight: "700",
    textAlign: "center",
  },
  authIntro: {
    color: C.brown,
    fontSize: 14,
    lineHeight: 20,
    textAlign: "center",
    opacity: 0.8,
    marginTop: 4,
  },
  authSubmitButton: {
    alignSelf: "stretch",
    alignItems: "center",
    marginTop: 12,
  },
  authSwitchWrap: {
    alignSelf: "center",
  },
  quickTestBox: {
    marginTop: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: C.sand,
    gap: 8,
  },
  quickTestLabel: {
    color: C.brown,
    fontSize: 11,
    fontWeight: "700",
    textAlign: "center",
    opacity: 0.7,
    textTransform: "uppercase",
  },
  quickTestRow: { flexDirection: "row", justifyContent: "center", flexWrap: "wrap", gap: 6 },
  quickTestChip: {
    backgroundColor: C.cream,
    borderRadius: 14,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  quickTestChipText: {
    color: C.brown,
    fontSize: 12,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 32,
    backgroundColor: C.gold,
    justifyContent: "center",
    alignItems: "center",
  },
  avatarText: { color: C.white, fontSize: 28, fontWeight: "700" },
  userNameOnlyCard: {
    backgroundColor: C.white,
    borderRadius: 22,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    borderWidth: 1,
    borderColor: C.sand,
  },
  avatarSmall: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: C.gold,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarSmallText: { color: C.white, fontSize: 18, fontWeight: "700" },
  userNameOnlyText: { flex: 1, color: C.brown, fontSize: 18, fontWeight: "700" },
  roleOptionLabel: {
    color: C.brown,
    fontSize: 15,
    fontWeight: "700",
    textTransform: "capitalize",
  },
  linkText: { color: C.gold, fontWeight: "700", textDecorationLine: "underline", marginTop: 10 },
  progress: { color: C.gold, textTransform: "uppercase", letterSpacing: 2, fontWeight: "700" },
  quizOptions: { gap: 10 },
  quizOption: {
    backgroundColor: C.white,
    borderColor: C.sand,
    borderWidth: 1,
    borderRadius: 18,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  footer: { backgroundColor: C.brown, padding: 26, gap: 8, marginTop: 22 },
  footerLogo: { width: 108, height: 95 },
  footerTagline: { color: C.sand, lineHeight: 21, fontSize: 14, marginVertical: 5 },
  footerLabel: {
    color: C.gold,
    textTransform: "uppercase",
    fontWeight: "700",
    letterSpacing: 1,
    marginTop: 7,
  },
  footerLink: { color: C.cream, textDecorationLine: "underline" },
  modalBackdrop: { flex: 1, justifyContent: "flex-end", backgroundColor: "rgba(59,35,20,0.55)" },
  sheet: {
    maxHeight: "90%",
    backgroundColor: C.cream,
    borderTopLeftRadius: 29,
    borderTopRightRadius: 29,
    overflow: "hidden",
  },
  modalImage: { width: "100%", height: 235 },
  modalContent: { padding: 20, gap: 11 },
  close: { alignSelf: "flex-end", padding: 8, backgroundColor: C.white, borderRadius: 20 },
  selectOption: {
    backgroundColor: C.white,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: C.sand,
    padding: 13,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  selectOptionActive: { borderColor: C.gold, borderWidth: 2 },
  imagePlaceholder: {
    backgroundColor: C.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  authDividerRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginVertical: 4,
  },
  authDividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: C.sand,
  },
  authDividerText: {
    fontSize: 11,
    fontWeight: "600",
    letterSpacing: 1,
    color: C.brown,
    opacity: 0.55,
  },
  googleButton: {
    backgroundColor: C.white,
    borderColor: C.sand,
    borderWidth: 1,
  },
  googleButtonInner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  googleButtonText: {
    color: C.brown,
    fontSize: 14,
    fontWeight: "600",
  },
  flyingProductCard: {
    width: "100%",
    maxWidth: 440,
    maxHeight: "86%",
    backgroundColor: C.cream,
    borderRadius: 28,
    overflow: "hidden",
    shadowColor: C.brown,
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.2,
    shadowRadius: 24,
    elevation: 10,
  },
  trackLiveBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    backgroundColor: C.brown,
    borderRadius: 14,
    paddingVertical: 8,
    marginTop: 4,
  },
  trackLiveBtnText: { color: C.white, fontSize: 12, fontWeight: "700" },
  quizOptionPressed: {
    backgroundColor: C.sand,
    transform: [{ scale: 0.98 }],
  },
  quizOptionActive: {
    backgroundColor: C.gold,
    borderColor: C.gold,
  },
  quizOptionTextActive: {
    color: C.white,
  },
});
