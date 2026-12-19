import type {
  CategoryItem,
  CouponConfig,
  FooterLink,
  LocationEntry,
  PolicyDoc,
  Product,
  SocialEntry,
  SocialFeedUrls,
} from "@/types/farminix";
import { buildWhatsappUrl } from "./utils";

export const SITE_HEADER_CONFIG = {
  logoUrl: "/sites/farminix/farminix_logo.webp",
  logoAlt: "Farminix Logo",
  cartButtonText: "Cart",
};

export const HERO_CONFIG = {
  enabled: true,
  altText: "Farminix Fresh Groceries",
  bannerImage: "/sites/farminix/banner-hero-ambassador.webp",
  shopNowUrl: "/products",
  buttonText: "Shop now",
};

export const FEATURED_OFFER_CONFIG = {
  enabled: true,
  productId: "r1",
  eyebrow: "FAMILY FAVOURITE • LIMITED TIME PRICE",
  title: "Make room for one more helping.",
  description:
    "Farminix Family Choice Rice — a generous 26 kg pack for everyday family meals.",
  ctaText: "Shop Family Choice Rice",
  image: "/sites/farminix/farminix_rice_front.webp",
  backgroundStart: "#4a1c72",
  backgroundEnd: "#261444",
  accentColor: "#f7c95e",
};

export const CATEGORY_SECTION_CONFIG = {
  enabled: true,
  title: "A little colour for your kitchen",
  subtitle: "From the everyday to the extraordinary, find your next favourite.",
  seeAllText: "Explore the store",
  seeAllUrl: "/products",
};

export const CATEGORIES: CategoryItem[] = [
  {
    id: "rice",
    name: "Rice",
    image: "/sites/farminix/pack-rice-studio.webp",
    items: ["Family Choice Rice", "26 Kg Bag"],
    enabled: true,
    itemCount: 0,
  },
  {
    id: "oils",
    name: "Oils",
    image: "/sites/farminix/pack-groundnut-oil.webp",
    items: ["Groundnut Oil"],
    enabled: true,
    itemCount: 0,
  },
  {
    id: "grocery",
    name: "Grocery",
    image: "/sites/farminix/pack-grocery-dal.webp",
    items: ["Dal", "Sugar"],
    enabled: true,
    itemCount: 0,
  },
  {
    id: "powders",
    name: "Powders",
    image: "/sites/farminix/pack-powders-duo.webp",
    items: ["Chilly Powder", "Turmeric Powder", "Coriander Powder"],
    enabled: true,
    itemCount: 0,
  },
  {
    id: "spices",
    name: "Spices",
    image: "/sites/farminix/pack-whole-spices.webp",
    items: ["Red Chilly", "Cloves", "Cumin", "Cardamom pod"],
    enabled: true,
    itemCount: 0,
  },
  {
    id: "dry-fruits",
    name: "Dry Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
    items: ["Cashew Nuts", "Almonds", "Kishmish", "Pistachios", "Peanuts"],
    enabled: true,
    itemCount: 0,
  },
];

export const SUBCATEGORY_FILTERS: Record<string, string[]> = {
  Powders: ["Chilly Powder", "Turmeric Powder", "Coriander Powder"],
  Spices: ["Red Chilly", "Cloves", "Cumin", "Cardamom pod"],
  "Dry Fruits": ["Cashew Nuts", "Almonds", "Kishmish", "Pistachios", "Peanuts"],
  Grocery: ["Dal", "Sugar"],
  Oils: ["Groundnut Oil"],
  "Rice & Grains": ["Family Choice Rice", "26 Kg Bags"],
};

export const SUBCATEGORY_KEYWORDS: Record<string, string[]> = {
  "Chilly Powder": ["chilly powder"],
  "Turmeric Powder": ["turmeric"],
  "Coriander Powder": ["coriander"],
  "Red Chilly": ["red chilly", "chilli"],
  Cloves: ["cloves"],
  Cumin: ["cumin"],
  "Cardamom pod": ["cardamom"],
  "Cashew Nuts": ["cashew"],
  Almonds: ["almond"],
  Kishmish: ["kishmish", "raisin"],
  Pistachios: ["pistachio"],
  Peanuts: ["peanut"],
  Dal: ["dal"],
  Sugar: ["sugar"],
  "Groundnut Oil": ["groundnut oil"],
  "Family Choice Rice": ["family choice", "rice", "farminix", "26kg", "26 kg"],
  "26 Kg Bags": ["26kg", "26 kg", "bag", "bags"],
};

function createCatalogItem(params: {
  id: string;
  name: string;
  category: string;
  image: string;
  description: string;
  inspiration: string;
}): Product {
  const { id, name, category, image, description, inspiration } = params;
  const lower = name.toLowerCase();
  const catLower = category.toLowerCase();
  return {
    id,
    name,
    brand: "",
    category,
    image,
    price: 0,
    oldPrice: 0,
    discountPercentage: 0,
    weight: "",
    weightOptions: [],
    badges: [],
    enabled: true,
    inStock: false,
    stockCount: 0,
    catalogOnly: true,
    description,
    ingredients: [name],
    galleryImages: [],
    reviewsList: [],
    specifications: [],
    nutritionalInfo: {},
    deliveryTime: "",
    storageInstructions:
      "Keep in a clean, cool, dry place away from direct sunlight and moisture. Once opened, transfer to an airtight container.",
    howToUse: [
      `Add ${lower} to your recipe as needed, adjusting to your preferred taste and cooking method.`,
      "Follow the preparation method for your chosen recipe.",
    ],
    benefits: [
      `A handy pantry choice for home cooks who enjoy ${lower} in their everyday recipes.`,
      "Useful across familiar family meals, from quick weekday cooking to special recipes.",
      "Store in a cool, dry place and keep sealed between uses.",
      inspiration,
      `Pairs naturally with the ingredients and flavours used in ${catLower} recipes.`,
    ],
    highlights: [
      {
        icon: "🌿",
        title: "Made for everyday cooking",
        desc: description,
      },
      {
        icon: "🍽️",
        title: "Easy to use",
        desc: `${name} fits naturally into familiar recipes and everyday meals.`,
      },
      {
        icon: "📦",
        title: "Product details in your hands",
        desc: "Farminix can update pack, sourcing, and verified product information from the admin catalog.",
      },
      {
        icon: "🍽️",
        title: "Kitchen inspiration",
        desc: inspiration,
      },
      {
        icon: "🌿",
        title: "A versatile pantry choice",
        desc: `Keep ${lower} on hand for familiar recipes and everyday meals.`,
      },
    ],
    faqs: [
      {
        question: `How can I use ${name}?`,
        answer: description,
      },
      {
        question: "When will pack and price details be available?",
        answer:
          "Farminix is preparing verified pack, price, and availability information for this listing.",
      },
    ],
  };
}

export const PRODUCTS: Product[] = [
  {
    id: "r1",
    name: "Farminix Family Choice Rice",
    brand: "Farminix",
    category: "Rice",
    image: "/sites/farminix/farminix_rice_front.webp",
    galleryImages: [
      "/sites/farminix/farminix_rice_back.webp",
      "/sites/farminix/pack-rice-studio.webp",
    ],
    price: 2400,
    oldPrice: 3000,
    discountPercentage: 20,
    weight: "26 Kg",
    weightOptions: ["26 Kg"],
    badges: [
      "Farminix Official",
      "100% Genuine",
      "Direct from Mill",
      "26 Kg Family Bag",
    ],
    enabled: true,
    inStock: true,
    stockCount: 150,
    catalogOnly: false,
    description:
      "Farminix Family Choice Rice is safely selected from quality harvests across India's fertile rice-growing regions. Every grain is chosen for its consistency, purity, and taste, tested in professional facilities, processed, and hygienically packed to deliver fresh, wholesome rice for your family's everyday meals.",
    ingredients: ["100% Quality Harvest Milled Rice (Premium Select Grains)"],
    benefits: [
      "Every single grain is selected for uniform length, smooth texture, and non-sticky cooking.",
      "Rich in clean complex carbohydrates for sustained all-day energy with 0g Fat and 0mg Sodium.",
      "Hygienically machine-cleaned, de-stoned, and packed under strict FSSAI food safety regulations.",
      "Economical 26 Kg family bag size providing 260+ hearty servings for joint families and gatherings.",
    ],
    howToUse: [
      "Open Pan: Bring a large pan of water to a rolling boil. Add measured rice, return to a medium boil and cook uncovered for 10 min. Drain and rinse with fresh boiling water.",
      "Covered Pan: Put measured rice and cold water into a heavy-based pan. Bring to boil, stir, cover and turn down to a gentle simmer for 10 min. Turn off heat and leave covered for 5 min.",
      "Microwave: Put measured amount of rice and cold water into a deep microwaveable bowl. Cover with cling film pierced 3 times. Cook on high for 8 min. Uncover, stir, and cook for another 8 min.",
    ],
    highlights: [
      {
        icon: "🌾",
        title: "Premium Quality Harvest",
        desc: "Safely selected from India's most fertile rice-growing regions for supreme aroma, texture, and grain integrity.",
      },
      {
        icon: "✅",
        title: "Everyday Family Choice",
        desc: "Tested in professional facilities and hygienically packed to deliver wholesome meals for your family every day.",
      },
      {
        icon: "📦",
        title: "Heavy-Duty 26 Kg Packaging",
        desc: "Durable, heat-sealed, reinforced bulk bag designed to preserve aroma and prevent moisture.",
      },
      {
        icon: "⚡",
        title: "Express Doorstep Delivery",
        desc: "Delivered directly from Farminix local processing units in Guntur straight to your home.",
      },
    ],
    specifications: [
      { label: "Brand", value: "Farminix" },
      { label: "Product Name", value: "Farminix Family Choice Rice" },
      { label: "Net Quantity", value: "26 Kg" },
      { label: "Dietary Preference", value: "100% Vegetarian 🟢" },
      { label: "FSSAI License No.", value: "20126142000933" },
      { label: "Manufactured & Marketed By", value: "Farminix Private Limited" },
      {
        label: "Registered Address",
        value:
          "Flat No 302, Srinivasa Towers, Gorantla, Guntur - 522034, Andhra Pradesh",
      },
      { label: "Customer Contact", value: "+91 7989743595" },
      { label: "Customer Support Email", value: "info@farminix.in" },
      { label: "Official Website", value: "www.farminix.in" },
      { label: "Shelf Life", value: "24 Months from Packaging Date" },
      { label: "Barcode", value: "8908032796002" },
      { label: "Country of Origin", value: "India" },
    ],
    nutritionalInfo: {
      energy: "160 kcal (Per 45g / 1/4 cup serving)",
      protein: "3 g",
      carbs: "37 g (13% DV)",
      fat: "0 g (0% DV)",
      fiber: "1 g",
      sugar: "0 g",
      sodium: "0 mg (0% DV)",
    },
    storageInstructions:
      "Always store bags off the ground in a hygienic, cool, dry place, away from sunlight and moisture. Once opened, store in an airtight container.",
    faqs: [
      {
        question: "What is the exact net weight of this Farminix rice bag?",
        answer:
          "This bag contains exactly 26 Kg of Farminix Family Choice Rice, designed as an economical monthly pack for families.",
      },
      {
        question:
          "Where is Farminix Family Choice Rice packed and distributed from?",
        answer:
          "It is manufactured and marketed by Farminix Private Limited at Srinivasa Towers, Gorantla, Guntur, Andhra Pradesh (FSSAI Lic No: 20126142000933).",
      },
      {
        question:
          "Does this rice bag come with front and back quality guarantee?",
        answer:
          "Yes, both front and back bag specifications are authentic Farminix standards with full barcode and FSSAI traceability.",
      },
      {
        question: "How many servings are in a 26 Kg bag?",
        answer:
          "Based on the standard 45g (1/4 cup) serving size, each 26 Kg pack provides over 260+ wholesome servings.",
      },
    ],
    reviewsList: [
      {
        id: "rice-review-lakshmi",
        date: "",
        rating: 5,
        source: "admin",
        comment:
          "Very good quality rice. It has a nice aroma, cooks evenly, and my whole family loved it.",
        enabled: true,
        userName: "Lakshmi Devi",
      },
      {
        id: "rice-review-ramesh",
        date: "",
        rating: 5,
        source: "admin",
        comment:
          "Fresh, clean and excellent in quality. The rice is perfect for both regular meals and special dishes.",
        enabled: true,
        userName: "Ramesh Kumar",
      },
      {
        id: "rice-review-priya",
        date: "",
        rating: 5,
        source: "admin",
        comment:
          "I really liked the texture and taste. The grains are long and fluffy after cooking. Definitely worth buying again.",
        enabled: true,
        userName: "Priya Sharma",
      },
      {
        id: "rice-review-venkatesh",
        date: "",
        rating: 5,
        source: "admin",
        comment:
          "Excellent rice with consistent quality. It cooks well and tastes great with curries. Highly recommended.",
        enabled: true,
        userName: "Venkatesh Rao",
      },
      {
        id: "rice-review-srinivas",
        date: "",
        rating: 5,
        source: "admin",
        comment:
          "The rice cooks beautifully and the grains stay separate. Great taste and quality for everyday meals.",
        enabled: true,
        userName: "Srinivas R.",
      },
    ],
  },
  createCatalogItem({
    id: "prod-chilly-powder",
    name: "Chilly Powder",
    category: "Powders",
    image: "/sites/farminix/pack-chilly-powder.webp",
    description:
      "A bold, vibrant kitchen staple that brings warmth, colour, and a lively chilli finish to everyday curries, marinades, and snacks.",
    inspiration:
      "Stir into curries, marinades, chutneys, and snack seasonings. Add gradually to suit your preferred heat.",
  }),
  createCatalogItem({
    id: "prod-turmeric-powder",
    name: "Turmeric Powder",
    category: "Powders",
    image: "/sites/farminix/pack-powders-duo.webp",
    description:
      "A golden everyday spice with an earthy aroma, made for dals, curries, rice dishes, and comforting home cooking.",
    inspiration:
      "Use in dals, vegetable curries, rice dishes, and marinades. Add a small amount while cooking so it blends evenly.",
  }),
  createCatalogItem({
    id: "prod-coriander-powder",
    name: "Coriander Powder",
    category: "Powders",
    image: "/sites/farminix/pack-whole-spices.webp",
    description:
      "A fragrant, mellow spice with gentle citrus notes, ideal for building flavour in curries, gravies, and vegetable dishes.",
    inspiration:
      "Add to curries, gravies, vegetable dishes, and spice blends for a rounded coriander flavour.",
  }),
  createCatalogItem({
    id: "prod-red-chilly",
    name: "Red Chilly",
    category: "Spices",
    image: "/sites/farminix/pack-chilly-powder.webp",
    description:
      "Whole red chillies add an aromatic, slow-building heat to tadka, pickles, chutneys, and freshly ground masalas.",
    inspiration:
      "Use whole in tempering, pickle masala, and slow-cooked curries, or crush to add heat to a dish.",
  }),
  createCatalogItem({
    id: "prod-cloves",
    name: "Cloves",
    category: "Spices",
    image: "/sites/farminix/pack-whole-spices.webp",
    description:
      "Warm, aromatic whole cloves bring a deep, gently sweet spice to biryani, chai, marinades, and festive recipes.",
    inspiration:
      "Add whole cloves to biryani, chai, stocks, and slow-cooked dishes; remove whole spices before serving where preferred.",
  }),
  createCatalogItem({
    id: "prod-cumin",
    name: "Cumin",
    category: "Spices",
    image: "/sites/farminix/pack-whole-spices.webp",
    description:
      "Earthy, toasted cumin seeds add a familiar savoury aroma to tadka, dals, rice, and freshly blended spice mixes.",
    inspiration:
      "Toast or temper the seeds for dals, rice, vegetables, and savoury spice blends.",
  }),
  createCatalogItem({
    id: "prod-cardamom-pod",
    name: "Cardamom pod",
    category: "Spices",
    image: "/sites/farminix/pack-whole-spices.webp",
    description:
      "Fragrant green cardamom pods bring a bright, sweet aroma to chai, desserts, biryani, and special occasion cooking.",
    inspiration:
      "Crush lightly for chai and desserts, or add whole to biryani and other fragrant rice dishes.",
  }),
  createCatalogItem({
    id: "prod-cashew-nuts",
    name: "Cashew Nuts",
    category: "Dry Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
    description:
      "Naturally rich, creamy cashews are a versatile pantry favourite for snacking, festive sweets, gravies, and desserts.",
    inspiration:
      "Enjoy as a snack or use in sweets, desserts, breakfast bowls, and creamy gravies.",
  }),
  createCatalogItem({
    id: "prod-almonds",
    name: "Almonds",
    category: "Dry Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
    description:
      "Crunchy almonds bring a delicate nutty flavour to breakfast bowls, sweets, baking, and everyday snacking.",
    inspiration:
      "Enjoy as a snack, or chop into breakfast bowls, sweets, and baked recipes.",
  }),
  createCatalogItem({
    id: "prod-kishmish",
    name: "Kishmish",
    category: "Dry Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
    description:
      "Sweet, chewy raisins add natural fruity notes to pulao, desserts, breakfast bowls, and baked favourites.",
    inspiration:
      "Add to pulao, desserts, breakfast bowls, and baked recipes for a naturally sweet note.",
  }),
  createCatalogItem({
    id: "prod-pistachios",
    name: "Pistachios",
    category: "Dry Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
    description:
      "Distinctive pistachios bring a mellow, buttery crunch to desserts, sweets, garnishes, and mindful snacking.",
    inspiration:
      "Chop for sweets, desserts, breakfast bowls, and garnishes, or enjoy as a snack.",
  }),
  createCatalogItem({
    id: "prod-peanuts",
    name: "Peanuts",
    category: "Dry Fruits",
    image: "/sites/farminix/pack-dry-fruits.webp",
    description:
      "A familiar, satisfying pantry staple for chutneys, snacks, curries, and adding a roasted crunch to meals.",
    inspiration:
      "Use in chutneys, snacks, curries, and savoury dishes; roast or cook according to your recipe.",
  }),
  createCatalogItem({
    id: "prod-dal",
    name: "Dal",
    category: "Grocery",
    image: "/sites/farminix/pack-grocery-dal.webp",
    description:
      "A wholesome everyday pulse for comforting dals, hearty soups, and nourishing family meals. Choose your preferred variety in the product details.",
    inspiration:
      "Use in dals, soups, and hearty family meals. Follow the preparation and cooking method for the selected dal variety.",
  }),
  createCatalogItem({
    id: "prod-sugar",
    name: "Sugar",
    category: "Grocery",
    image: "/sites/farminix/pack-grocery-dal.webp",
    description:
      "A dependable everyday sweetener for tea, coffee, home baking, and favourite Indian desserts.",
    inspiration:
      "Use to sweeten tea and coffee, or as an ingredient in baking and desserts.",
  }),
  createCatalogItem({
    id: "prod-groundnut-oil",
    name: "Groundnut Oil",
    category: "Oils",
    image: "/sites/farminix/pack-groundnut-oil.webp",
    description:
      "A versatile cooking oil with a warm, nutty character, suited to everyday sautéing, frying, and traditional recipes.",
    inspiration:
      "Use for everyday sautéing, frying, and traditional recipes. Follow the heating guidance on the pack.",
  }),
];

export const POPULAR_PRODUCTS_CONFIG = {
  enabled: true,
  title: "Popular Today",
  eyebrow: "A little goodness for every day",
  subtitle: "Browse the Farminix collection.",
  viewAllText: "View All",
  viewAllUrl: "/products",
  featuredProductIds: ["r1"],
};

export const SOCIAL_FEED_DEFAULTS: SocialFeedUrls = {
  facebook: "https://www.facebook.com/p/Farminix-61595330121099/",
  instagram:
    "https://www.instagram.com/reel/DgFU7RDs4Yk/?gwpx=MWdobHhjMXhzbDR5YQ==",
  twitter: "",
  youtube: "",
};

export const SOCIAL_BLOG_CONFIG: {
  enabled: boolean;
  title: string;
  subtitle: string;
  entries: SocialEntry[];
} = {
  enabled: true,
  title: "From Farminix on Instagram",
  subtitle: "Watch the latest updates shared by Farminix.",
  entries: [
    {
      id: "social-1795694199832",
      order: 1,
      title: "farminix",
      caption: "",
      enabled: true,
      mediaUrl:
        "https://www.instagram.com/reel/DgFU7RDs4Yk/?gwpx=MWdobHhjMXhzbDR5YQ==",
      sourceUrl: "",
    },
  ],
};

export const CART_CONFIG = {
  deliveryFee: 40,
  handlingFee: 3,
  couponsEnabled: true,
  emptyCartTitle: "Your cart is empty",
  deliveryTimeText: "10 Mins",
  emptyCartSubtitle:
    "Explore our wide range of fresh groceries and top brand products.",
  emptyCartButtonText: "Start Shopping",
  freeDeliveryThreshold: 500,
  coupons: [
    {
      code: "FARM10",
      enabled: true,
      description: "10% OFF on orders over ₹500",
      minimumSpend: 500,
      discountPercentage: 10,
    },
  ] as CouponConfig[],
};

export const CHECKOUT_CONFIG = {
  hubName: "Farminix Warehouse, Arogyamatha Church Complex, Gorantla, Guntur",
  hubLatitude: 16.346142,
  hubLongitude: 80.438065,
  expressSlotLabel: "10-20 Min Express",
  expressSlotSublabel: "Free Instant Doorstep Delivery",
  scheduledSlotLabel: "Scheduled Delivery",
  scheduledSlotSublabel: "We will contact you to confirm your delivery time.",
  deliveryInstructions: [
    { id: "door", icon: "🚪", label: "Leave at Door", enabled: true },
    { id: "bell", icon: "🔕", label: "Don't Ring Bell", enabled: true },
    { id: "call", icon: "📞", label: "Call Before Delivery", enabled: true },
    { id: "security", icon: "🛡️", label: "Hand to Security", enabled: true },
  ],
};

export const ABOUT_PAGE_DATA = {
  tags: [
    "Direct Quality Sourcing",
    "Natural & Unadulterated",
    "Express Doorstep Delivery",
  ],
  headline: "About Farminix. Authentic Everyday Staples.",
  subheadline:
    "Farminix delivers honest, farm-fresh staples directly to your dining table in minutes with complete transparency and care.",
  heroImage: "/sites/farminix/farminix_rice_front.webp",
  founderTitle: "Founder's Reflection",
  founderSubtitle:
    "A Note from the Heart of Farminix • With Love to Every Household",
  founderLetter: `Dear Farminix Family,

When you gather around the dinner table after a long day, a steaming bowl of rice is never just food. It is the comforting center of every family celebration, your grandmother’s timeless recipes, and the very feeling of coming home.

We started Farminix right here in Gorantla, Guntur with a deeply personal calling. We looked at standard grocery stores and saw rice that had spent 6 to 9 months inside dusty godowns, traded through five layers of commission middlemen, and subjected to harsh chemical polishes just to appear artificially white. Meanwhile, the generational farmers who woke up at dawn to tend the fertile Andhra soils were paid fractions of what families were charged.`,
  founderQuote:
    "“Why should Indian families settle for chemically polished, stale grains when our villages harvest the most fragrant, wholesome paddy in the world?”",
  founderSignoff: `Farminix is our answer. We partner directly with verified grower families across Andhra Pradesh, mill through cutting-edge optical Sortex technology, and pack our hallmark 26 Kg Family Choice bags right at the source. No middlemen inflating prices. No artificial bleaching. Just pure, whole, naturally aged grains that cook fluffy, fragrant, and healthy.

Every sack that reaches your doorstep carries the blessing of our soil, the dignity of our farmers, and our sacred promise of purity to your family.

With endless gratitude & love,
The Farminix Team`,
  companyAddress:
    "Farminix Private Limited • Flat No 302, Srinivasa Towers, Gorantla, Guntur – 522034, AP",
  processTitle: "From Soil to Dining Table",
  processSubtitle: "How Farminix Reinvents What You Eat",
  processSteps: [
    {
      step: "01",
      title: "Sown in Guntur",
      desc: "Cultivated by trusted generational farming families in the nutrient-dense Krishna-Godavari river basin.",
    },
    {
      step: "02",
      title: "Sortex Cleaned",
      desc: "Optical sensor cameras screen each grain, separating dust, stones, and broken pieces without chemical polish.",
    },
    {
      step: "03",
      title: "Naturally Aged",
      desc: "Controlled resting optimizes starch retrogradation for maximum fluffiness and zero stickiness when boiled.",
    },
    {
      step: "04",
      title: "Delivered Direct",
      desc: "Sealed in heavy-duty 26 Kg moisture-lock sacks and delivered directly to your doorstep by express logistics.",
    },
  ],
  philosophyTitle: "Our Operating Philosophy",
  philosophySubtitle: "Built on Dignity, Health & Transparency",
  philosophyPillars: [
    {
      tag: "Ethical Sourcing",
      title: "Direct Farmer Dignity",
      desc: "By cutting out commission agents, we pay farmers fair, upfront prices for their harvest, strengthening rural livelihoods.",
      guarantee: "Fair Trade Guarantee",
    },
    {
      tag: "Pure Health",
      title: "Zero Synthetic Polish",
      desc: "We refuse chemical bleaches, powders, and adulterants. You receive the honest, natural nutrient richness of each grain.",
      guarantee: "100% Unadulterated",
    },
    {
      tag: "Durable Packaging",
      title: "26 Kg Moisture-Lock Bags",
      desc: "Heavy-duty multi-layer sacks engineered to seal in farm freshness and resist external humidity, pests, and transit damage.",
      guarantee: "Certified Net Weight",
    },
    {
      tag: "Transparent Value",
      title: "Direct-to-Home Pricing",
      desc: "Premium quality at ₹1399 for 26 Kg (₹53.8/Kg) — passing wholesale supply-chain efficiencies straight to your household.",
      guarantee: "Honest Value",
    },
  ],
  calloutTitle: "Taste True Purity in Every Single Grain.",
  calloutDesc:
    "Upgrade your family’s daily meals with the authentic taste and aroma of Farminix Family Choice Rice. Delivered directly to your door.",
  contactPhone: "+91 7989743595",
  contactEmail: "info@farminix.in",
  contactLocation: "Gorantla, Guntur – 522034, AP",
};

export const MANUFACTURER_DATA = {
  manufacturedBy: {
    name: "WALLABBH RICE INDUSTRIES",
    address: "Sattenapalli, Palanadu Dist., Andhra Pradesh – 522 403",
    phone: "+91 9866036499",
    email: "wallabbhriceindustries@gmail.com",
  },
  marketedBy: {
    name: "FARMINIX PRIVATE LIMITED",
    address:
      "Flat No. 302, Srinivasa Towers, Gorantla, Guntur Dist., Andhra Pradesh – 522034",
    phone: "+91 7989743595",
    email: "farminixprivatelimited@gmail.com",
  },
  supportHours: "Monday – Saturday: 8:00 AM – 8:00 PM IST",
  contactPhone: "+91 7989743595",
  contactEmail: "info@farminix.in",
};

export const REACH_OUT_PAGE_DATA: {
  badge: string;
  title: string;
  subtitle: string;
  locations: LocationEntry[];
} = {
  badge: "Our locations",
  title: "Reach Out to Us",
  subtitle:
    "Find Farminix’s manufacturing unit, corporate office, and warehouse. Choose the location you need below.",
  locations: [
    {
      id: "manufacturing",
      label: "Manufacturing Unit",
      name: "PARNIKA RICE INDUSTRIES",
      address: "Sattenapalli, Palnadu District, Andhra Pradesh – 522403",
      phone: "+91 9248656999",
      email: "parnikariceindustries@gmail.com",
      enabled: true,
    },
    {
      id: "corporate",
      label: "Corporate Office",
      name: "FARMINIX PRIVATE LIMITED",
      address:
        "Flat No. 302, Srinivasa Towers, Gorantla, Guntur District, Andhra Pradesh – 522034",
      phone: "+91 7989743595",
      email: "info@farminix.in",
      enabled: true,
    },
    {
      id: "warehouse",
      label: "Warehouse",
      name: "",
      address:
        "Shop No. 2, Arogyamatha Church Complex, Beside St. Ann's College for Women, Gorantla, Guntur District, Andhra Pradesh – 522034.",
      phone: "",
      email: "",
      enabled: true,
    },
  ],
};

export const QUERIES_PAGE_DATA = {
  badge: "We’re here to listen",
  title: "Any Queries?",
  subtitle:
    "A question, a concern, or something you would like us to know? Write to Farminix.",
  formHeading: "Let’s start a conversation",
  privacyNote:
    "Your contact details and message are shared with the Farminix team to handle your enquiry.",
  submitLabel: "Send enquiry",
  complianceBody:
    "For product information, order concerns, complaints, or compliance-related questions, choose a topic and describe your request below.",
  successMessage:
    "Your enquiry has been received. Please keep your reference number for any follow-up.",
  complianceTitle: "Queries & compliance",
};

export const CAREERS_PAGE_DATA = {
  eyebrow: "Careers at Farminix",
  title: "Build the future of everyday food with us.",
  subtitle:
    "We welcome people who care about customers, dependable service, and the quality of every order.",
  valuesTitle: "Do work that reaches every home.",
  valuesDescription:
    "Tell us where your strengths fit best. Our team will review your application and contact you if there is a suitable opportunity.",
  privacyNote:
    "Your information will be used only to review your application and contact you about relevant opportunities.",
  formTitle: "Apply to join Farminix",
  formDescription:
    "Complete the application below. Fields marked with an asterisk are required.",
  fullNameLabel: "Full Name",
  emailLabel: "Email Address",
  phoneLabel: "Phone Number",
  roleLabel: "Job Role",
  jobRoles: ["Sales Executive", "Dealer", "Delivery Boy"],
  addressLabel: "Full Address",
  experienceLabel: "Previous Work Experience",
  descriptionLabel: "Description / Additional Information",
  submitButtonText: "Submit Application",
  successTitle: "Application received",
  successMessage:
    "Thank you for your interest in Farminix. Our team will review your application and contact you if your profile matches an opportunity.",
};

export const OFFERS_PAGE_DATA = {
  heroBadge: "MEGA SAVINGS FESTIVAL",
  heroTitle: "Zero Gravity Savings",
  heroSubtitle:
    "Handpicked grocery deals with guaranteed lowest prices and 10-minute doorstep delivery.",
  promoCode: "FARM10",
  countdownHours: 18,
};

export const LEGAL_POLICIES: PolicyDoc[] = [
  {
    id: "refund",
    title: "Refund and Cancellation Policy",
    path: "/refund-policy",
    aliases: [
      "/refund-and-cancellation-policy",
      "/refund-cancellation-policy",
      "/cancellation-policy",
    ],
    description:
      "Returns, replacements, refund processing and order cancellation.",
    sections: [
      {
        title: "Return Eligibility",
        text: "Customers can request a return or replacement within the specified return period if the product is damaged, defective, incorrect, or different from the description.",
      },
      {
        title: "Refund Processing",
        text: "Once the returned product is received and inspected, eligible refunds will be initiated to the customer's original payment method or another approved payment method.",
      },
      {
        title: "Refund Timeline",
        text: "Refunds will generally be processed within 5–10 business days after approval. Actual credit time may depend on the bank or payment provider.",
      },
      {
        title: "Non-Returnable Products",
        text: "Certain products, including personal care, hygiene, perishable, and customized items, may not be eligible for return unless damaged, defective, or incorrectly delivered.",
      },
      {
        title: "Cancellation Policy",
        text: "Customers can cancel an order before it is shipped. Once shipped, cancellation may not be possible, and the applicable return process will apply.",
      },
    ],
  },
  {
    id: "privacy",
    title: "Privacy Policy",
    path: "/privacy-policy",
    aliases: [],
    description:
      "How customer information is collected, used, protected and shared.",
    sections: [
      {
        title: "Personal Information",
        text: "We collect customer information such as name, mobile number, email address, delivery address, and other details required to provide our services.",
      },
      {
        title: "Payment Information",
        text: "Payments are processed through secure third-party payment gateways. We do not store customers' complete card details, UPI PINs, or banking passwords.",
      },
      {
        title: "Information Usage",
        text: "Customer information is used for order processing, delivery, customer support, communication, and improving our services.",
      },
      {
        title: "Data Protection",
        text: "We implement reasonable security measures to protect customer information against unauthorized access, misuse, alteration, or disclosure.",
      },
      {
        title: "Third-Party Sharing",
        text: "Customer information may be shared with delivery partners, payment providers, and service providers only when necessary to complete transactions or provide services, subject to applicable laws.",
      },
    ],
  },
  {
    id: "terms",
    title: "Terms and Conditions",
    path: "/terms-and-conditions",
    aliases: ["/terms", "/terms-conditions"],
    description:
      "Account registration, product information, orders, payments and delivery.",
    sections: [
      {
        title: "Account Registration",
        text: "Customers must provide accurate and complete information while creating an account and are responsible for maintaining the confidentiality of their login credentials.",
      },
      {
        title: "Product Information",
        text: "Product images, descriptions, prices, availability, and specifications are provided for customer reference. Minor variations may occur.",
      },
      {
        title: "Orders & Payments",
        text: "All orders are subject to acceptance and product availability. The company reserves the right to cancel orders in cases of pricing errors, stock issues, or suspected fraudulent transactions, subject to applicable laws.",
      },
      {
        title: "Delivery & Shipping",
        text: "Delivery timelines are estimates and may vary depending on location, courier availability, weather conditions, and other operational circumstances.",
      },
      {
        title: "Policy Changes",
        text: "The company reserves the right to update these Terms & Conditions from time to time. Updated policies will be published on the website or application.",
      },
    ],
  },
];

export const FOOTER_CONFIG = {
  logoUrl: "/sites/farminix/farminix_logo.webp",
  bioText:
    "Your trusted partner for premium staples and authentic grains. Pure quality, farm-direct freshness, and reliable doorstep delivery.",
  whatsappPhone: "917989743595",
  whatsappMessage:
    "Hello Farminix! 👋 I would like to know more about your rice & grocery products and place an order.",
  socialDefaults: {
    instagram: "https://www.instagram.com/farminix.in/",
    facebook: "https://www.facebook.com/p/Farminix-61595330121099/",
    twitter: "",
    youtube: "",
  },
  companyLinks: [
    { id: "c1", label: "Home", url: "/" },
    { id: "c2", label: "Products", url: "/products" },
    { id: "c3", label: "About Farminix", url: "/about" },
    { id: "c4", label: "Manufacturer", url: "/manufacturer" },
    { id: "c5", label: "Special Offers", url: "/offers" },
  ] as FooterLink[],
  helpLinks: [
    { id: "h1", label: "Any Queries?", url: "/queries", enabled: true },
    { id: "h2", label: "Reach Out to Us", url: "/reach-out", enabled: true },
    {
      id: "h3",
      label: "Shopping Cart",
      url: "#",
      actionType: "cart",
      enabled: true,
    },
    {
      id: "h4",
      label: "WhatsApp Support",
      url: "#",
      actionType: "whatsapp",
      enabled: true,
    },
    {
      id: "customer-order-history",
      label: "Order History",
      url: "/orders",
      actionType: "url",
      enabled: true,
    },
    {
      id: "customer-support",
      label: "Customer Support",
      url: "#",
      actionType: "support",
      enabled: true,
    },
  ] as FooterLink[],
  legalLinks: LEGAL_POLICIES.map((p) => ({
    id: `policy-${p.id}`,
    label: p.title,
    url: p.path,
    actionType: "url" as const,
    enabled: true,
  })),
  copyrightText: "© 2026 Farminix. From farm to family.",
};

export const WHATSAPP_URL = buildWhatsappUrl(
  FOOTER_CONFIG.whatsappPhone,
  FOOTER_CONFIG.whatsappMessage
);

export const HEADER_NAV_ITEMS = [
  { label: "Home", path: "/" },
  { label: "Products", path: "/products" },
  { label: "About Farminix", path: "/about" },
  { label: "Any Queries?", path: "/queries" },
  { label: "Reach Out", path: "/reach-out" },
  { label: "Manufacturer", path: "/manufacturer" },
  { label: "Careers", path: "/careers" },
];
