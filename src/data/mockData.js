/**
 * Mock dataset for AgriConnect
 * Matches class diagram and domain requirements for Telangana / Hyderabad region
 */

export const INITIAL_USERS = [
  {
    user_id: "usr-1",
    name: "Ramesh Kumar (Farmer)",
    email: "farmer@demo.com",
    role: "farmer",
    phone: "+91 98765 43210",
    avatar: "https://images.unsplash.com/photo-1544717305-2782549b5136?w=150&auto=format&fit=crop&q=80",
    village: "Shamshabad, Ranga Reddy",
    crops: ["Paddy", "Cotton"]
  },
  {
    user_id: "usr-2",
    name: "Srinivas Rao (Store Owner)",
    email: "owner@demo.com",
    role: "store_owner",
    phone: "+91 98480 12345",
    store_id: "store-1",
    avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80"
  },
  {
    user_id: "usr-3",
    name: "Dr. Ananya Reddy (Agriculture Officer)",
    email: "admin@demo.com",
    role: "admin",
    phone: "+91 94400 99887",
    department: "Telangana Agriculture Dept",
    avatar: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80"
  },
  {
    user_id: "usr-4",
    name: "Mallesh Goud",
    email: "mallesh@farmer.in",
    role: "farmer",
    phone: "+91 99887 11223",
    village: "Medchal",
    crops: ["Maize", "Chilli"]
  },
  {
    user_id: "usr-5",
    name: "K. Venkatesh",
    email: "venkatesh@agritraders.com",
    role: "store_owner",
    phone: "+91 98765 99881",
    store_id: "store-2"
  }
];

export const INITIAL_STORES = [
  {
    store_id: "store-1",
    owner_id: "usr-2",
    name: "Kisan Seva Kendra - Shamshabad",
    address: "Opp. Agriculture Market Yard, Main Road, Shamshabad, Hyderabad 501218",
    phone: "+91 98480 12345",
    lat: 17.2403,
    lng: 78.4294,
    status: "approved",
    rating: 4.8,
    reviewsCount: 38,
    timing: "08:00 AM - 08:00 PM (Mon-Sat)"
  },
  {
    store_id: "store-2",
    owner_id: "usr-5",
    name: "Sri Lakshmi Venkateshwara Agri Traders",
    address: "Station Road, Near Rythu Vedika, Medchal, Hyderabad 501401",
    phone: "+91 98765 99881",
    lat: 17.6297,
    lng: 78.4814,
    status: "approved",
    rating: 4.6,
    reviewsCount: 29,
    timing: "07:30 AM - 07:30 PM (Daily)"
  },
  {
    store_id: "store-3",
    owner_id: "usr-owner-3",
    name: "Rythu Bharosa Krishi Seva Kendra",
    address: "NH 163 Bypass Road, Near Bus Depot, Ghatkesar, Hyderabad 501301",
    phone: "+91 94412 34567",
    lat: 17.4455,
    lng: 78.6834,
    status: "approved",
    rating: 4.7,
    reviewsCount: 42,
    timing: "08:00 AM - 07:00 PM"
  },
  {
    store_id: "store-4",
    owner_id: "usr-owner-4",
    name: "Telangana Kisan Agro Agencies",
    address: "Near Gunj Road, Opp. Market Yard, Shadnagar, Rangareddy 509216",
    phone: "+91 98661 77223",
    lat: 17.0722,
    lng: 78.2089,
    status: "approved",
    rating: 4.5,
    reviewsCount: 21,
    timing: "08:30 AM - 08:30 PM"
  },
  {
    store_id: "store-5",
    owner_id: "usr-owner-5",
    name: "Annapurna Krishi Bhavan",
    address: "Collectorate Road, Tara Nagar, Sangareddy 502001",
    phone: "+91 99590 88214",
    lat: 17.6190,
    lng: 78.0817,
    status: "approved",
    rating: 4.9,
    reviewsCount: 56,
    timing: "07:00 AM - 08:00 PM"
  },
  {
    store_id: "store-6",
    owner_id: "usr-owner-6",
    name: "Green Harvest Agro Mall",
    address: "Near Sagar Ring Road, LB Nagar, Hyderabad 500074",
    phone: "+91 91212 44556",
    lat: 17.3457,
    lng: 78.5522,
    status: "approved",
    rating: 4.4,
    reviewsCount: 19,
    timing: "09:00 AM - 09:00 PM"
  },
  {
    store_id: "store-7",
    owner_id: "usr-owner-7",
    name: "Jai Kisan Fertilizer & Seed Depot",
    address: "Main Chowrasta, Opp Civil Hospital, Ibrahimpatnam 501506",
    phone: "+91 94901 22334",
    lat: 17.1932,
    lng: 78.6478,
    status: "approved",
    rating: 4.3,
    reviewsCount: 15,
    timing: "08:00 AM - 07:30 PM"
  },
  {
    store_id: "store-8",
    owner_id: "usr-owner-8",
    name: "Kakatiya Rythu Seva Center",
    address: "Rajiv Rahadari, Near Flyover, Gajwel, Siddipet 502278",
    phone: "+91 98492 55667",
    lat: 17.8522,
    lng: 78.6811,
    status: "approved",
    rating: 4.7,
    reviewsCount: 34,
    timing: "08:00 AM - 08:00 PM"
  },
  {
    store_id: "store-9",
    owner_id: "usr-owner-9",
    name: "Pragathi Agro Tech Hub",
    address: "Tandur Road, Near Old Bus Stand, Vikarabad 501101",
    phone: "+91 97003 44112",
    lat: 17.3364,
    lng: 77.9048,
    status: "pending",
    rating: 0,
    reviewsCount: 0,
    timing: "08:30 AM - 07:30 PM"
  },
  {
    store_id: "store-10",
    owner_id: "usr-owner-10",
    name: "Bhadradri Krishi Kendra",
    address: "Vijayawada Highway, Near Auto Stand, Hayathnagar 501505",
    phone: "+91 93900 66778",
    lat: 17.3256,
    lng: 78.6012,
    status: "pending",
    rating: 0,
    reviewsCount: 0,
    timing: "08:00 AM - 08:00 PM"
  }
];

export const INITIAL_PRODUCTS = [
  // Fertilizers
  {
    product_id: "prod-1",
    name: "Neem Coated Urea (45 kg)",
    category: "Fertilizer",
    description: "Govt subsidized 46% Nitrogen slow-release neem coated urea for balanced crop nourishment.",
    unit: "45 kg Bag",
    image: "https://images.unsplash.com/photo-1585314062340-f1a5a7c9328d?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-2",
    name: "DAP (Di-Ammonium Phosphate 18:46:0)",
    category: "Fertilizer",
    description: "High phosphorus and nitrogen basal fertilizer essential for root development and early vigor.",
    unit: "50 kg Bag",
    image: "https://images.unsplash.com/photo-1592417817098-8f3d6910985b?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-3",
    name: "NPK 20:20:0:13 Ammonium Phosphate Sulphate",
    category: "Fertilizer",
    description: "Ideal combination with secondary nutrient Sulphur for oilseeds, pulses and cotton.",
    unit: "50 kg Bag",
    image: "https://images.unsplash.com/photo-1628352081506-83c43123ed6d?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-4",
    name: "MOP (Muriate of Potash 60% K2O)",
    category: "Fertilizer",
    description: "Vital potassium fertilizer for grain filling, disease resistance, and water retention.",
    unit: "50 kg Bag",
    image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-5",
    name: "Single Super Phosphate (SSP 16% P2O5)",
    category: "Fertilizer",
    description: "Contains 16% Phosphate, 11% Sulphur, and 19% Calcium for root zone strength.",
    unit: "50 kg Bag",
    image: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-6",
    name: "Zinc Sulphate Monohydrate 33%",
    category: "Fertilizer",
    description: "Corrects zinc deficiency in paddy Khaira disease and improves chlorophyll synthesis.",
    unit: "5 kg Pack",
    image: "https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=300&auto=format&fit=crop&q=80"
  },

  // Pesticides & Fungicides
  {
    product_id: "prod-7",
    name: "Neem Oil Extract 10,000 PPM (Organic)",
    category: "Pesticide",
    description: "Eco-friendly broad spectrum biopesticide repellent against whiteflies, aphids, and caterpillars.",
    unit: "1 Litre Bottle",
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-8",
    name: "Chlorpyriphos 20% EC Insecticide",
    category: "Pesticide",
    description: "Effective contact insecticide for termites, stem borers, and soil dwelling pests.",
    unit: "1 Litre Bottle",
    image: "https://images.unsplash.com/photo-1587293852726-70cdb56c2866?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-9",
    name: "Imidacloprid 17.8% SL Systemic Insecticide",
    category: "Pesticide",
    description: "Trusted systemic insecticide for sucking pests like jassids, thrips, and aphids in cotton & chilli.",
    unit: "500 ml Bottle",
    image: "https://images.unsplash.com/photo-1584308666744-24d5c474f2ae?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-10",
    name: "Mancozeb 75% WP Broad Spectrum Fungicide",
    category: "Pesticide",
    description: "Protectant fungicide against blast, blight, leaf spot, and downy mildew.",
    unit: "1 kg Pack",
    image: "https://images.unsplash.com/photo-1590682680695-43b964a3ae17?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-11",
    name: "Cartap Hydrochloride 4% GR",
    category: "Pesticide",
    description: "Granular insecticide for paddy stem borer and leaf folder control.",
    unit: "5 kg Bag",
    image: "https://images.unsplash.com/photo-1616401784845-180882ba9ba8?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-12",
    name: "Emamectin Benzoate 5% SG",
    category: "Pesticide",
    description: "Targeted control against bollworms in cotton and fruit & shoot borer in vegetables.",
    unit: "100 g Pack",
    image: "https://images.unsplash.com/photo-1584017911766-d451b3d0e843?w=300&auto=format&fit=crop&q=80"
  },

  // Seeds
  {
    product_id: "prod-13",
    name: "BPT 5204 (Samba Mahsuri) Paddy Seeds",
    category: "Seed",
    description: "Premium fine grain rice variety with high market demand and excellent cooking quality.",
    unit: "25 kg Bag",
    image: "https://images.unsplash.com/photo-1586201375761-83865001e31c?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-14",
    name: "MTU 1010 Short Duration Paddy Seeds",
    category: "Seed",
    description: "120-day high-yielding drought-tolerant seed ideal for both Kharif and Rabi seasons.",
    unit: "25 kg Bag",
    image: "https://images.unsplash.com/photo-1536939459926-301728717817?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-15",
    name: "Bollgard-II Bt Cotton Hybrid Seeds",
    category: "Seed",
    description: "Genetically modified hybrid with resistance against American and Pink bollworms.",
    unit: "450 g Packet",
    image: "https://images.unsplash.com/photo-1606041008023-472dfb5e530f?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-16",
    name: "Kaveri 50 Hybrid Maize Seeds",
    category: "Seed",
    description: "High shelling percentage, orange-yellow semi-flint grain suited for rainfed cultivation.",
    unit: "5 kg Bag",
    image: "https://images.unsplash.com/photo-1551754655-cd27e38d2076?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-17",
    name: "G-4 Teja High Pungency Chilli Seeds",
    category: "Seed",
    description: "Uniform deep red pungent fruits suitable for dry chilli export and spice markets.",
    unit: "100 g Tin",
    image: "https://images.unsplash.com/photo-1563865436874-9aef32095fad?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-18",
    name: "K-6 (Kadiri 6) Groundnut Breeder Seeds",
    category: "Seed",
    description: "Spanish bunch variety with high oil content (49%) and tolerance to leaf spots.",
    unit: "30 kg Bag",
    image: "https://images.unsplash.com/photo-1567894340315-735d7c361db0?w=300&auto=format&fit=crop&q=80"
  },

  // Farm Essentials
  {
    product_id: "prod-19",
    name: "Battery Operated 2-in-1 Knapsack Sprayer 16L",
    category: "Farm Essentials",
    description: "12V 12AH battery with dual motor, regulator, brass lance and multiple spray nozzles.",
    unit: "1 Unit",
    image: "https://images.unsplash.com/photo-1589923188900-85dae523342b?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-20",
    name: "Drip Irrigation Inline Lateral Pipe (16mm, 400m)",
    category: "Farm Essentials",
    description: "UV-stabilized virgin plastic drip pipe with 40cm emitter spacing, 4 LPH discharge.",
    unit: "400m Roll",
    image: "https://images.unsplash.com/photo-1563514227147-6d2ff665a6a0?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-21",
    name: "HDPE Heavy Duty Agriculture Tarpaulin Sheet (24x18 ft)",
    category: "Farm Essentials",
    description: "Multi-layered waterproof protective cover with brass eyelets for grain drying and storage.",
    unit: "1 Sheet",
    image: "https://images.unsplash.com/photo-1500937386664-56d1dfef3854?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-22",
    name: "Solar Powered Pest Insect Trap Unit",
    category: "Farm Essentials",
    description: "Automated dusk-to-dawn UV LED light trap to control nocturnal moths and pests naturally.",
    unit: "1 Set",
    image: "https://images.unsplash.com/photo-1509391365360-2e959784a276?w=300&auto=format&fit=crop&q=80"
  },
  {
    product_id: "prod-23",
    name: "Digital Soil Moisture, pH & NPK Meter",
    category: "Farm Essentials",
    description: "Instant direct soil insertion probe for testing moisture levels, sunlight, and acidity.",
    unit: "1 Device",
    image: "https://images.unsplash.com/photo-1581092160607-ee22621dd758?w=300&auto=format&fit=crop&q=80"
  }
];

export const INITIAL_INVENTORY = [
  // Store 1: Kisan Seva Kendra Shamshabad
  { store_id: "store-1", product_id: "prod-1", price: 266, stock: 150 },
  { store_id: "store-1", product_id: "prod-2", price: 1350, stock: 80 },
  { store_id: "store-1", product_id: "prod-3", price: 1200, stock: 45 },
  { store_id: "store-1", product_id: "prod-6", price: 340, stock: 8 }, // low stock
  { store_id: "store-1", product_id: "prod-7", price: 420, stock: 35 },
  { store_id: "store-1", product_id: "prod-9", price: 610, stock: 0 }, // out of stock
  { store_id: "store-1", product_id: "prod-13", price: 1100, stock: 50 },
  { store_id: "store-1", product_id: "prod-14", price: 980, stock: 40 },
  { store_id: "store-1", product_id: "prod-15", price: 820, stock: 65 },
  { store_id: "store-1", product_id: "prod-19", price: 2450, stock: 12 },
  { store_id: "store-1", product_id: "prod-21", price: 1850, stock: 20 },

  // Store 2: Sri Lakshmi Venkateshwara Agri Traders Medchal
  { store_id: "store-2", product_id: "prod-1", price: 270, stock: 120 },
  { store_id: "store-2", product_id: "prod-2", price: 1360, stock: 60 },
  { store_id: "store-2", product_id: "prod-4", price: 1650, stock: 30 },
  { store_id: "store-2", product_id: "prod-8", price: 390, stock: 25 },
  { store_id: "store-2", product_id: "prod-10", price: 480, stock: 40 },
  { store_id: "store-2", product_id: "prod-13", price: 1080, stock: 90 }, // cheaper
  { store_id: "store-2", product_id: "prod-16", price: 650, stock: 7 }, // low stock
  { store_id: "store-2", product_id: "prod-19", price: 2399, stock: 15 },
  { store_id: "store-2", product_id: "prod-23", price: 850, stock: 18 },

  // Store 3: Rythu Bharosa Krishi Seva Kendra Ghatkesar
  { store_id: "store-3", product_id: "prod-1", price: 268, stock: 95 },
  { store_id: "store-3", product_id: "prod-2", price: 1345, stock: 70 }, // cheaper DAP
  { store_id: "store-3", product_id: "prod-5", price: 520, stock: 55 },
  { store_id: "store-3", product_id: "prod-7", price: 410, stock: 20 },
  { store_id: "store-3", product_id: "prod-11", price: 540, stock: 30 },
  { store_id: "store-3", product_id: "prod-14", price: 970, stock: 60 },
  { store_id: "store-3", product_id: "prod-17", price: 780, stock: 5 }, // low stock
  { store_id: "store-3", product_id: "prod-20", price: 3400, stock: 10 },
  { store_id: "store-3", product_id: "prod-22", price: 1250, stock: 8 },

  // Store 4: Telangana Kisan Agro Agencies Shadnagar
  { store_id: "store-4", product_id: "prod-1", price: 266, stock: 180 },
  { store_id: "store-4", product_id: "prod-2", price: 1350, stock: 90 },
  { store_id: "store-4", product_id: "prod-3", price: 1190, stock: 50 },
  { store_id: "store-4", product_id: "prod-9", price: 595, stock: 30 },
  { store_id: "store-4", product_id: "prod-12", price: 320, stock: 45 },
  { store_id: "store-4", product_id: "prod-15", price: 810, stock: 85 }, // cheaper cotton
  { store_id: "store-4", product_id: "prod-18", price: 2850, stock: 22 },
  { store_id: "store-4", product_id: "prod-21", price: 1800, stock: 14 },

  // Store 5: Annapurna Krishi Bhavan Sangareddy
  { store_id: "store-5", product_id: "prod-1", price: 266, stock: 210 },
  { store_id: "store-5", product_id: "prod-2", price: 1350, stock: 105 },
  { store_id: "store-5", product_id: "prod-4", price: 1640, stock: 40 },
  { store_id: "store-5", product_id: "prod-6", price: 330, stock: 25 },
  { store_id: "store-5", product_id: "prod-7", price: 400, stock: 50 }, // lowest organic neem
  { store_id: "store-5", product_id: "prod-10", price: 475, stock: 35 },
  { store_id: "store-5", product_id: "prod-13", price: 1090, stock: 40 },
  { store_id: "store-5", product_id: "prod-16", price: 640, stock: 30 },
  { store_id: "store-5", product_id: "prod-19", price: 2350, stock: 18 },
  { store_id: "store-5", product_id: "prod-20", price: 3350, stock: 14 },

  // Store 6: Green Harvest Agro Mall LB Nagar
  { store_id: "store-6", product_id: "prod-1", price: 275, stock: 40 },
  { store_id: "store-6", product_id: "prod-5", price: 535, stock: 20 },
  { store_id: "store-6", product_id: "prod-8", price: 410, stock: 15 },
  { store_id: "store-6", product_id: "prod-9", price: 620, stock: 12 },
  { store_id: "store-6", product_id: "prod-17", price: 790, stock: 18 },
  { store_id: "store-6", product_id: "prod-19", price: 2550, stock: 25 },
  { store_id: "store-6", product_id: "prod-22", price: 1200, stock: 15 },
  { store_id: "store-6", product_id: "prod-23", price: 820, stock: 30 },

  // Store 7: Jai Kisan Fertilizer & Seed Depot Ibrahimpatnam
  { store_id: "store-7", product_id: "prod-1", price: 266, stock: 85 },
  { store_id: "store-7", product_id: "prod-2", price: 1355, stock: 45 },
  { store_id: "store-7", product_id: "prod-3", price: 1210, stock: 30 },
  { store_id: "store-7", product_id: "prod-11", price: 530, stock: 20 },
  { store_id: "store-7", product_id: "prod-14", price: 960, stock: 50 }, // lowest MTU paddy
  { store_id: "store-7", product_id: "prod-18", price: 2890, stock: 10 },
  { store_id: "store-7", product_id: "prod-21", price: 1890, stock: 9 },

  // Store 8: Kakatiya Rythu Seva Center Gajwel
  { store_id: "store-8", product_id: "prod-1", price: 266, stock: 160 },
  { store_id: "store-8", product_id: "prod-2", price: 1350, stock: 85 },
  { store_id: "store-8", product_id: "prod-4", price: 1660, stock: 35 },
  { store_id: "store-8", product_id: "prod-7", price: 415, stock: 28 },
  { store_id: "store-8", product_id: "prod-12", price: 315, stock: 22 },
  { store_id: "store-8", product_id: "prod-15", price: 825, stock: 45 },
  { store_id: "store-8", product_id: "prod-16", price: 630, stock: 50 }, // lowest maize
  { store_id: "store-8", product_id: "prod-19", price: 2400, stock: 10 }
];

export const INITIAL_CROP_PRICES = [
  // Paddy (Grade A / Common)
  { id: "cp-1", crop: "Paddy", market: "Warangal AMC", price: 2320, date: "2026-11-25", lat: 17.9689, lng: 79.5941, variety: "BPT 5204 (Fine)" },
  { id: "cp-2", crop: "Paddy", market: "Suryapet AMC", price: 2380, date: "2026-11-25", lat: 17.1439, lng: 79.6239, variety: "BPT 5204 (Fine)" },
  { id: "cp-3", crop: "Paddy", market: "Nizamabad AMC", price: 2290, date: "2026-11-24", lat: 18.6725, lng: 78.0941, variety: "MTU 1010 (Common)" },
  { id: "cp-4", crop: "Paddy", market: "Khammam AMC", price: 2350, date: "2026-11-25", lat: 17.2473, lng: 80.1514, variety: "BPT 5204 (Fine)" },
  { id: "cp-5", crop: "Paddy", market: "Badepally (Jadcherla)", price: 2310, date: "2026-11-25", lat: 16.7644, lng: 78.1408, variety: "Common" },
  { id: "cp-6", crop: "Paddy", market: "Bowenpally (Hyderabad)", price: 2410, date: "2026-11-26", lat: 17.4721, lng: 78.4870, variety: "Fine Super" },
  { id: "cp-7", crop: "Paddy", market: "Kesamudram AMC", price: 2280, date: "2026-11-24", lat: 17.6521, lng: 79.9142, variety: "Common" },

  // Cotton (Medium / Long Staple)
  { id: "cp-8", crop: "Cotton", market: "Warangal AMC", price: 7450, date: "2026-11-25", lat: 17.9689, lng: 79.5941, variety: "Long Staple (CCI Grade)" },
  { id: "cp-9", crop: "Cotton", market: "Khammam AMC", price: 7520, date: "2026-11-25", lat: 17.2473, lng: 80.1514, variety: "Long Staple" },
  { id: "cp-10", crop: "Cotton", market: "Badepally (Jadcherla)", price: 7380, date: "2026-11-24", lat: 16.7644, lng: 78.1408, variety: "Medium Staple" },
  { id: "cp-11", crop: "Cotton", market: "Adilabad AMC", price: 7600, date: "2026-11-25", lat: 19.6641, lng: 78.5320, variety: "Long Staple (Premium)" },
  { id: "cp-12", crop: "Cotton", market: "Suryapet AMC", price: 7420, date: "2026-11-24", lat: 17.1439, lng: 79.6239, variety: "Medium Staple" },
  { id: "cp-13", crop: "Cotton", market: "Nizamabad AMC", price: 7350, date: "2026-11-23", lat: 18.6725, lng: 78.0941, variety: "Medium Staple" },

  // Maize (Corn)
  { id: "cp-14", crop: "Maize", market: "Nizamabad AMC", price: 2180, date: "2026-11-25", lat: 18.6725, lng: 78.0941, variety: "Yellow Hybrid" },
  { id: "cp-15", crop: "Maize", market: "Warangal AMC", price: 2240, date: "2026-11-25", lat: 17.9689, lng: 79.5941, variety: "Yellow Feed Grade" },
  { id: "cp-16", crop: "Maize", market: "Badepally (Jadcherla)", price: 2210, date: "2026-11-24", lat: 16.7644, lng: 78.1408, variety: "Yellow Hybrid" },
  { id: "cp-17", crop: "Maize", market: "Khammam AMC", price: 2150, date: "2026-11-25", lat: 17.2473, lng: 80.1514, variety: "Standard" },
  { id: "cp-18", crop: "Maize", market: "Bowenpally (Hyderabad)", price: 2290, date: "2026-11-26", lat: 17.4721, lng: 78.4870, variety: "Poultry Grade" },
  { id: "cp-19", crop: "Maize", market: "Kesamudram AMC", price: 2160, date: "2026-11-24", lat: 17.6521, lng: 79.9142, variety: "Standard" },

  // Chilli (Dry Red)
  { id: "cp-20", crop: "Chilli", market: "Khammam AMC", price: 18400, date: "2026-11-25", lat: 17.2473, lng: 80.1514, variety: "Teja Dry Red" },
  { id: "cp-21", crop: "Chilli", market: "Warangal AMC", price: 19100, date: "2026-11-25", lat: 17.9689, lng: 79.5941, variety: "Teja Super Pungent" },
  { id: "cp-22", crop: "Chilli", market: "Suryapet AMC", price: 17800, date: "2026-11-24", lat: 17.1439, lng: 79.6239, variety: "Fatki / Medium" },
  { id: "cp-23", crop: "Chilli", market: "Bowenpally (Hyderabad)", price: 18900, date: "2026-11-26", lat: 17.4721, lng: 78.4870, variety: "Dry Red Deluxe" },
  { id: "cp-24", crop: "Chilli", market: "Kesamudram AMC", price: 18200, date: "2026-11-24", lat: 17.6521, lng: 79.9142, variety: "Standard Teja" },

  // Groundnut (Peanut)
  { id: "cp-25", crop: "Groundnut", market: "Badepally (Jadcherla)", price: 6850, date: "2026-11-25", lat: 16.7644, lng: 78.1408, variety: "Bold Pods (Oil 48%)" },
  { id: "cp-26", crop: "Groundnut", market: "Warangal AMC", price: 6720, date: "2026-11-24", lat: 17.9689, lng: 79.5941, variety: "Kadiri 6 Pods" },
  { id: "cp-27", crop: "Groundnut", market: "Suryapet AMC", price: 6650, date: "2026-11-24", lat: 17.1439, lng: 79.6239, variety: "Standard Pods" },
  { id: "cp-28", crop: "Groundnut", market: "Bowenpally (Hyderabad)", price: 6980, date: "2026-11-26", lat: 17.4721, lng: 78.4870, variety: "Selected Bold" },
  { id: "cp-29", crop: "Groundnut", market: "Nizamabad AMC", price: 6600, date: "2026-11-23", lat: 18.6725, lng: 78.0941, variety: "Standard Pods" }
];
