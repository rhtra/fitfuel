import React, { useMemo, useState } from "react";
import {
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  View,
  ScrollView,
  TextInput,
  Image,
  Pressable,
  Alert,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import CoachingScreen from "./src/features/coaching/CoachingScreen";
import WorkoutsScreen from "./src/features/workouts/WorkoutsScreen";

type Tab =
  | "Home"
  | "Calculate"
  | "Coaches"
  | "Workouts"
  | "Membership"
  | "Shop"
  | "Cart";
type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  image: string;
  detail: string;
};
type CartLine = { product: Product; quantity: number };

const COLORS = {
  bg: "#F6F7F2",
  ink: "#17231D",
  muted: "#718078",
  green: "#246B4B",
  lime: "#C9F36A",
  card: "#FFFFFF",
  line: "#E7EBE4",
  orange: "#F4A261",
};

const products: Product[] = [
  {
    id: 1,
    name: "Lean Chicken Bowl",
    category: "MEALS",
    price: 189,
    detail: "Grilled chicken, brown rice & greens",
    image: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=900",
  },
  {
    id: 2,
    name: "Protein Power Salad",
    category: "MEALS",
    price: 169,
    detail: "Fresh greens, egg & chickpeas",
    image: "https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=900",
  },
  {
    id: 3,
    name: "Whey Protein",
    category: "SUPPLEMENTS",
    price: 1899,
    detail: "Chocolate · 2 lb · 24 g protein/serving",
    image: "https://images.unsplash.com/photo-1593095948071-474c5cc2989d?w=900",
  },
  {
    id: 4,
    name: "Shaker Bottle",
    category: "GEAR",
    price: 349,
    detail: "700 ml leak-resistant bottle",
    image: "https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=900",
  },
  {
    id: 5,
    name: "Training Dumbbells",
    category: "GEAR",
    price: 1299,
    detail: "Pair · textured grip",
    image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?w=900",
  },
  {
    id: 6,
    name: "Overnight Oats",
    category: "MEALS",
    price: 129,
    detail: "Oats, berries & Greek yogurt",
    image: "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=900",
  },
];

const plans = [
  {
    name: "Daily",
    duration: "1 day",
    price: 99,
    note: "Perfect for a trial workout",
  },
  {
    name: "Weekly",
    duration: "7 days",
    price: 499,
    note: "A flexible short-term pass",
  },
  {
    name: "Monthly",
    duration: "30 days",
    price: 1499,
    note: "Most popular · best for consistency",
  },
  {
    name: "Yearly",
    duration: "365 days",
    price: 12999,
    note: "Best value for long-term training",
  },
];

function money(value: number) {
  return `₱${value.toLocaleString("en-PH")}`;
}
function calculateTdee(
  weight: number,
  height: number,
  age: number,
  sex: "male" | "female",
  activity: number
) {
  const bmr =
    10 * weight + 6.25 * height - 5 * age + (sex === "male" ? 5 : -161);
  return { bmr: Math.round(bmr), tdee: Math.round(bmr * activity) };
}

function Header({ title, subtitle }: { title: string; subtitle?: string }) {
  return (
    <View style={styles.header}>
      <View>
        <Text style={styles.headerTitle}>{title}</Text>
        {!!subtitle && <Text style={styles.subtle}>{subtitle}</Text>}
      </View>
      <View style={styles.avatar}>
        <Ionicons name="fitness" size={20} color={COLORS.green} />
      </View>
    </View>
  );
}
function SectionTitle({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionRow}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {!!action && <Text style={styles.link}>{action}</Text>}
    </View>
  );
}
function PrimaryButton({
  title,
  onPress,
}: {
  title: string;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.primaryButton,
        pressed && { opacity: 0.82 },
      ]}
    >
      <Text style={styles.primaryButtonText}>{title}</Text>
      <Ionicons name="arrow-forward" size={17} color={COLORS.ink} />
    </Pressable>
  );
}
function ProductCard({
  item,
  onAdd,
}: {
  item: Product;
  onAdd: (item: Product) => void;
}) {
  return (
    <View style={styles.productCard}>
      <Image source={{ uri: item.image }} style={styles.productImage} />
      <View style={styles.productInfo}>
        <Text style={styles.eyebrow}>{item.category}</Text>
        <Text style={styles.productName}>{item.name}</Text>
        <Text numberOfLines={2} style={styles.productDetail}>
          {item.detail}
        </Text>
        <View style={styles.productBottom}>
          <Text style={styles.price}>{money(item.price)}</Text>
          <Pressable onPress={() => onAdd(item)} style={styles.addButton}>
            <Ionicons name="add" size={20} color="#fff" />
          </Pressable>
        </View>
      </View>
    </View>
  );
}

function HomeScreen({
  onNavigate,
  onAdd,
}: {
  onNavigate: (tab: Tab) => void;
  onAdd: (p: Product) => void;
}) {
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header
        title="Good day, athlete."
        subtitle="Build healthy habits, one day at a time."
      />
      <View style={styles.hero}>
        <View style={{ flex: 1 }}>
          <Text style={styles.heroKicker}>YOUR FITNESS, SIMPLIFIED</Text>
          <Text style={styles.heroTitle}>Train strong.{"\n"}Eat smart.</Text>
          <Text style={styles.heroText}>
            Your gym, nutrition and progress in one place.
          </Text>
          <Pressable
            onPress={() => onNavigate("Calculate")}
            style={styles.heroButton}
          >
            <Text style={styles.heroButtonText}>Calculate my needs</Text>
            <Ionicons name="arrow-forward" size={16} color={COLORS.ink} />
          </Pressable>
        </View>
        <Image
          source={{
            uri: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=900",
          }}
          style={styles.heroImage}
        />
      </View>
      <SectionTitle title="Quick tools" />
      <View style={styles.quickGrid}>
        <Pressable
          style={styles.quickCard}
          onPress={() => onNavigate("Calculate")}
        >
          <Ionicons name="calculator-outline" size={24} color={COLORS.green} />
          <Text style={styles.quickTitle}>TDEE & calories</Text>
          <Text style={styles.quickDesc}>Know your daily target</Text>
        </Pressable>
        <Pressable
          style={styles.quickCard}
          onPress={() => onNavigate("Membership")}
        >
          <Ionicons name="barbell-outline" size={24} color={COLORS.green} />
          <Text style={styles.quickTitle}>Gym membership</Text>
          <Text style={styles.quickDesc}>Choose your pass</Text>
        </Pressable>
      </View>
      <SectionTitle title="Popular picks" action="Shop all" />
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 12, paddingBottom: 12 }}
      >
        {products.slice(0, 3).map((p) => (
          <View key={p.id} style={{ width: 218 }}>
            <ProductCard item={p} onAdd={onAdd} />
          </View>
        ))}
      </ScrollView>
    </ScrollView>
  );
}

function CalculateScreen() {
  const [weight, setWeight] = useState("75");
  const [height, setHeight] = useState("175");
  const [age, setAge] = useState("30");
  const [sex, setSex] = useState<"male" | "female">("male");
  const [activity, setActivity] = useState(1.55);
  const [goal, setGoal] = useState<"lose" | "maintain" | "gain">("maintain");
  const result = useMemo(
    () =>
      calculateTdee(
        Number(weight) || 0,
        Number(height) || 0,
        Number(age) || 0,
        sex,
        activity
      ),
    [weight, height, age, sex, activity]
  );
  const target =
    result.tdee + (goal === "lose" ? -400 : goal === "gain" ? 250 : 0);
  const valid = Number(weight) > 0 && Number(height) > 0 && Number(age) > 0;
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header
        title="Your daily targets"
        subtitle="Estimate your energy needs and calorie goal."
      />
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Your details</Text>
        <View style={styles.inputRow}>
          <Field label="Weight (kg)" value={weight} onChange={setWeight} />
          <Field label="Height (cm)" value={height} onChange={setHeight} />
          <Field label="Age" value={age} onChange={setAge} />
        </View>
        <Text style={styles.fieldLabel}>Sex</Text>
        <View style={styles.segmentRow}>
          {(["male", "female"] as const).map((v) => (
            <Choice
              key={v}
              label={v === "male" ? "Male" : "Female"}
              active={sex === v}
              onPress={() => setSex(v)}
            />
          ))}
        </View>
        <Text style={styles.fieldLabel}>Activity level</Text>
        {[
          { v: 1.2, t: "Sedentary", d: "Little or no exercise" },
          { v: 1.375, t: "Light", d: "Exercise 1–3 days/week" },
          { v: 1.55, t: "Moderate", d: "Exercise 3–5 days/week" },
          { v: 1.725, t: "Very active", d: "Hard exercise 6–7 days/week" },
        ].map((x) => (
          <Pressable
            key={x.v}
            onPress={() => setActivity(x.v)}
            style={[
              styles.activityOption,
              activity === x.v && styles.activitySelected,
            ]}
          >
            <View>
              <Text style={styles.quickTitle}>{x.t}</Text>
              <Text style={styles.productDetail}>{x.d}</Text>
            </View>
            {activity === x.v && (
              <Ionicons
                name="checkmark-circle"
                color={COLORS.green}
                size={20}
              />
            )}
          </Pressable>
        ))}
        <Text style={styles.fieldLabel}>Your goal</Text>
        <View style={styles.segmentRow}>
          {(["lose", "maintain", "gain"] as const).map((v) => (
            <Choice
              key={v}
              label={
                v === "lose"
                  ? "Lose fat"
                  : v === "gain"
                  ? "Build muscle"
                  : "Maintain"
              }
              active={goal === v}
              onPress={() => setGoal(v)}
            />
          ))}
        </View>
      </View>
      <View style={styles.resultCard}>
        <Text style={styles.eyebrow}>ESTIMATED DAILY CALORIES</Text>
        <Text style={styles.resultNumber}>
          {valid ? Math.max(0, target).toLocaleString() : "—"}
        </Text>
        <Text style={styles.resultCaption}>
          kcal / day for your selected goal
        </Text>
        <View style={styles.resultStats}>
          <Stat label="BMR" value={`${result.bmr} kcal`} />
          <Stat label="TDEE" value={`${result.tdee} kcal`} />
        </View>
        <Text style={styles.disclaimer}>
          Estimate only. Actual needs vary with body composition, health and
          daily activity. Adjust based on 2–3 weeks of progress.
        </Text>
      </View>
    </ScrollView>
  );
}
function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        keyboardType="numeric"
        value={value}
        onChangeText={onChange}
        style={styles.input}
      />
    </View>
  );
}
function Choice({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={[styles.choice, active && styles.choiceActive]}
    >
      <Text style={[styles.choiceText, active && { color: "#fff" }]}>
        {label}
      </Text>
    </Pressable>
  );
}
function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={{ flex: 1 }}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

function MembershipScreen() {
  const [selected, setSelected] = useState("Monthly");
  const plan = plans.find((p) => p.name === selected)!;
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header
        title="Memberships"
        subtitle="Find a plan that fits your routine."
      />
      <Image
        source={{
          uri: "https://images.unsplash.com/photo-1534258936925-c58bed479fcb?w=1200",
        }}
        style={styles.membershipBanner}
      />
      <Text style={styles.bannerTitle}>Show up for yourself.</Text>
      <Text style={styles.bannerDesc}>
        Access strength, cardio and functional training spaces with a pass that
        works for you.
      </Text>
      {plans.map((p) => (
        <Pressable
          key={p.name}
          onPress={() => setSelected(p.name)}
          style={[styles.planCard, selected === p.name && styles.planSelected]}
        >
          <View style={{ flex: 1 }}>
            <View style={styles.planNameRow}>
              <Text style={styles.planName}>{p.name}</Text>
              {p.name === "Monthly" && (
                <Text style={styles.popularTag}>POPULAR</Text>
              )}
            </View>
            <Text style={styles.productDetail}>
              {p.duration} · {p.note}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text style={styles.planPrice}>{money(p.price)}</Text>
            {selected === p.name && (
              <Ionicons
                name="checkmark-circle"
                color={COLORS.green}
                size={20}
              />
            )}
          </View>
        </Pressable>
      ))}
      <View style={styles.panel}>
        <Text style={styles.panelTitle}>Selected: {plan.name}</Text>
        <Text style={styles.productDetail}>
          One-time payment · {plan.duration} access
        </Text>
        <Text style={styles.total}>{money(plan.price)}</Text>
        <PrimaryButton
          title="Continue to checkout"
          onPress={() =>
            Alert.alert(
              "Membership selected",
              `${plan.name} pass selected. Connect a payment provider to accept payments.`
            )
          }
        />
      </View>
      <Text style={styles.disclaimer}>
        Membership checkout is a demo flow. Connect your payment provider and
        configure gym access rules before launch.
      </Text>
    </ScrollView>
  );
}

function ShopScreen({ onAdd }: { onAdd: (p: Product) => void }) {
  const [category, setCategory] = useState("ALL");
  const categories = ["ALL", "MEALS", "SUPPLEMENTS", "GEAR"];
  const filtered =
    category === "ALL"
      ? products
      : products.filter((p) => p.category === category);
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header
        title="Fuel your goals"
        subtitle="Good food, useful supplements and training gear."
      />
      <View style={styles.shopHero}>
        <Text style={styles.heroKicker}>THE FITFUEL STORE</Text>
        <Text style={styles.shopHeroTitle}>
          Better choices.{"\n"}Stronger sessions.
        </Text>
        <Text style={styles.heroText}>
          Curated essentials for your training days.
        </Text>
      </View>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ gap: 8, marginBottom: 18 }}
      >
        {categories.map((c) => (
          <Choice
            key={c}
            label={c === "ALL" ? "All items" : c[0] + c.slice(1).toLowerCase()}
            active={category === c}
            onPress={() => setCategory(c)}
          />
        ))}
      </ScrollView>
      <View style={styles.productsGrid}>
        {filtered.map((p) => (
          <View key={p.id} style={styles.gridProduct}>
            <ProductCard item={p} onAdd={onAdd} />
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

function CartScreen({
  cart,
  onChange,
}: {
  cart: CartLine[];
  onChange: (id: number, delta: number) => void;
}) {
  const total = cart.reduce(
    (sum, line) => sum + line.product.price * line.quantity,
    0
  );
  return (
    <ScrollView contentContainerStyle={styles.page}>
      <Header title="Your cart" subtitle="Review your FitFuel picks." />
      {cart.length === 0 ? (
        <View style={styles.empty}>
          <Ionicons name="bag-handle-outline" size={48} color={COLORS.muted} />
          <Text style={styles.panelTitle}>Your cart is empty</Text>
          <Text style={styles.productDetail}>
            Add a meal, supplement or piece of gear to get started.
          </Text>
        </View>
      ) : (
        <>
          {cart.map((line) => (
            <View key={line.product.id} style={styles.cartLine}>
              <Image
                source={{ uri: line.product.image }}
                style={styles.cartImage}
              />
              <View style={{ flex: 1 }}>
                <Text style={styles.productName}>{line.product.name}</Text>
                <Text style={styles.price}>{money(line.product.price)}</Text>
                <View style={styles.quantityRow}>
                  <Pressable
                    onPress={() => onChange(line.product.id, -1)}
                    style={styles.qtyButton}
                  >
                    <Ionicons name="remove" size={16} />
                  </Pressable>
                  <Text style={styles.qty}>{line.quantity}</Text>
                  <Pressable
                    onPress={() => onChange(line.product.id, 1)}
                    style={styles.qtyButton}
                  >
                    <Ionicons name="add" size={16} />
                  </Pressable>
                </View>
              </View>
            </View>
          ))}
          <View style={styles.panel}>
            <View style={styles.sectionRow}>
              <Text style={styles.panelTitle}>Subtotal</Text>
              <Text style={styles.total}>{money(total)}</Text>
            </View>
            <Text style={styles.disclaimer}>
              Delivery fees and taxes are calculated at checkout.
            </Text>
            <PrimaryButton
              title="Proceed to checkout"
              onPress={() =>
                Alert.alert(
                  "Checkout demo",
                  "Connect a payment provider and order API to complete purchases."
                )
              }
            />
          </View>
        </>
      )}
    </ScrollView>
  );
}

export default function App() {
  const [tab, setTab] = useState<Tab>("Home");
  const [cart, setCart] = useState<CartLine[]>([]);
  const addToCart = (product: Product) =>
    setCart((current) => {
      const existing = current.find((line) => line.product.id === product.id);
      return existing
        ? current.map((line) =>
            line.product.id === product.id
              ? { ...line, quantity: line.quantity + 1 }
              : line
          )
        : [...current, { product, quantity: 1 }];
    });
  const changeQuantity = (id: number, delta: number) =>
    setCart((current) =>
      current
        .map((line) =>
          line.product.id === id
            ? { ...line, quantity: line.quantity + delta }
            : line
        )
        .filter((line) => line.quantity > 0)
    );
  const count = cart.reduce((sum, line) => sum + line.quantity, 0);
  const screen =
    tab === "Home" ? (
      <HomeScreen onNavigate={setTab} onAdd={addToCart} />
    ) : tab === "Calculate" ? (
      <CalculateScreen />
    ) : tab === "Membership" ? (
      <MembershipScreen />
    ) : tab === "Shop" ? (
      <ShopScreen onAdd={addToCart} />
    ) : tab === "Coaches" ? (
      <CoachingScreen />
    ) : tab === "Workouts" ? (
      <WorkoutsScreen />
    ) : (
      <CartScreen cart={cart} onChange={changeQuantity} />
    );
  const tabs: { name: Tab; icon: keyof typeof Ionicons.glyphMap }[] = [
    { name: "Home", icon: "home-outline" },
    { name: "Calculate", icon: "calculator-outline" },
    { name: "Membership", icon: "barbell-outline" },
    { name: "Coaches", icon: "people-outline" },
    { name: "Workouts", icon: "fitness-outline" },
    { name: "Shop", icon: "storefront-outline" },
    { name: "Cart", icon: "bag-handle-outline" },
  ];
  return (
    <SafeAreaView style={styles.safe}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.bg} />
      <View style={{ flex: 1 }}>{screen}</View>
      <View style={styles.tabBar}>
        {tabs.map((t) => (
          <Pressable
            key={t.name}
            onPress={() => setTab(t.name)}
            style={styles.tabItem}
          >
            <View>
              <Ionicons
                name={t.icon}
                size={21}
                color={tab === t.name ? COLORS.green : COLORS.muted}
              />
              {t.name === "Cart" && count > 0 && (
                <View style={styles.cartBadge}>
                  <Text style={styles.cartBadgeText}>{count}</Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.tabText,
                tab === t.name && { color: COLORS.green, fontWeight: "800" },
              ]}
            >
              {t.name}
            </Text>
          </Pressable>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  page: { padding: 20, paddingBottom: 28 },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 22,
    marginTop: 8,
  },
  headerTitle: {
    fontSize: 25,
    fontWeight: "900",
    color: COLORS.ink,
    letterSpacing: -0.6,
  },
  subtle: { color: COLORS.muted, marginTop: 5, fontSize: 13 },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 15,
    backgroundColor: COLORS.lime,
    alignItems: "center",
    justifyContent: "center",
  },
  hero: {
    backgroundColor: COLORS.green,
    borderRadius: 24,
    padding: 20,
    flexDirection: "row",
    minHeight: 220,
    overflow: "hidden",
    marginBottom: 25,
  },
  heroKicker: {
    color: COLORS.lime,
    fontWeight: "900",
    fontSize: 10,
    letterSpacing: 1.2,
    marginBottom: 12,
  },
  heroTitle: {
    color: "#fff",
    fontWeight: "900",
    fontSize: 32,
    lineHeight: 35,
    letterSpacing: -1,
  },
  heroText: {
    color: "#E2EEE6",
    fontSize: 12,
    lineHeight: 18,
    marginTop: 10,
    maxWidth: 175,
  },
  heroImage: {
    width: 112,
    height: 160,
    borderRadius: 18,
    alignSelf: "center",
    marginLeft: 8,
  },
  heroButton: {
    flexDirection: "row",
    gap: 8,
    alignItems: "center",
    backgroundColor: COLORS.lime,
    paddingVertical: 11,
    paddingHorizontal: 13,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 16,
  },
  heroButtonText: { color: COLORS.ink, fontSize: 11, fontWeight: "800" },
  sectionRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 13,
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 18,
    color: COLORS.ink,
    fontWeight: "900",
    letterSpacing: -0.3,
  },
  link: { color: COLORS.green, fontSize: 12, fontWeight: "800" },
  quickGrid: { flexDirection: "row", gap: 12, marginBottom: 24 },
  quickCard: {
    flex: 1,
    padding: 16,
    backgroundColor: COLORS.card,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  quickTitle: {
    fontSize: 13,
    fontWeight: "800",
    color: COLORS.ink,
    marginTop: 8,
  },
  quickDesc: { fontSize: 11, color: COLORS.muted, marginTop: 4 },
  productCard: {
    backgroundColor: COLORS.card,
    borderRadius: 18,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 12,
  },
  productImage: { width: "100%", height: 132, backgroundColor: "#E9EDE7" },
  productInfo: { padding: 12 },
  eyebrow: {
    fontSize: 9,
    color: COLORS.green,
    fontWeight: "900",
    letterSpacing: 1,
  },
  productName: {
    color: COLORS.ink,
    fontSize: 14,
    fontWeight: "900",
    marginTop: 4,
  },
  productDetail: {
    color: COLORS.muted,
    fontSize: 11,
    lineHeight: 16,
    marginTop: 4,
  },
  productBottom: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginTop: 12,
  },
  price: { color: COLORS.ink, fontWeight: "900", fontSize: 14 },
  addButton: {
    backgroundColor: COLORS.green,
    width: 31,
    height: 31,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  panel: {
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginBottom: 16,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: "900",
    color: COLORS.ink,
    marginBottom: 12,
  },
  inputRow: { flexDirection: "row", gap: 9 },
  fieldLabel: {
    fontSize: 11,
    fontWeight: "800",
    color: COLORS.muted,
    marginTop: 12,
    marginBottom: 7,
  },
  input: {
    borderWidth: 1,
    borderColor: COLORS.line,
    backgroundColor: "#FAFBF8",
    borderRadius: 11,
    padding: 11,
    color: COLORS.ink,
    fontSize: 14,
  },
  segmentRow: { flexDirection: "row", gap: 7, marginTop: 4 },
  choice: {
    flex: 1,
    backgroundColor: "#F1F4EE",
    borderRadius: 11,
    paddingVertical: 11,
    paddingHorizontal: 9,
    alignItems: "center",
  },
  choiceActive: { backgroundColor: COLORS.green },
  choiceText: { fontSize: 11, color: COLORS.ink, fontWeight: "800" },
  activityOption: {
    padding: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.line,
    marginTop: 7,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  activitySelected: { borderColor: COLORS.green, backgroundColor: "#F1F7F1" },
  resultCard: {
    backgroundColor: COLORS.ink,
    borderRadius: 22,
    padding: 20,
    marginBottom: 14,
  },
  resultNumber: {
    color: COLORS.lime,
    fontWeight: "900",
    fontSize: 48,
    letterSpacing: -1,
    marginTop: 4,
  },
  resultCaption: { color: "#D3DED5", fontSize: 12 },
  resultStats: {
    flexDirection: "row",
    borderTopWidth: 1,
    borderTopColor: "#405047",
    marginTop: 18,
    paddingTop: 16,
  },
  statLabel: { color: "#B7C5BA", fontSize: 11 },
  statValue: { color: "#fff", fontSize: 16, fontWeight: "800", marginTop: 4 },
  disclaimer: {
    color: COLORS.muted,
    fontSize: 10,
    lineHeight: 15,
    marginTop: 13,
  },
  membershipBanner: {
    height: 165,
    width: "100%",
    borderRadius: 20,
    marginBottom: 15,
  },
  bannerTitle: { fontSize: 24, fontWeight: "900", color: COLORS.ink },
  bannerDesc: {
    color: COLORS.muted,
    fontSize: 12,
    lineHeight: 18,
    marginTop: 6,
    marginBottom: 14,
  },
  planCard: {
    backgroundColor: COLORS.card,
    borderRadius: 17,
    borderWidth: 1,
    borderColor: COLORS.line,
    padding: 15,
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  planSelected: {
    borderColor: COLORS.green,
    borderWidth: 2,
    backgroundColor: "#F5FAF3",
  },
  planNameRow: { flexDirection: "row", alignItems: "center", gap: 8 },
  planName: { fontSize: 16, color: COLORS.ink, fontWeight: "900" },
  popularTag: {
    color: COLORS.green,
    backgroundColor: "#EAF4E8",
    fontSize: 8,
    fontWeight: "900",
    padding: 5,
    borderRadius: 6,
  },
  planPrice: {
    fontSize: 16,
    color: COLORS.ink,
    fontWeight: "900",
    marginBottom: 5,
  },
  total: {
    fontSize: 25,
    color: COLORS.ink,
    fontWeight: "900",
    marginBottom: 13,
  },
  primaryButton: {
    backgroundColor: COLORS.lime,
    padding: 15,
    borderRadius: 13,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 10,
  },
  primaryButtonText: { color: COLORS.ink, fontWeight: "900", fontSize: 13 },
  shopHero: {
    backgroundColor: "#E5EDE3",
    padding: 20,
    borderRadius: 20,
    marginBottom: 18,
  },
  shopHeroTitle: {
    fontSize: 27,
    fontWeight: "900",
    color: COLORS.ink,
    lineHeight: 30,
  },
  productsGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  gridProduct: { width: "48%" },
  empty: {
    alignItems: "center",
    backgroundColor: COLORS.card,
    borderRadius: 20,
    padding: 30,
    marginTop: 40,
    gap: 10,
  },
  cartLine: {
    flexDirection: "row",
    gap: 13,
    backgroundColor: COLORS.card,
    borderRadius: 16,
    padding: 11,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: COLORS.line,
  },
  cartImage: { width: 86, height: 86, borderRadius: 12 },
  quantityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    marginTop: 9,
  },
  qtyButton: {
    width: 25,
    height: 25,
    borderRadius: 8,
    backgroundColor: "#EEF2EB",
    alignItems: "center",
    justifyContent: "center",
  },
  qty: { fontSize: 12, fontWeight: "900", color: COLORS.ink },
  tabBar: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: COLORS.line,
    paddingTop: 9,
    paddingBottom: 8,
    justifyContent: "space-around",
  },
  tabItem: { alignItems: "center", gap: 3, minWidth: 55 },
  tabText: { fontSize: 9, color: COLORS.muted, fontWeight: "700" },
  cartBadge: {
    position: "absolute",
    top: -6,
    right: -9,
    backgroundColor: COLORS.orange,
    borderRadius: 8,
    minWidth: 15,
    height: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  cartBadgeText: { fontSize: 9, color: "#fff", fontWeight: "900" },
});
