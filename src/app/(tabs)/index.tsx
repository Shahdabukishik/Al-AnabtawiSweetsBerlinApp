import { Feather } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import {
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

type Lang = "en" | "de";
type Tab = "home" | "menu" | "cart" | "account" | "admin" | "finder";
type Category = "hot" | "room" | "cold" | "baklava" | "maamoul" | "cakes" | "custom";
type Product = {
  id: string;
  name: string;
  de: string;
  description: string;
  descriptionDe: string;
  category: Category;
  price: number;
  image: string;
  vegan: boolean;
};
type CartItem = {
  product: Product;
  weight: string;
  syrup: string;
  price: number;
  quantity: number;
};

const PREVIEW =
  "https://app-c6yk4k4xzt7a55776pkrtkmtjql5wv5fv5v3x42nikgmbg7oo66a.makeproxy-c.figma.site";
const products: Product[] = [
  {
    id: "kunafa",
    name: "Hot Nabulsi Kunafa",
    de: "Heiße Nabulsi-Kunafa",
    description: "Crisp kataifi pastry, warm sweet cheese and roasted pistachio.",
    descriptionDe: "Knuspriger Kadaifi-Teig, warmer süßer Käse und geröstete Pistazien.",
    category: "hot",
    price: 3.5,
    image: "kunafa.jpg",
    vegan: false,
  },
  {
    id: "baklava",
    name: "Pistachio Baklava Squares",
    de: "Pistazien-Baklava",
    description: "Hand-layered phyllo, premium pistachios and aromatic blossom syrup.",
    descriptionDe: "Handgeschichteter Filoteig, feine Pistazien und aromatischer Blütensirup.",
    category: "baklava",
    price: 3.5,
    image: "baklava.jpg",
    vegan: true,
  },
  {
    id: "mabroumeh",
    name: "Rolled Pistachio Mabroumeh",
    de: "Pistazien-Mabroumeh",
    description: "Golden shredded pastry rolled tightly around whole pistachios.",
    descriptionDe: "Goldener Fadenteig, eng um ganze Pistazien gerollt.",
    category: "baklava",
    price: 3.5,
    image: "mabroumeh.jpg",
    vegan: true,
  },
  {
    id: "cashew",
    name: "Crispy Cashew Fingers",
    de: "Knusprige Cashew-Finger",
    description: "Delicate crisp pastry fingers with a generous roasted cashew filling.",
    descriptionDe:
      "Zarte knusprige Teigfinger mit einer großzügigen Füllung aus gerösteten Cashews.",
    category: "baklava",
    price: 3.5,
    image: "cashew.jpg",
    vegan: true,
  },
  {
    id: "barazek",
    name: "Sesame & Pistachio Barazek Cookies",
    de: "Barazek mit Sesam und Pistazien",
    description: "Crisp sesame cookies topped with roasted pistachios.",
    descriptionDe: "Knusprige Sesamkekse mit gerösteten Pistazien.",
    category: "maamoul",
    price: 3.5,
    image: "barazek.jpg",
    vegan: true,
  },
  {
    id: "date-maamoul",
    name: "Palestinian Date-Filled Maamoul",
    de: "Palästinensisches Dattel-Maamoul",
    description: "Hand-pressed semolina cookies filled with naturally sweet date paste.",
    descriptionDe: "Handgepresste Grießkekse mit natürlich süßer Dattelfüllung.",
    category: "maamoul",
    price: 3.5,
    image: "date-maamoul.jpg",
    vegan: true,
  },
  {
    id: "walnut-maamoul",
    name: "Walnut Maamoul",
    de: "Walnuss-Maamoul",
    description: "Tender molded semolina pastry with spiced roasted walnuts.",
    descriptionDe: "Zartes geformtes Grießgebäck mit gewürzten gerösteten Walnüssen.",
    category: "maamoul",
    price: 3.5,
    image: "walnut-maamoul.jpg",
    vegan: true,
  },
  {
    id: "gift-tin",
    name: "Luxury Assorted Oriental Gift Tin",
    de: "Luxuriöse orientalische Geschenkdose",
    description: "A premium selection of baklava, maamoul and pistachio specialities.",
    descriptionDe: "Eine Premiumauswahl aus Baklava, Maamoul und Pistazienspezialitäten.",
    category: "room",
    price: 3.5,
    image: "gift-tin.jpg",
    vegan: false,
  },
  {
    id: "pistachio-cake",
    name: "Pistachio Cream Cake",
    de: "Pistaziencremetorte",
    description: "Silky pistachio cream, tender sponge and a crown of roasted nuts.",
    descriptionDe: "Seidige Pistaziencreme, zarter Biskuit und geröstete Nüsse.",
    category: "cakes",
    price: 3.5,
    image: "pistachio-cake.jpg",
    vegan: false,
  },
  {
    id: "chocolate-cake",
    name: "Rich Chocolate Ganache Cake",
    de: "Schokoladen-Ganache-Torte",
    description: "Deep cocoa sponge layered with glossy, rich chocolate ganache.",
    descriptionDe: "Intensiver Kakaobiskuit mit glänzender, reichhaltiger Ganache.",
    category: "cakes",
    price: 3.5,
    image: "chocolate-cake.jpg",
    vegan: false,
  },
  {
    id: "custom-cake",
    name: "Custom Celebration & Occasion Cake",
    de: "Individuelle Fest- & Anlass-Torte",
    description: "A made-to-order centrepiece tailored to your celebration and flavour wishes.",
    descriptionDe: "Eine individuelle Torte nach deinen Fest- und Geschmackswünschen.",
    category: "custom",
    price: 3.5,
    image: "custom-cake.jpg",
    vegan: false,
  },
];

const translations = {
  en: {
    home: "Home",
    menu: "Menu",
    cart: "Cart",
    account: "Account",
    admin: "Admin Panel",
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
    address: "Street address",
    district: "Berlin district",
    payment: "Payment method",
    cash: "Cash",
    card: "Card on delivery",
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
    operations: "Berlin operations",
    liveOrders: "Live orders",
    sales: "Total sales",
    active: "Active orders",
    catalog: "Product availability & pricing",
    available: "Available",
    unavailable: "Unavailable",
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
    cart: "Warenkorb",
    account: "Konto",
    admin: "Adminbereich",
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
    address: "Straße und Hausnummer",
    district: "Berliner Bezirk",
    payment: "Zahlungsart",
    cash: "Barzahlung",
    card: "Kartenzahlung bei Lieferung",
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
    operations: "Berlin Betrieb",
    liveOrders: "Live-Bestellungen",
    sales: "Gesamtumsatz",
    active: "Aktive Bestellungen",
    catalog: "Verfügbarkeit & Preise",
    available: "Verfügbar",
    unavailable: "Nicht verfügbar",
    q1: "Wie genießt du dein Dessert am liebsten?",
    q2: "Welches Geschmacksprofil begeistert dich?",
    q3: "Wie süß magst du deine Leckereien?",
    q4: "Hast du besondere Ernährungswünsche?",
    restart: "Neu starten",
    result: "Deine perfekte Empfehlung",
  },
} as const;
const weights = [
  "½ oz · نص أوقية · ~100g",
  "1 oz · أوقية · ~200g",
  "0.5 kg · نص كيلو",
  "1.0 kg · كيلو",
  "1.5 kg · كيلو ونص",
];
const weightPrices = [3.5, 6.5, 15, 28, 40];
const categoryOrder: ("all" | Category)[] = [
  "all",
  "hot",
  "room",
  "cold",
  "baklava",
  "maamoul",
  "cakes",
  "custom",
];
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
const districts = [
  "Neukölln / Sonnenallee",
  "Kreuzberg",
  "Mitte",
  "Charlottenburg",
  "Prenzlauer Berg",
  "Friedrichshain",
];
const money = (price: number) => `€ ${price.toFixed(2)}`;

export default function Storefront() {
  const insets = useSafeAreaInsets();
  const [lang, setLang] = useState<Lang>("en");
  const [tab, setTab] = useState<Tab>("home");
  const [filter, setFilter] = useState<"all" | Category>("all");
  const [selected, setSelected] = useState<Product | null>(null);
  const [storyOpen, setStoryOpen] = useState(false);
  const [weight, setWeight] = useState(0);
  const [syrup, setSyrup] = useState("standard");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [quizStep, setQuizStep] = useState(0);
  const [answers, setAnswers] = useState<number[]>([]);
  const [confirmed, setConfirmed] = useState<string | null>(null);
  const [authMode, setAuthMode] = useState<"signIn" | "signUp">("signIn");
  const [user, setUser] = useState<string | null>(null);
  const [email, setEmail] = useState("");
  const [prices, setPrices] = useState<Record<string, number>>({});
  const tx = translations[lang];
  const visibleProducts = useMemo(
    () => products.filter((p) => filter === "all" || p.category === filter),
    [filter],
  );
  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const finderProduct =
    answers[1] === 0
      ? products[0]
      : answers[1] === 1
        ? products[1]
        : answers[1] === 2
          ? products[5]
          : products[8];
  const chosenWeight = weights[weight] ?? weights[0]!;
  const chosenPrice = weightPrices[weight] ?? weightPrices[0]!;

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
    const itemKey = `${product.id}:${weight}:${syrup}`;
    setCart((current) => {
      const existing = current.find(
        (item) => `${item.product.id}:${weights.indexOf(item.weight)}:${item.syrup}` === itemKey,
      );
      if (existing)
        return current.map((item) =>
          `${item.product.id}:${weights.indexOf(item.weight)}:${item.syrup}` === itemKey
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      return [
        ...current,
        { product, weight: chosenWeight, syrup, price: chosenPrice, quantity: 1 },
      ];
    });
    setSelected(null);
    navigate("cart");
  };

  const button = (label: string, action: () => void, filled = false, style?: object) => (
    <Pressable onPress={action} style={[styles.button, filled && styles.filledButton, style]}>
      <Text style={[styles.buttonText, filled && styles.filledButtonText]}>{label}</Text>
    </Pressable>
  );
  const title = (text: string) => <Text style={styles.heading}>{text}</Text>;
  const eyebrow = (text: string) => <Text style={styles.eyebrow}>{text}</Text>;
  const imageSource = (file: string) => ({ uri: `${PREVIEW}/assets/products/${file}` });

  const productCards = (items: Product[]) => (
    <View style={styles.grid}>
      {items.map((p) => (
        <View key={p.id} style={styles.productCard}>
          <Image source={imageSource(p.image)} style={styles.productImage} resizeMode="cover" />
          <View style={styles.productInfo}>
            <Text style={styles.productName}>{lang === "en" ? p.name : p.de}</Text>
            <Text style={styles.bodySmall}>{lang === "en" ? p.description : p.descriptionDe}</Text>
            <View style={styles.cardAddRow}>
              <Text style={styles.price}>
                {tx ? (lang === "en" ? "from " : "ab ") : ""}
                {money(prices[p.id] ?? p.price)}
              </Text>
              <Pressable onPress={() => openProduct(p)} style={styles.cardAddButton}>
                <Feather name="plus" size={18} color={C.white} />
              </Pressable>
            </View>
          </View>
        </View>
      ))}
    </View>
  );

  const homeScreen = () => (
    <>
      <View style={styles.hero}>
        <Image
          source={imageSource("kunafa.jpg")}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
        />
        <View style={styles.heroTint} />
        <View style={styles.heroContent}>
          <Text style={styles.heroKicker}>حلويات العنبتاوي · Berlin</Text>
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
        {productCards(products.slice(0, 4))}
      </View>
    </>
  );

  const menuScreen = () => (
    <View style={styles.section}>
      {eyebrow("Oriental patisserie · Berlin")}
      {title(tx.explore)}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.filters}
      >
        {categoryOrder.map((cat) => (
          <Pressable
            key={cat}
            onPress={() => setFilter(cat)}
            style={[styles.filterChip, filter === cat && styles.activeChip]}
          >
            <Text style={[styles.filterText, filter === cat && styles.activeChipText]}>
              {tx[cat]}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      {productCards(visibleProducts)}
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
          {button(tx.continue, () => navigate("menu"), true)}
        </View>
      ) : cart.length === 0 ? (
        <View style={[styles.cardBlock, styles.emptyCart]}>
          <Text style={styles.storyText}>{tx.empty}</Text>
          {button(tx.explore, () => navigate("menu"), true)}
        </View>
      ) : (
        <>
          {cart.map((item) => (
            <View key={`${item.product.id}-${item.weight}-${item.syrup}`} style={styles.cartItem}>
              <Image source={imageSource(item.product.image)} style={styles.cartImage} />
              <View style={styles.cartInfo}>
                <Text style={styles.productName}>
                  {lang === "en" ? item.product.name : item.product.de}
                </Text>
                <Text style={styles.bodySmall}>
                  {item.weight} · {item.syrup}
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
          ))}
          <View style={styles.subtotal}>
            <Text style={styles.productName}>{tx.subtotal}</Text>
            <Text style={styles.heading}>{money(total)}</Text>
          </View>
          <View style={styles.cardBlock}>
            <Text style={styles.blockHeading}>{tx.checkout}</Text>
            <Field label={tx.name} />
            <Field label={tx.mobile} keyboardType="phone-pad" />
            <Field label={tx.address} />
            <Text style={styles.fieldLabel}>{tx.district}</Text>
            <View style={styles.wrap}>
              {districts.map((d) => button(d, () => {}, false, styles.optionButton))}
            </View>
            <Text style={styles.fieldLabel}>{tx.payment}</Text>
            <View style={styles.wrap}>
              {button(tx.cash, () => {}, false, styles.optionButton)}
              {button(tx.card, () => {}, false, styles.optionButton)}
            </View>
            {button(
              tx.confirm,
              () => {
                setConfirmed(`ANB-2026-${Math.floor(1000 + Math.random() * 9000)}`);
                setCart([]);
              },
              true,
            )}
          </View>
        </>
      )}
    </View>
  );

  const accountScreen = () => {
    if (user) {
      return (
        <View style={styles.sectionNarrow}>
          {eyebrow(tx.account)}
          {title(tx.profile)}
          <View style={styles.accountGrid}>
            <View style={styles.cardBlock}>
              <View style={styles.avatar}>
                <Text style={styles.avatarText}>{user.charAt(0).toUpperCase()}</Text>
              </View>
              <Text style={styles.blockHeading}>{user}</Text>
              <Text style={styles.body}>{tx.intro}</Text>
              <Text style={styles.fieldLabel}>{tx.history}</Text>
              <Text style={styles.bodySmall}>{tx.empty}</Text>
              {button(tx.logout, () => setUser(null))}
            </View>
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
          <TextInput placeholder={tx.password} secureTextEntry style={styles.input} />
          {button(
            authMode === "signIn" ? tx.signIn : tx.signUp,
            () => email.trim() && setUser(email.trim()),
            true,
            styles.authSubmitButton,
          )}
          <Pressable
            onPress={() => setAuthMode((m) => (m === "signIn" ? "signUp" : "signIn"))}
            style={styles.authSwitchWrap}
          >
            <Text style={styles.linkText}>{authMode === "signIn" ? tx.signUp : tx.signIn}</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  const adminScreen = () => (
    <View style={styles.sectionNarrow}>
      {eyebrow("Al-Anabtawi · Berlin")}
      {title(tx.operations)}
      <View style={styles.metricRow}>
        {[
          { label: tx.liveOrders, value: "0" },
          { label: tx.sales, value: money(0) },
          { label: tx.active, value: "0" },
        ].map(({ label, value }) => (
          <View key={label} style={styles.metric}>
            <Text style={styles.metricLabel}>{label}</Text>
            <Text style={styles.metricValue}>{value}</Text>
          </View>
        ))}
      </View>
      <View style={styles.cardBlock}>
        <Text style={styles.blockHeading}>{tx.liveOrders}</Text>
        <Text style={styles.body}>
          {lang === "en" ? "No orders yet." : "Noch keine Bestellungen."}
        </Text>
      </View>
      <View style={styles.cardBlock}>
        <Text style={styles.blockHeading}>{tx.catalog}</Text>
        {products.map((p) => (
          <View key={p.id} style={styles.adminProduct}>
            <Image source={imageSource(p.image)} style={styles.adminImage} />
            <View style={styles.adminMeta}>
              <Text style={styles.productName}>{lang === "en" ? p.name : p.de}</Text>
              <TextInput
                defaultValue={String(prices[p.id] ?? p.price)}
                keyboardType="decimal-pad"
                onEndEditing={(e) =>
                  setPrices((x) => ({ ...x, [p.id]: Number(e.nativeEvent.text) }))
                }
                style={styles.priceInput}
              />
            </View>
            <Pressable
              onPress={() =>
                setPrices((x) => ({
                  ...x,
                  [`${p.id}-unavailable`]: x[`${p.id}-unavailable`] ? 0 : 1,
                }))
              }
              style={[
                styles.availability,
                prices[`${p.id}-unavailable`] ? styles.unavailable : null,
              ]}
            >
              <Text style={styles.availabilityText}>
                {prices[`${p.id}-unavailable`] ? tx.unavailable : tx.available}
              </Text>
            </Pressable>
          </View>
        ))}
      </View>
    </View>
  );

  const finderScreen = () => (
    <View style={styles.sectionNarrow}>
      {eyebrow("Sweet Finder")}
      {quizStep < 4 ? (
        <>
          <Text style={styles.progress}>0{quizStep + 1} / 04</Text>
          {title([tx.q1, tx.q2, tx.q3, tx.q4][quizStep] ?? tx.q1)}
          <View style={styles.quizOptions}>
            {(quizAnswers[quizStep] ?? []).map((answer, i) => (
              <Pressable
                key={answer}
                onPress={() => {
                  setAnswers((a) => [...a.slice(0, quizStep), i]);
                  setQuizStep((s) => s + 1);
                }}
                style={styles.quizOption}
              >
                <Text style={styles.productName}>{answer}</Text>
                <Feather name="arrow-right" size={18} color={C.gold} />
              </Pressable>
            ))}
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
          <Image
            source={{ uri: `${PREVIEW}/assets/anabtawi-logo.png` }}
            style={styles.headerLogo}
            resizeMode="contain"
          />
          <Text style={styles.brandName}>Al-Anabtawi Sweets</Text>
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
          tab === "account" && !user && styles.pageContentCentered,
        ]}
      >
        {tab === "home" && homeScreen()}
        {tab === "menu" && menuScreen()}
        {tab === "cart" && cartScreen()}
        {tab === "account" && accountScreen()}
        {tab === "admin" && adminScreen()}
        {tab === "finder" && finderScreen()}
        {!(tab === "account" && !user) && (
          <View style={styles.footer}>
            <Image
              source={{ uri: `${PREVIEW}/assets/anabtawi-logo.png` }}
              style={styles.footerLogo}
              resizeMode="contain"
            />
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
        labels={{
          home: tx.home,
          menu: tx.menu,
          cart: tx.cart,
          account: tx.account,
        }}
        onSelect={navigate}
      />
      <Modal
        visible={storyOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setStoryOpen(false)}
      >
        <View style={styles.storyModalBackdrop}>
          <View style={styles.storyModalCard}>
            <Pressable onPress={() => setStoryOpen(false)} style={styles.close}>
              <Feather name="x" size={22} color={C.brown} />
            </Pressable>
            <View style={styles.logoPanel}>
              <Image
                source={{ uri: `${PREVIEW}/assets/anabtawi-logo.png` }}
                style={styles.logo}
                resizeMode="contain"
              />
            </View>
            <View style={styles.storyCopy}>
              {eyebrow(tx.story)}
              <Text style={styles.storyText}>{tx.storyText}</Text>
            </View>
          </View>
        </View>
      </Modal>
      <Modal
        visible={selected !== null}
        transparent
        animationType="slide"
        onRequestClose={() => setSelected(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.sheet}>
            <ScrollView showsVerticalScrollIndicator={false}>
              {selected && (
                <>
                  <Image
                    source={imageSource(selected.image)}
                    style={styles.modalImage}
                    resizeMode="cover"
                  />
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
                    {weights.map((w, i) => (
                      <Pressable
                        key={w}
                        onPress={() => setWeight(i)}
                        style={[styles.selectOption, i === weight && styles.selectOptionActive]}
                      >
                        <Text style={styles.productName}>{w}</Text>
                        <Text style={styles.price}>{money(weightPrices[i] ?? 0)}</Text>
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

function Field({ label, keyboardType }: { label: string; keyboardType?: "default" | "phone-pad" }) {
  return (
    <>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        placeholder={label}
        keyboardType={keyboardType ?? "default"}
        style={styles.input}
      />
    </>
  );
}

const C = {
  sand: "#E8DEC8",
  cream: "#F3ECE0",
  brown: "#3B2314",
  gold: "#B88A3E",
  bronze: "#C59B27",
  white: "#FFFFFF",
};
const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: C.cream },
  header: {
    minHeight: 66,
    backgroundColor: C.white,
    paddingLeft: 4,
    paddingRight: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderBottomWidth: 1,
    borderBottomColor: C.sand,
  },
  brand: { flexDirection: "row", alignItems: "center", gap: 7, flexShrink: 1 },
  headerLogo: { width: 40, height: 40 },
  brandName: { color: C.brown, fontWeight: "700", fontSize: 15 },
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
  storyModalBackdrop: {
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
  storyCard: {
    backgroundColor: C.white,
    borderRadius: 25,
    overflow: "hidden",
    shadowColor: C.brown,
    shadowOpacity: 0.08,
    shadowRadius: 24,
    elevation: 2,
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
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 14 },
  productCard: {
    width: "48%",
    flexGrow: 1,
    flexBasis: 150,
    overflow: "hidden",
    borderRadius: 22,
    backgroundColor: C.white,
    borderColor: C.sand,
    borderWidth: 1,
  },
  productImage: { width: "100%", height: 150, backgroundColor: C.sand },
  productInfo: { padding: 14, gap: 6, flex: 1 },
  cardAddRow: {
    marginTop: "auto",
    paddingTop: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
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
  veganFilter: { alignSelf: "flex-start", marginBottom: 3 },
  sectionNarrow2: { maxWidth: 850 },
  cardBlock: { backgroundColor: C.white, borderRadius: 25, padding: 22, gap: 12, marginTop: 6 },
  emptyCart: { alignItems: "center", paddingVertical: 44 },
  cartItem: {
    backgroundColor: C.white,
    padding: 14,
    borderRadius: 23,
    flexDirection: "row",
    gap: 14,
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
  blockHeading: { color: C.brown, fontSize: 25, fontWeight: "700" },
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
  accountGrid: { flexDirection: "row", flexWrap: "wrap" },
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
  authHeaderCenter: {
    alignItems: "center",
    marginBottom: 6,
  },
  authTitle: {
    fontSize: 30,
    lineHeight: 35,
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
    marginTop: 6,
  },
  authSubmitButton: {
    alignSelf: "stretch",
    alignItems: "center",
    marginTop: 12,
  },
  authSwitchWrap: {
    alignSelf: "center",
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
  linkText: { color: C.gold, fontWeight: "700", textDecorationLine: "underline", marginTop: 10 },
  metricRow: { flexDirection: "row", gap: 9 },
  metric: { flex: 1, backgroundColor: C.brown, borderRadius: 20, padding: 14 },
  metricLabel: { color: C.sand, fontSize: 10, textTransform: "uppercase", letterSpacing: 1 },
  metricValue: { color: C.white, fontSize: 25, fontWeight: "700", marginTop: 8 },
  adminProduct: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    padding: 9,
    borderWidth: 1,
    borderColor: C.sand,
    borderRadius: 17,
    marginTop: 8,
  },
  adminImage: { width: 48, height: 48, borderRadius: 12 },
  adminMeta: { flex: 1, gap: 4 },
  priceInput: {
    width: 80,
    borderWidth: 1,
    borderColor: C.gold,
    borderRadius: 8,
    padding: 5,
    color: C.brown,
  },
  availability: {
    backgroundColor: C.gold,
    borderRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  unavailable: { backgroundColor: C.sand },
  availabilityText: { color: C.white, fontSize: 10, fontWeight: "700" },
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
  footerLogo: { width: 120, height: 82, backgroundColor: C.cream, borderRadius: 12, padding: 7 },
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
});
