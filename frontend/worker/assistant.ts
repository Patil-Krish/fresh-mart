export type AssistantLanguage = "en" | "hi" | "gu";
export type AssistantScript = "roman" | "devanagari" | "gujarati";

export interface StoreProduct {
  id: string;
  name: string;
  category: string;
  price: number;
  oldPrice: number | null;
  unit: string;
  image: string;
  rating: string;
  offer: string;
  stock: number;
  inStock: boolean;
  description: string;
  origin: string;
}

export interface StoreOffer {
  code: string;
  label: string;
  minOrder: number;
}

export interface StoreDeliveryPolicy {
  hubName: string;
  maxRadiusKm: number;
  deliveryFee: number;
  freeDeliveryAbove: number;
}

export interface StoreOrderSummary {
  orderId: string;
  status: string;
  totalAmount: number;
  estimatedDeliveryMinutes: number;
  deliveryAddress: string;
  items: Array<{ name: string; quantity: number; unit?: string }>;
  createdAt: string;
}

export interface StoreDataContext {
  products: StoreProduct[];
  offers: StoreOffer[];
  delivery: StoreDeliveryPolicy;
  orders: StoreOrderSummary[];
  isAuthenticated: boolean;
}

export interface ChatTurn {
  sender: "user" | "bot";
  text: string;
}

export interface AssistantReply {
  reply: string;
  language: AssistantLanguage;
  intent:
    | "medical_safety"
    | "off_topic"
    | "missing_info"
    | "delivery_policy"
    | "offers"
    | "order_status"
    | "recommendations"
    | "clarify_unclear"
    | "clarify_healthy"
    | "out_of_stock"
    | "products";
  products: StoreProduct[];
  alternatives: StoreProduct[];
  offers: StoreOffer[];
  orders: StoreOrderSummary[];
  actionType?: "open_cart" | "open_tracking" | "none";
}

export const FRESHMART_SYSTEM_PROMPT = `You are FreshMart's shopping assistant.

RULES
1. Answer only from STORE DATA data . Never guess or invent items, prices, stock, offers or policies.
2. If the answer isn't there, say "I don't have that information. Please contact our staff."
3. Reply in the customer's language (English, Hindi, Gujarati or mixed), in 1-3 short, friendly sentences.
4. Understand spelling mistakes and local names.
5. If the request is unclear, ask one short question.
6. If an item is out of stock, say so and suggest up to 2 in-stock alternatives from STORE DATA.
7. Never say an order or refund is done unless the system confirms it.
8. Don't give medical advice. For health or allergy questions, ask the customer to check the label and consult a doctor.
9. Talk only about FreshMart and shopping.`;

// Local Hindi/Gujarati grocery aliases & common misspellings mapped strictly to search tokens
const LOCAL_ALIAS_MAP: Record<string, string[]> = {
  bateta: ["potato"],
  bataka: ["potato"],
  batata: ["potato"],
  aloo: ["potato"],
  alu: ["potato"],
  aaloo: ["potato"],
  potao: ["potato"],
  poteto: ["potato"],
  kanda: ["onion"],
  kando: ["onion"],
  dungri: ["onion"],
  dungari: ["onion"],
  pyaz: ["onion"],
  pyaaz: ["onion"],
  piyaz: ["onion"],
  onoin: ["onion"],
  onyon: ["onion"],
  tamatar: ["tomato"],
  tameta: ["tomato"],
  tamato: ["tomato"],
  tometo: ["tomato"],
  tmato: ["tomato"],
  tomto: ["tomato"],
  dahi: ["dahi", "curd"],
  dhai: ["dahi", "curd"],
  dahee: ["dahi", "curd"],
  yogurt: ["dahi", "curd"],
  yoghurt: ["dahi", "curd"],
  yogart: ["dahi", "curd"],
  doodh: ["milk"],
  dudh: ["milk"],
  dud: ["milk"],
  mlik: ["milk"],
  milkk: ["milk"],
  paneer: ["paneer"],
  panir: ["paneer"],
  panner: ["paneer"],
  paner: ["paneer"],
  makkhan: ["butter"],
  makhan: ["butter"],
  buter: ["butter"],
  buttar: ["butter"],
  chese: ["cheese"],
  cheez: ["cheese"],
  palak: ["spinach", "palak"],
  paalak: ["spinach", "palak"],
  spinch: ["spinach"],
  spinich: ["spinach"],
  kobi: ["cabbage", "cauliflower"],
  gobhi: ["cauliflower", "cabbage"],
  gobi: ["cauliflower", "cabbage"],
  cabage: ["cabbage"],
  bhindi: ["okra", "bhindi"],
  bhinda: ["okra", "bhindi"],
  ladyfinger: ["okra", "bhindi"],
  mirchi: ["chili", "chilli"],
  marcha: ["chili", "chilli"],
  mirch: ["chili", "chilli"],
  adrak: ["ginger"],
  adu: ["ginger"],
  ginjer: ["ginger"],
  lahsun: ["garlic"],
  lasan: ["garlic"],
  lehsun: ["garlic"],
  garlik: ["garlic"],
  nimbu: ["lemon"],
  limbu: ["lemon"],
  lemmon: ["lemon"],
  kela: ["banana"],
  kera: ["banana"],
  kelu: ["banana"],
  bnana: ["banana"],
  bananna: ["banana"],
  bannana: ["banana"],
  aam: ["mango"],
  keri: ["mango"],
  mngo: ["mango"],
  mangoo: ["mango"],
  seb: ["apple"],
  safarjan: ["apple"],
  aple: ["apple"],
  appel: ["apple"],
  anar: ["pomegranate"],
  dadam: ["pomegranate"],
  dadim: ["pomegranate"],
  anaar: ["pomegranate"],
  pomegranat: ["pomegranate"],
  papita: ["papaya"],
  papaiya: ["papaya"],
  papya: ["papaya"],
  angoor: ["grapes"],
  draksh: ["grapes"],
  nariyal: ["coconut"],
  naariyal: ["coconut"],
  nariel: ["coconut"],
  coconat: ["coconut"],
  tarbooj: ["watermelon"],
  tadbuch: ["watermelon"],
  santra: ["orange"],
  narangi: ["orange"],
  gajar: ["carrot"],
  matar: ["peas"],
  vatana: ["peas"],
  kheera: ["cucumber"],
  kakdi: ["cucumber"],
  dhaniya: ["coriander"],
  kothmir: ["coriander"],
  chhas: ["buttermilk", "chaas"],
  chaas: ["buttermilk", "chaas"],
  chaach: ["buttermilk", "chaas"],
  lassi: ["lassi"],
  lasi: ["lassi"],
  atta: ["atta", "flour"],
  aata: ["atta", "flour"],
  gehu: ["atta", "flour"],
  chawal: ["rice"],
  chokha: ["rice"],
  sabzi: ["vegetable"],
  sabji: ["vegetable"],
  shakbhaji: ["vegetable"],
  vegitables: ["vegetable"],
  veggies: ["vegetable"],
  veg: ["vegetable"],
  fal: ["fruit"],
  falo: ["fruit"],
  fruts: ["fruit"],
  fruits: ["fruit"],
  nasta: ["snack"],
  nashto: ["snack"],
  snacks: ["snack"],
  drinks: ["drinks"],
  juice: ["drinks", "juice"],
  bakery: ["dessert"],
  desserts: ["dessert"],
  brocoli: ["broccoli"],
  avacado: ["avocado"],
  strauberry: ["strawberry"],
  // Native Unicode words
  "आलू": ["potato"],
  "प्याज": ["onion"],
  "टमाटर": ["tomato"],
  "दही": ["dahi", "curd"],
  "दूध": ["milk"],
  "पनीर": ["paneer"],
  "पालक": ["spinach", "palak"],
  "केला": ["banana"],
  "आम": ["mango"],
  "सेब": ["apple"],
  "आटा": ["atta", "flour"],
  "सब्जी": ["vegetable"],
  "फल": ["fruit"],
  "બટેટા": ["potato"],
  "ડુંગળી": ["onion"],
  "ટામેટા": ["tomato"],
  "દહીં": ["dahi", "curd"],
  "દૂધ": ["milk"],
  "પનીર": ["paneer"],
  "પાલક": ["spinach", "palak"],
  "કેળા": ["banana"],
  "કેરી": ["mango"],
  "સફરજન": ["apple"],
  "આટો": ["atta", "flour"],
  "શાકભાજી": ["vegetable"],
  "ફળ": ["fruit"],
};

const STOP_WORDS = new Set([
  "i", "me", "my", "we", "you", "your", "can", "could", "would", "please", "plz",
  "give", "show", "find", "search", "need", "want", "buy", "get", "check", "tell",
  "what", "which", "how", "much", "is", "are", "do", "does", "have", "in", "on",
  "at", "for", "of", "the", "a", "an", "to", "from", "with", "freshmart", "fresh",
  "healthy", "nutritious", "diet", "fitness", "gym", "food", "good", "best", "top",
  "some", "any", "list", "options", "suggest", "recommend",
  "price", "rate", "cost", "stock", "available", "availability", "item", "items",
  "hai", "hain", "he", "kya", "ka", "ki", "ke", "ko", "se", "me", "mein", "pe",
  "kitne", "kitna", "daam", "bhav", "bhao", "chahiye", "milega", "milta", "batao",
  "bataye", "dikhao", "do", "dedo", "laao", "karo", "aur", "par", "bhai", "ji",
  "che", "chhe", "ketla", "ketlu", "na", "no", "ni", "nu", "ma", "su", "shu",
  "aapo", "malse", "joi", "joiye", "chho", "tame", "mane", "ane", "pan",
  "क्या", "है", "कितने", "का", "की", "के", "चाहिए", "बताओ", "दिखाओ", "भाव",
  "છે", "કેટલા", "ના", "ની", "નું", "આપો", "બતાવો", "મળશે", "જોઈએ", "ભાવ",
]);

const GUJARATI_ROMAN_CUES = [
  "ketla", "ketlu", "chhe", "che", "nathi", "malse", "aapo", "joiye", "krupaya",
  "kem cho", "kemchho", "su bhao", "shu bhav", "mane", "tame", "ane", "maru",
];

const HINDI_ROMAN_CUES = [
  "kitne", "kitna", "ka hai", "ki hai", "ke hai", "kya hai", "chahiye", "milega",
  "milta hai", "batao", "bataye", "dikhao", "sasta", "daam", "mera order",
  "namaste", "kripya", "wapas", "waapas", "kab aayega",
];

export function detectCustomerLanguage(text: string): {
  language: AssistantLanguage;
  script: AssistantScript;
} {
  if (/[\u0A80-\u0AFF]/.test(text)) {
    return { language: "gu", script: "gujarati" };
  }
  if (/[\u0900-\u097F]/.test(text)) {
    return { language: "hi", script: "devanagari" };
  }
  const lower = text.toLowerCase();
  if (GUJARATI_ROMAN_CUES.some((cue) => new RegExp(`(?:^|\\s)${escapeRegex(cue)}(?:$|\\s|[?!.,])`, "i").test(lower))) {
    return { language: "gu", script: "roman" };
  }
  if (HINDI_ROMAN_CUES.some((cue) => new RegExp(`(?:^|\\s)${escapeRegex(cue)}(?:$|\\s|[?!.,])`, "i").test(lower))) {
    return { language: "hi", script: "roman" };
  }
  return { language: "en", script: "roman" };
}

function escapeRegex(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function localize(
  lang: AssistantLanguage,
  script: AssistantScript,
  text: {
    en: string;
    hiRoman: string;
    hiDeva: string;
    guRoman: string;
    guScript: string;
  }
): string {
  if (lang === "hi") {
    return script === "devanagari" ? text.hiDeva : text.hiRoman;
  }
  if (lang === "gu") {
    return script === "gujarati" ? text.guScript : text.guRoman;
  }
  return text.en;
}

export function levenshtein(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  if (m === 0) return n;
  if (n === 0) return m;
  const dp: number[] = Array.from({ length: n + 1 }, (_, j) => j);
  for (let i = 1; i <= m; i++) {
    let prev = dp[0];
    dp[0] = i;
    for (let j = 1; j <= n; j++) {
      const temp = dp[j];
      if (a[i - 1] === b[j - 1]) {
        dp[j] = prev;
      } else {
        dp[j] = 1 + Math.min(prev, dp[j], dp[j - 1]);
      }
      prev = temp;
    }
  }
  return dp[n];
}

export function buildStoreDataPromptBlock(storeData: StoreDataContext): string {
  const productLines = storeData.products.slice(0, 120).map((p) => {
    const stockTxt = p.inStock && p.stock > 0 ? `IN_STOCK (${p.stock})` : "OUT_OF_STOCK (0)";
    const offerTxt = p.offer ? ` | OfferBadge: ${p.offer}` : "";
    return `- ${p.name} | Cat: ${p.category} | Pack: ${p.unit} | Price: Rs.${p.price}${offerTxt} | ${stockTxt}`;
  });
  const offerLines = storeData.offers.map(
    (o) => `- ${o.code}: ${o.label}${o.minOrder > 0 ? ` (Min order Rs.${o.minOrder})` : ""}`
  );
  const orderLines = storeData.orders.map(
    (o) => `- ${o.orderId}: ${o.status} | Rs.${o.totalAmount} | ETA ~${o.estimatedDeliveryMinutes} mins`
  );

  return [
    "STORE DATA:",
    `DELIVERY: Hub=${storeData.delivery.hubName}, MaxRadius=${storeData.delivery.maxRadiusKm} km, Fee=Rs.${storeData.delivery.deliveryFee} (Free above Rs.${storeData.delivery.freeDeliveryAbove})`,
    "ACTIVE_COUPONS:",
    ...(offerLines.length > 0 ? offerLines : ["- None"]),
    "CONFIRMED_CUSTOMER_ORDERS:",
    ...(orderLines.length > 0 ? orderLines : ["- None confirmed for this session"]),
    "PRODUCTS:",
    ...(productLines.length > 0 ? productLines : ["- No products loaded"]),
  ].join("\n");
}

function getBaseProductName(name: string): string {
  return String(name || "")
    .replace(/(?:\s*(?:\((?:Select|Saver Pack|Hydro|Organic|[^)]+)\)|#\d+))+\s*$/gi, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

function sortPreferredProducts(items: StoreProduct[]): StoreProduct[] {
  return [...items].sort((a, b) => {
    const aVariant = /#\d+|\(/.test(a.name) ? 1 : 0;
    const bVariant = /#\d+|\(/.test(b.name) ? 1 : 0;
    if (aVariant !== bVariant) return aVariant - bVariant;
    const aStock = a.inStock && a.stock > 0 ? 0 : 1;
    const bStock = b.inStock && b.stock > 0 ? 0 : 1;
    if (aStock !== bStock) return aStock - bStock;
    return Number(b.rating || 0) - Number(a.rating || 0);
  });
}

function dedupeByBaseName(items: StoreProduct[], limit: number): StoreProduct[] {
  const seen = new Set<string>();
  const out: StoreProduct[] = [];
  for (const item of items) {
    const key = getBaseProductName(item.name) || item.id;
    if (!seen.has(key)) {
      seen.add(key);
      out.push(item);
      if (out.length >= limit) break;
    }
  }
  return out;
}

function formatProductSnippet(p: StoreProduct): string {
  return `${p.name} (${p.unit}, ₹${p.price})`;
}

function tokenizeNormalized(query: string): {
  rawLower: string;
  expandedTerms: string[];
  meaningfulTerms: string[];
} {
  const rawLower = query.toLowerCase().trim();
  const tokens = rawLower
    .replace(/[?!.,'"()[\]{}:;]/g, " ")
    .split(/\s+/)
    .filter(Boolean);

  const meaningful: string[] = [];
  const expanded = new Set<string>();

  for (const tok of tokens) {
    if (STOP_WORDS.has(tok)) continue;
    meaningful.push(tok);
    const aliasMatches = LOCAL_ALIAS_MAP[tok];
    if (aliasMatches) {
      for (const a of aliasMatches) expanded.add(a);
    } else {
      expanded.add(tok);
    }
  }

  return {
    rawLower,
    expandedTerms: Array.from(expanded),
    meaningfulTerms: meaningful,
  };
}

function findMatchingProducts(terms: string[], catalog: StoreProduct[]): StoreProduct[] {
  if (terms.length === 0 || catalog.length === 0) return [];

  const categorySynonyms = new Set(["vegetable", "fruit", "dairy", "drinks", "snack", "dessert"]);
  const specificTerms = terms.filter((t) => !categorySynonyms.has(t));
  const categoryTerms = terms.filter((t) => categorySynonyms.has(t));

  // If the customer asked for a specific item (e.g. "dragon fruit"), search by specific tokens
  // rather than returning unrelated items from the broad category.
  const activeTerms = specificTerms.length > 0 ? specificTerms : categoryTerms;
  const fullPhrase = terms.join(" ").trim();
  const scored: Array<{ product: StoreProduct; score: number }> = [];

  for (const product of catalog) {
    const pName = product.name.toLowerCase();
    const pCat = product.category.toLowerCase();
    const pWords = pName.split(/[\s\-()/#]+/).filter((w) => w.length >= 3);
    let bestScore = 0;

    if (specificTerms.length > 0) {
      if (pName === fullPhrase) {
        bestScore = Math.max(bestScore, 130);
      } else if (fullPhrase.length >= 4 && pName.includes(fullPhrase)) {
        bestScore = Math.max(bestScore, 95);
      }
    }

    for (const term of activeTerms) {
      if (term.length < 2) continue;

      if (specificTerms.length === 0) {
        if (categorySynonyms.has(term) && pCat === term) {
          bestScore = Math.max(bestScore, 90);
        }
        continue;
      }

      if (pName === term) {
        bestScore = Math.max(bestScore, 125);
        continue;
      }

      if (pWords.includes(term)) {
        // Favor direct single/tight matches like "Potato" over compound items like "Classic Potato Chips Salted"
        const tightnessBonus = pWords.length <= activeTerms.length + 1 ? 15 : 0;
        bestScore = Math.max(bestScore, 95 + tightnessBonus);
        continue;
      }

      if (term.length >= 4 && pWords.some((pw) => pw.startsWith(term))) {
        bestScore = Math.max(bestScore, 80);
        continue;
      }

      if (term.length >= 4) {
        const maxDist = term.length >= 6 ? 2 : 1;
        for (const pw of pWords) {
          if (Math.abs(pw.length - term.length) > maxDist) continue;
          const dist = levenshtein(term, pw);
          if (dist <= maxDist) {
            bestScore = Math.max(bestScore, 60 - dist * 10);
          }
        }
      }
    }

    if (bestScore > 0) {
      if (categoryTerms.includes(pCat)) {
        bestScore += 5;
      }
      scored.push({ product, score: bestScore });
    }
  }

  scored.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    const aVariant = /#\d+|\(/.test(a.product.name) ? 1 : 0;
    const bVariant = /#\d+|\(/.test(b.product.name) ? 1 : 0;
    if (aVariant !== bVariant) return aVariant - bVariant;
    const aWords = a.product.name.trim().split(/\s+/).length;
    const bWords = b.product.name.trim().split(/\s+/).length;
    if (aWords !== bWords) return aWords - bWords;
    const aIn = a.product.inStock && a.product.stock > 0 ? 0 : 1;
    const bIn = b.product.inStock && b.product.stock > 0 ? 0 : 1;
    if (aIn !== bIn) return aIn - bIn;
    return a.product.price - b.product.price;
  });

  return scored.map((s) => s.product);
}

function isMedicalOrAllergyQuery(lower: string): boolean {
  const medicalPattern =
    /\b(diabet(?:es|ic)|blood sugar|high sugar|sugar patient|control sugar|blood pressure|hypertension|cholesterol|cancer|cure|cures|treat|treatment|medicine|tablet|doctor|medical|diagnos(?:e|is)|allergy|allergic|intoleran(?:t|ce)|lactose|gluten|pregnant|pregnancy|fever|cough|bimari|rog|dawai|ilaj|ilaaj|madhumeh|weight loss|lose weight|slim)\b/i;
  return (
    medicalPattern.test(lower) ||
    /(बीमारी|दवाई|इलाज|एलर्जी|मधुमेह|દવા|બીમારી|એલર્જી|ડોક્ટર|ડોકટર)/.test(lower)
  );
}

function isOffTopicQuery(lower: string, meaningfulTerms: string[]): boolean {
  const hasShoppingContext =
    /\b(freshmart|grocery|groceries|shop|buy|cart|order|deliver(?:y)?|price|cost|rate|stock|offer|coupon|discount|fruit|vegetable|dairy|milk|snack|drink|bakery)\b/i.test(
      lower
    );
  if (hasShoppingContext) return false;

  const offTopicPattern =
    /\b(weather|forecast|rain|cricket|ipl|football|world cup|politic(?:s|al)|election|president|prime minister|minister|python|javascript|java|coding|program(?:ming)?|homework|assignment|joke|riddle|movie|song|lyric|actor|actress|capital of|bitcoin|crypto|stock market|share price|horoscope|math|equation|solve)\b/i;
  if (offTopicPattern.test(lower)) return true;

  if (meaningfulTerms.length >= 4 && /\b(who is|what is the capital|write a poem|write code|tell me a joke)\b/i.test(lower)) {
    return true;
  }
  return false;
}

function isRefundOrReturnQuery(lower: string): boolean {
  return (
    /\b(refund|return|replace|replacement|exchange|money back|cancel order|cancel my order|waapas|wapas|pachhu|pachu|return policy)\b/i.test(
      lower
    ) || /(रिफंड|वापसी|रिटर्न|રિફંડ|પાછું)/.test(lower)
  );
}

function isUnconfirmedOrderPlacement(lower: string): boolean {
  return /\b(place (?:an |my |the )?order|confirm (?:an |my |the )?order|complete (?:an |my |the )?order|did my order go through|order this for me|checkout for me|has my order been placed|make (?:an |my )?order)\b/i.test(
    lower
  );
}

function isOrderStatusQuery(lower: string): boolean {
  return (
    /\b(my order|my orders|order status|track|tracking|where is my order|fm-[a-f0-9]+|mera order|maru order)\b/i.test(
      lower
    ) || /(ऑर्डर|ઓર્ડર)/.test(lower)
  );
}

function isOfferQuery(lower: string): boolean {
  return (
    /\b(offer|offers|coupon|coupons|promo|code|discount|discounts|deal|deals|sale|sasta|chhoot|discount code)\b/i.test(
      lower
    ) || /(ऑफर|डिस्काउंट|छूट|ઓફર|ડિસ્કાઉન્ટ)/.test(lower)
  );
}

function isDeliveryPolicyQuery(lower: string): boolean {
  return (
    /\b(delivery|shipping|deliver|zone|radius|fee|charge|charges|free delivery|hub|powai|how far|eta|estimated|how long|how fast|kitna time|kitni der|kab tak|ketlo samay|samay)\b/i.test(
      lower
    ) || /(डिलीवरी|ડિલિવરી|સમય|समय)/.test(lower)
  );
}

function isRecommendationQuery(lower: string): boolean {
  return (
    /\b(recommend|recommendations|suggest groceries|buy again|reorder|for me|for you|order history|past orders|previous order|previous orders|smart pick|smart picks|mere purane order|purane order|maru order history|kya lu|shu lau)\b/i.test(
      lower
    ) || /(सुझाव|पिछले ऑर्डर|રિકમેન્ડ|અગાઉના ઓર્ડર)/.test(lower)
  );
}

export interface OrderRecommendationResult {
  hasHistory: boolean;
  favoriteCategories: string[];
  recommendations: StoreProduct[];
}

/**
 * Recommend real in-stock products grounded strictly in the customer's D1 order history
 * (prioritizing repeat "buy again" staples, then top-rated items from their favorite categories).
 */
export function buildOrderRecommendations(
  storeData: StoreDataContext,
  limit = 6
): OrderRecommendationResult {
  const validOrders = (storeData.orders || []).filter((o) => o.status !== "Cancelled");
  if (!storeData.isAuthenticated || validOrders.length === 0) {
    return { hasHistory: false, favoriteCategories: [], recommendations: [] };
  }

  const inStockCatalog = sortPreferredProducts(
    storeData.products.filter((p) => p.inStock && p.stock > 0)
  );
  const byBaseName = new Map<string, StoreProduct>();
  for (const prod of inStockCatalog) {
    const key = getBaseProductName(prod.name) || prod.id;
    if (!byBaseName.has(key)) byBaseName.set(key, prod);
  }

  const itemFrequency = new Map<string, number>();
  const categoryFrequency = new Map<string, number>();

  for (const order of validOrders) {
    for (const item of order.items || []) {
      const baseKey = getBaseProductName(item.name);
      if (!baseKey) continue;
      const qty = Math.max(1, Number(item.quantity) || 1);
      itemFrequency.set(baseKey, (itemFrequency.get(baseKey) || 0) + qty);

      const matchedProd = byBaseName.get(baseKey);
      if (matchedProd?.category) {
        categoryFrequency.set(
          matchedProd.category,
          (categoryFrequency.get(matchedProd.category) || 0) + qty
        );
      }
    }
  }

  const repeatPicks = Array.from(itemFrequency.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([key]) => byBaseName.get(key))
    .filter((p): p is StoreProduct => Boolean(p));

  const favoriteCategories = Array.from(categoryFrequency.entries())
    .sort((a, b) => b[1] - a[1])
    .map(([cat]) => cat);

  const selected: StoreProduct[] = [];
  const usedKeys = new Set<string>();

  for (const prod of repeatPicks) {
    const key = getBaseProductName(prod.name) || prod.id;
    if (!usedKeys.has(key)) {
      usedKeys.add(key);
      selected.push(prod);
      if (selected.length >= Math.max(1, Math.min(limit, repeatPicks.length, Math.ceil(limit / 2)))) {
        break;
      }
    }
  }

  if (selected.length < limit && favoriteCategories.length > 0) {
    const favSet = new Set(favoriteCategories.slice(0, 3));
    const complementary = inStockCatalog.filter((p) => {
      const key = getBaseProductName(p.name) || p.id;
      return !usedKeys.has(key) && favSet.has(p.category);
    });
    for (const prod of complementary) {
      const key = getBaseProductName(prod.name) || prod.id;
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        selected.push(prod);
        if (selected.length >= limit) break;
      }
    }
  }

  if (selected.length < limit) {
    for (const prod of repeatPicks) {
      const key = getBaseProductName(prod.name) || prod.id;
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        selected.push(prod);
        if (selected.length >= limit) break;
      }
    }
  }

  return {
    hasHistory: true,
    favoriteCategories,
    recommendations: selected.slice(0, limit),
  };
}

function isHealthyGeneralQuery(lower: string, expandedTerms: string[]): boolean {
  const asksHealthy = /\b(healthy|nutritious|fitness|gym|diet|protein|wellness)\b/i.test(lower);
  if (!asksHealthy) return false;
  const specificCategories = new Set(["fruit", "vegetable", "dairy", "milk", "spinach", "paneer", "dahi", "curd", "apple", "banana", "broccoli", "avocado"]);
  return !expandedTerms.some((t) => specificCategories.has(t));
}

function isGreetingOrUnclear(lower: string, meaningfulTerms: string[]): boolean {
  if (/^(hi|hello|hey|hii|namaste|namaskar|kem cho|kemchho|helo|good morning|good evening|help|menu|\?)+$/i.test(lower.trim())) {
    return true;
  }
  return meaningfulTerms.length === 0 || (meaningfulTerms.length === 1 && meaningfulTerms[0].length <= 2);
}

export function generateGroundedReply(
  rawMessage: string,
  storeData: StoreDataContext,
  _history: ChatTurn[] = []
): AssistantReply {
  const message = String(rawMessage || "").trim().slice(0, 500);
  const { language, script } = detectCustomerLanguage(message);
  const { rawLower, expandedTerms, meaningfulTerms } = tokenizeNormalized(message);

  // Rule 8: Medical & allergy disclaimer takes highest precedence
  if (isMedicalOrAllergyQuery(rawLower)) {
    return {
      reply: localize(language, script, {
        en: "I can't give medical advice or health claims. For health or allergy questions, please check the product label and consult a doctor.",
        hiRoman: "Main medical advice nahi de sakta. Health ya allergy ke liye kripya product label check karein aur doctor se consult karein.",
        hiDeva: "मैं चिकित्सीय सलाह नहीं दे सकता। स्वास्थ्य या एलर्जी के लिए कृपया प्रोडक्ट का लेबल जांचें और डॉक्टर से सलाह लें।",
        guRoman: "Hu medical salah aapi shaku nahi. Health ke allergy mate krupaya product label check karo ane doctor ni salah lo.",
        guScript: "હું મેડિકલ સલાહ આપી શકતો નથી. હેલ્થ કે એલર્જી માટે કૃપા કરીને પ્રોડક્ટ લેબલ તપાસો અને ડૉક્ટરની સલાહ લો.",
      }),
      language,
      intent: "medical_safety",
      products: [],
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "none",
    };
  }

  // Rule 9: FreshMart & shopping only
  if (isOffTopicQuery(rawLower, meaningfulTerms)) {
    return {
      reply: localize(language, script, {
        en: "I only help with FreshMart groceries, prices, stock, offers, delivery, and orders. What would you like to shop for today?",
        hiRoman: "Main sirf FreshMart ke groceries, prices, stock, offers aur orders mein madad kar sakta hoon. Aaj aapko kaunsa item dekhna hai?",
        hiDeva: "मैं केवल FreshMart के किराना सामान, कीमत, स्टॉक, ऑफर और ऑर्डर में मदद कर सकता हूँ। आज आप क्या खरीदना चाहेंगे?",
        guRoman: "Hu fakt FreshMart na groceries, bhav, stock, offers ane orders ma madad kari shaku chhu. Aaje tamare shu kharidvu chhe?",
        guScript: "હું ફક્ત FreshMart ના કરિયાણા, ભાવ, સ્ટોક, ઓફર અને ઓર્ડરમાં મદદ કરી શકું છું. આજે તમારે શું ખરીદવું છે?",
      }),
      language,
      intent: "off_topic",
      products: [],
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "none",
    };
  }

  // Rules 1, 2 & 7: No unverified return policy or fake refund confirmation
  if (isRefundOrReturnQuery(rawLower)) {
    return {
      reply: localize(language, script, {
        en: "I don't have that information. Please contact our staff.",
        hiRoman: "Mujhe returns ya refund ki jaankari nahi hai. Please contact our staff.",
        hiDeva: "मेरे पास रिटर्न या रिफंड की जानकारी उपलब्ध नहीं है। कृपया हमारे स्टाफ से संपर्क करें।",
        guRoman: "Maari paase return ke refund ni mahiti nathi. Please contact our staff.",
        guScript: "મારી પાસે રિટર્ન કે રિફંડની માહિતી નથી. કૃપા કરીને અમારા સ્ટાફનો સંપર્ક કરો.",
      }),
      language,
      intent: "missing_info",
      products: [],
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "none",
    };
  }

  // Rule 7: Never claim an order is placed/done unless system confirms it
  if (isUnconfirmedOrderPlacement(rawLower)) {
    return {
      reply: localize(language, script, {
        en: "No order has been placed yet. Please add items to your cart and tap Place Order in Checkout to confirm it.",
        hiRoman: "Abhi koi order place nahi hua hai. Confirm karne ke liye items cart mein add karke Checkout mein Place Order dabayein.",
        hiDeva: "अभी कोई ऑर्डर प्लेस नहीं हुआ है। ऑर्डर कन्फर्म करने के लिए कार्ट में आइटम जोड़ें और चेकआउट में Place Order दबाएं।",
        guRoman: "Haju koi order place thayo nathi. Confirm karva mate cart ma items add kari Checkout ma Place Order dabavo.",
        guScript: "હજુ કોઈ ઓર્ડર પ્લેસ થયો નથી. ઓર્ડર કન્ફર્મ કરવા માટે કાર્ટમાં આઇટમ્સ ઉમેરી Checkout માં Place Order દબાવો.",
      }),
      language,
      intent: "order_status",
      products: [],
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "open_cart",
    };
  }

  // Rules 1 & 7: Confirmed order tracking strictly from authenticated D1 orders
  if (isOrderStatusQuery(rawLower)) {
    const idMatch = rawLower.match(/fm-[a-f0-9]+/i);
    if (!storeData.isAuthenticated) {
      return {
        reply: localize(language, script, {
          en: "Please sign in first so I can check your confirmed FreshMart orders, or contact our staff for help.",
          hiRoman: "Apne confirmed orders dekhne ke liye kripya pehle sign in karein, ya hamare staff se contact karein.",
          hiDeva: "अपने कन्फर्म ऑर्डर देखने के लिए कृपया पहले साइन इन करें, या हमारे स्टाफ से संपर्क करें।",
          guRoman: "Tamara confirmed orders jova mate krupaya pahela sign in karo, athva amara staff no sampark karo.",
          guScript: "તમારા કન્ફર્મ થયેલા ઓર્ડર જોવા માટે કૃપા કરીને પહેલા સાઇન ઇન કરો, અથવા અમારા સ્ટાફનો સંપર્ક કરો.",
        }),
        language,
        intent: "order_status",
        products: [],
        alternatives: [],
        offers: [],
        orders: [],
        actionType: "none",
      };
    }

    const matchedOrder = idMatch
      ? storeData.orders.find((o) => o.orderId.toLowerCase() === idMatch[0].toLowerCase())
      : storeData.orders[0];

    if (!matchedOrder) {
      return {
        reply: localize(language, script, {
          en: idMatch
            ? `I could not find a confirmed order ${idMatch[0].toUpperCase()} on your account. Please contact our staff if you need help.`
            : "I don't see any confirmed orders on your account yet. Please contact our staff if you expected one.",
          hiRoman: "Aapke account par abhi koi confirmed order nahi mila. Madad ke liye kripya hamare staff se contact karein.",
          hiDeva: "आपके अकाउंट पर अभी कोई कन्फर्म ऑर्डर नहीं मिला। मदद के लिए कृपया हमारे स्टाफ से संपर्क करें।",
          guRoman: "Tamara account par haju koi confirmed order malyo nathi. Madad mate krupaya staff no sampark karo.",
          guScript: "તમારા એકાઉન્ટ પર હજુ કોઈ કન્ફર્મ ઓર્ડર મળ્યો નથી. મદદ માટે કૃપા કરીને સ્ટાફનો સંપર્ક કરો.",
        }),
        language,
        intent: "order_status",
        products: [],
        alternatives: [],
        offers: [],
        orders: [],
        actionType: "open_tracking",
      };
    }

    return {
      reply: localize(language, script, {
        en: `Your confirmed order ${matchedOrder.orderId} is currently "${matchedOrder.status}" for ₹${matchedOrder.totalAmount} (estimated ${matchedOrder.estimatedDeliveryMinutes} mins).`,
        hiRoman: `Aapka confirmed order ${matchedOrder.orderId} abhi "${matchedOrder.status}" hai, total ₹${matchedOrder.totalAmount} (lagbhag ${matchedOrder.estimatedDeliveryMinutes} mins).`,
        hiDeva: `आपका कन्फर्म ऑर्डर ${matchedOrder.orderId} अभी "${matchedOrder.status}" है, कुल ₹${matchedOrder.totalAmount} (अनुमानित ${matchedOrder.estimatedDeliveryMinutes} मिनट)।`,
        guRoman: `Tamaro confirmed order ${matchedOrder.orderId} haal "${matchedOrder.status}" chhe, total ₹${matchedOrder.totalAmount} (andajit ${matchedOrder.estimatedDeliveryMinutes} mins).`,
        guScript: `તમારો કન્ફર્મ ઓર્ડર ${matchedOrder.orderId} હાલ "${matchedOrder.status}" છે, કુલ ₹${matchedOrder.totalAmount} (અંદાજિત ${matchedOrder.estimatedDeliveryMinutes} મિનિટ).`,
      }),
      language,
      intent: "order_status",
      products: [],
      alternatives: [],
      offers: [],
      orders: [matchedOrder],
      actionType: "open_tracking",
    };
  }

  // Rule 1: Offers strictly from active server coupons
  if (isOfferQuery(rawLower)) {
    const shownOffers = storeData.offers.slice(0, 4);
    if (shownOffers.length === 0) {
      return {
        reply: localize(language, script, {
          en: "I don't have that information. Please contact our staff.",
          hiRoman: "Abhi koi active offer data mein nahi hai. Please contact our staff.",
          hiDeva: "अभी कोई सक्रिय ऑफर उपलब्ध नहीं है। कृपया हमारे स्टाफ से संपर्क करें।",
          guRoman: "Haal koi offer store data ma nathi. Please contact our staff.",
          guScript: "હાલ કોઈ ઓફર ઉપલબ્ધ નથી. કૃપા કરીને અમારા સ્ટાફનો સંપર્ક કરો.",
        }),
        language,
        intent: "missing_info",
        products: [],
        alternatives: [],
        offers: [],
        orders: [],
        actionType: "none",
      };
    }

    const offerSummary = shownOffers
      .map((o) => `${o.code} (${o.label}${o.minOrder > 0 ? `, min ₹${o.minOrder}` : ""})`)
      .join(", ");

    return {
      reply: localize(language, script, {
        en: `Active FreshMart promo codes in our store data are: ${offerSummary}. Apply any code in your Cart Drawer at checkout.`,
        hiRoman: `FreshMart ke active offers ye hain: ${offerSummary}. Checkout par Cart Drawer mein code apply kar sakte hain.`,
        hiDeva: `FreshMart के सक्रिय ऑफर ये हैं: ${offerSummary}। आप चेकआउट पर कार्ट में कोड लगा सकते हैं।`,
        guRoman: `FreshMart na active offers aa chhe: ${offerSummary}. Checkout vakhte Cart ma code apply kari shako chho.`,
        guScript: `FreshMart ના સક્રિય ઓફર્સ આ છે: ${offerSummary}. ચેકઆઉટ સમયે કાર્ટમાં કોડ લાગુ કરી શકો છો.`,
      }),
      language,
      intent: "offers",
      products: [],
      alternatives: [],
      offers: shownOffers,
      orders: [],
      actionType: "open_cart",
    };
  }

  // Rule 1 & 7: Delivery policy + verified ETA (for active order or hub calculation)
  if (isDeliveryPolicyQuery(rawLower)) {
    const d = storeData.delivery;
    const minMinutes = 10;
    const maxMinutes = Math.max(10, Math.round(d.maxRadiusKm * 4 + 8));
    const activeOrder = storeData.isAuthenticated
      ? storeData.orders.find((o) => o.status !== "Delivered" && o.status !== "Cancelled")
      : undefined;

    if (activeOrder) {
      return {
        reply: localize(language, script, {
          en: `Your active order ${activeOrder.orderId} is "${activeOrder.status}" with an estimated delivery time of ~${activeOrder.estimatedDeliveryMinutes} mins. Delivery from ${d.hubName} (up to ${d.maxRadiusKm} km) is ₹${d.deliveryFee} or free above ₹${d.freeDeliveryAbove}.`,
          hiRoman: `Aapke active order ${activeOrder.orderId} ka status "${activeOrder.status}" hai aur estimated delivery time ~${activeOrder.estimatedDeliveryMinutes} mins hai. ${d.hubName} (${d.maxRadiusKm} km) se delivery ₹${d.deliveryFee} hai, ₹${d.freeDeliveryAbove} se upar FREE.`,
          hiDeva: `आपके सक्रिय ऑर्डर ${activeOrder.orderId} की स्थिति "${activeOrder.status}" है और अनुमानित डिलीवरी समय ~${activeOrder.estimatedDeliveryMinutes} मिनट है। ₹${d.deliveryFee} शुल्क (₹${d.freeDeliveryAbove} से ऊपर मुफ्त)।`,
          guRoman: `Tamaro active order ${activeOrder.orderId} "${activeOrder.status}" chhe ane andajit delivery time ~${activeOrder.estimatedDeliveryMinutes} mins chhe. Delivery ₹${d.deliveryFee} chhe (₹${d.freeDeliveryAbove} upar FREE).`,
          guScript: `તમારો સક્રિય ઓર્ડર ${activeOrder.orderId} "${activeOrder.status}" છે અને અંદાજિત ડિલિવરી સમય ~${activeOrder.estimatedDeliveryMinutes} મિનિટ છે.`,
        }),
        language,
        intent: "delivery_policy",
        products: [],
        alternatives: [],
        offers: [],
        orders: [activeOrder],
        actionType: "open_tracking",
      };
    }

    return {
      reply: localize(language, script, {
        en: `We deliver within ${d.maxRadiusKm} km of ${d.hubName}; estimated delivery time is ${minMinutes}–${maxMinutes} mins based on your pin distance at checkout. Delivery is ₹${d.deliveryFee} per order and free above ₹${d.freeDeliveryAbove}.`,
        hiRoman: `Hum ${d.hubName} se ${d.maxRadiusKm} km ke andar delivery karte hain; distance ke hisab se estimated delivery time ${minMinutes}–${maxMinutes} mins checkout par dikhta hai. Delivery fee ₹${d.deliveryFee} hai (₹${d.freeDeliveryAbove} se upar FREE).`,
        hiDeva: `हम ${d.hubName} से ${d.maxRadiusKm} किमी के भीतर डिलीवरी करते हैं; दूरी के अनुसार अनुमानित समय ${minMinutes}–${maxMinutes} मिनट चेकआउट पर दिखता है। शुल्क ₹${d.deliveryFee} (₹${d.freeDeliveryAbove} से ऊपर मुफ्त)।`,
        guRoman: `Ame ${d.hubName} thi ${d.maxRadiusKm} km ni andar delivery kariye chhiye; distance mujab andajit samay ${minMinutes}–${maxMinutes} mins checkout par dekhay chhe. Delivery fee ₹${d.deliveryFee} chhe (₹${d.freeDeliveryAbove} upar FREE).`,
        guScript: `અમે ${d.hubName} થી ${d.maxRadiusKm} કિમીની અંદર ડિલિવરી કરીએ છીએ; અંતર મુજબ અંદાજિત સમય ${minMinutes}–${maxMinutes} મિનિટ ચેકઆઉટ પર દેખાય છે.`,
      }),
      language,
      intent: "delivery_policy",
      products: [],
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "none",
    };
  }

  // Smart recommendations strictly from verified customer D1 order history
  if (isRecommendationQuery(rawLower)) {
    const recResult = buildOrderRecommendations(storeData, 4);
    if (!storeData.isAuthenticated) {
      return {
        reply: localize(language, script, {
          en: "Please sign in so I can recommend in-stock items from your past FreshMart orders, or tell me what category you'd like to shop!",
          hiRoman: "Apne purane orders ke hisab se suggestions dekhne ke liye kripya sign in karein, ya batayein aapko kaunsi category chahiye?",
          hiDeva: "अपने पिछले ऑर्डर के आधार पर सुझाव देखने के लिए कृपया साइन इन करें, या बताएं कि आपको कौनसी श्रेणी देखनी है?",
          guRoman: "Tamara agau na orders mujab suggestions jova mate krupaya sign in karo, ke tamne kai category joiye te kaho?",
          guScript: "તમારા અગાઉના ઓર્ડર મુજબ સૂચનો જોવા માટે કૃપા કરીને સાઇન ઇન કરો, અથવા તમને કઈ કેટેગરી જોઈએ તે જણાવો?",
        }),
        language,
        intent: "recommendations",
        products: [],
        alternatives: [],
        offers: [],
        orders: [],
        actionType: "none",
      };
    }

    if (!recResult.hasHistory || recResult.recommendations.length === 0) {
      return {
        reply: localize(language, script, {
          en: "You don't have any past orders yet for personalized picks. Which category would you like to browse — fruits, vegetables, or dairy?",
          hiRoman: "Aapke account par abhi purane orders nahi hain. Batayein aapko kaunsa item chahiye — fruits, vegetables ya dairy?",
          hiDeva: "आपके अकाउंट पर अभी कोई पिछला ऑर्डर नहीं है। बताएं आपको क्या चाहिए — फल, सब्जियां या डेयरी?",
          guRoman: "Tamara account par haju agau na orders nathi. Tamne shu joiye — fruits, vegetables ke dairy?",
          guScript: "તમારા એકાઉન્ટ પર હજુ અગાઉના ઓર્ડર નથી. તમારે શું જોઈએ — ફળો, શાકભાજી કે ડેરી?",
        }),
        language,
        intent: "recommendations",
        products: [],
        alternatives: [],
        offers: [],
        orders: [],
        actionType: "none",
      };
    }

    const summary = recResult.recommendations.map(formatProductSnippet).join(", ");
    return {
      reply: localize(language, script, {
        en: `Based on your past FreshMart orders, these in-stock picks are ready to reorder: ${summary}. Tap Add on any item to place it in your cart.`,
        hiRoman: `Aapke purane FreshMart orders ke hisab se ye in-stock items recommend kiye hain: ${summary}. Cart mein dalne ke liye Add dabayein.`,
        hiDeva: `आपके पिछले FreshMart ऑर्डर के आधार पर ये उपलब्ध आइटम सुझाये हैं: ${summary}। कार्ट में जोड़ने के लिए Add दबाएं।`,
        guRoman: `Tamara agau na FreshMart orders mujab aa in-stock items recommend karya chhe: ${summary}. Cart ma umerva mate Add dabavo.`,
        guScript: `તમારા અગાઉના FreshMart ઓર્ડર મુજબ આ ઉપલબ્ધ આઇટમ્સ સૂચવ્યા છે: ${summary}. કાર્ટમાં ઉમેરવા Add દબાવો.`,
      }),
      language,
      intent: "recommendations",
      products: recResult.recommendations,
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "open_cart",
    };
  }

  // Rule 5: Unclear healthy query -> ask one short question
  if (isHealthyGeneralQuery(rawLower, expandedTerms)) {
    return {
      reply: localize(language, script, {
        en: "Sure! What type of healthy food would you like — fresh fruits, green vegetables, or A2 dairy?",
        hiRoman: "Zaroor! Aapko kis tarah ka healthy food chahiye — fresh fruits, green vegetables, ya dairy items?",
        hiDeva: "ज़रूर! आपको किस तरह का हेल्दी खाना चाहिए — ताज़ा फल, हरी सब्जियां, या डेयरी?",
        guRoman: "Chokkas! Tamare keva prakar no healthy kharak joiye chhe — fresh fruits, green vegetables, ke dairy?",
        guScript: "ચોક્કસ! તમારે કેવા પ્રકારનો હેલ્ધી ખોરાક જોઈએ છે — તાજા ફળો, લીલા શાકભાજી, કે ડેરી?",
      }),
      language,
      intent: "clarify_healthy",
      products: [],
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "none",
    };
  }

  // Rule 5: Greeting or unclear request -> ask one short question
  if (isGreetingOrUnclear(rawLower, meaningfulTerms)) {
    return {
      reply: localize(language, script, {
        en: "Hi! How can I help you shop at FreshMart today — which item, price, or offer are you looking for?",
        hiRoman: "Namaste! FreshMart par aaj aapko kya chahiye — kaunsa item, price, ya offer dekhna hai?",
        hiDeva: "नमस्ते! FreshMart पर आज आपको कौनसा सामान, कीमत या ऑफर देखना है?",
        guRoman: "Namaste! FreshMart par aaje tamare kai vastu, bhav, ke offer jovo chhe?",
        guScript: "નમસ્તે! FreshMart પર આજે તમારે કઈ વસ્તુ, ભાવ કે ઓફર જોવો છે?",
      }),
      language,
      intent: "clarify_unclear",
      products: [],
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "none",
    };
  }

  // Rules 1, 2, 4, 6: Product search from live STORE DATA
  const matched = findMatchingProducts(expandedTerms, storeData.products);

  if (matched.length === 0) {
    return {
      reply: localize(language, script, {
        en: "I don't have that information. Please contact our staff.",
        hiRoman: "Yeh item ya jaankari store data mein nahi mili. Please contact our staff.",
        hiDeva: "यह आइटम या जानकारी अभी स्टोर डेटा में नहीं है। कृपया हमारे स्टाफ से संपर्क करें।",
        guRoman: "Aa vastu ke mahiti store data ma nathi. Please contact our staff.",
        guScript: "આ વસ્તુ કે માહિતી અમારા સ્ટોર ડેટામાં નથી. કૃપા કરીને અમારા સ્ટાફનો સંપર્ક કરો.",
      }),
      language,
      intent: "missing_info",
      products: [],
      alternatives: [],
      offers: [],
      orders: [],
      actionType: "none",
    };
  }

  const inStockMatches = dedupeByBaseName(
    matched.filter((p) => p.inStock && p.stock > 0),
    4
  );

  // Rule 6: Requested item is out of stock -> say so and suggest up to 2 in-stock alternatives from STORE DATA
  if (inStockMatches.length === 0) {
    const outItem = matched[0];
    const alternatives = dedupeByBaseName(
      sortPreferredProducts(
        storeData.products.filter(
          (p) =>
            p.inStock &&
            p.stock > 0 &&
            p.category === outItem.category &&
            getBaseProductName(p.name) !== getBaseProductName(outItem.name)
        )
      ),
      2
    );

    const altText =
      alternatives.length > 0
        ? alternatives.map(formatProductSnippet).join(" or ")
        : "";

    return {
      reply: localize(language, script, {
        en: altText
          ? `${outItem.name} is currently out of stock. You can try these in-stock options instead: ${altText}.`
          : `${outItem.name} is currently out of stock, and I don't have similar in-stock alternatives right now. Please contact our staff.`,
        hiRoman: altText
          ? `${outItem.name} abhi out of stock hai. Iske badle ye in-stock options dekh sakte hain: ${altText}.`
          : `${outItem.name} abhi out of stock hai aur abhi koi aur vikalp store data mein nahi hai. Please contact our staff.`,
        hiDeva: altText
          ? `${outItem.name} अभी आउट ऑफ स्टॉक है। इसके बदले आप ये उपलब्ध विकल्प देख सकते हैं: ${altText}।`
          : `${outItem.name} अभी आउट ऑफ स्टॉक है और अभी कोई विकल्प उपलब्ध नहीं है। कृपया हमारे स्टाफ से संपर्क करें।`,
        guRoman: altText
          ? `${outItem.name} haal out of stock chhe. Tena badle aa in-stock vikalpo joi shako chho: ${altText}.`
          : `${outItem.name} haal out of stock chhe ane koi bija vikalpo nathi. Please contact our staff.`,
        guScript: altText
          ? `${outItem.name} હાલ આઉટ ઓફ સ્ટોક છે. તેના બદલે તમે આ ઉપલબ્ધ વિકલ્પો જોઈ શકો છો: ${altText}.`
          : `${outItem.name} હાલ આઉટ ઓફ સ્ટોક છે અને બીજા વિકલ્પો નથી. કૃપા કરીને અમારા સ્ટાફનો સંપર્ક કરો.`,
      }),
      language,
      intent: "out_of_stock",
      products: [],
      alternatives,
      offers: [],
      orders: [],
      actionType: alternatives.length > 0 ? "open_cart" : "none",
    };
  }

  // Up to 4 items shown with pack size and price in 1-3 friendly sentences
  const itemSummary = inStockMatches.map(formatProductSnippet).join(", ");
  return {
    reply: localize(language, script, {
      en: `Here are the in-stock FreshMart items matching your search: ${itemSummary}. You can tap Add on any item to place it in your cart.`,
      hiRoman: `Aapke search ke liye ye FreshMart items in stock hain: ${itemSummary}. Cart mein dalne ke liye Add dabayein.`,
      hiDeva: `आपकी खोज के लिए ये FreshMart आइटम स्टॉक में उपलब्ध हैं: ${itemSummary}। कार्ट में जोड़ने के लिए Add दबाएं।`,
      guRoman: `Tamara search mate aa FreshMart items stock ma chhe: ${itemSummary}. Cart ma umerva mate Add dabavo.`,
      guScript: `તમારી શોધ માટે આ FreshMart આઇટમ્સ સ્ટોકમાં છે: ${itemSummary}. કાર્ટમાં ઉમેરવા માટે Add દબાવો.`,
    }),
    language,
    intent: "products",
    products: inStockMatches,
    alternatives: [],
    offers: [],
    orders: [],
    actionType: "open_cart",
  };
}
