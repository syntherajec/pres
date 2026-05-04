// ===== PRESET FORGE CONFIG =====
// File ini berisi semua data style dan konfigurasi app

const STYLES = [
  // === KOREAN ===
  { id: "korea-soft", name: "Korea Soft", cat: "Korean", swatch: ["#F7E8D8", "#E8C9B0", "#C4A882"] },
  { id: "korea-dewy", name: "Korea Dewy", cat: "Korean", swatch: ["#E8F0F7", "#C5D8EC", "#8FAFC8"] },
  { id: "korea-film", name: "Korea Film", cat: "Korean", swatch: ["#EDE8E0", "#C9C0B2", "#9B9080"] },
  { id: "korea-cafe", name: "Korea Café", cat: "Korean", swatch: ["#F5EFE6", "#DCCFBC", "#B0A090"] },
  { id: "seoul-night", name: "Seoul Night", cat: "Korean", swatch: ["#1A1520", "#2D1F3D", "#6B4F8C"] },

  // === CINEMATIC ===
  { id: "cinematic-dark", name: "Cinematic Dark", cat: "Cinematic", swatch: ["#0D0F14", "#1C2030", "#2E3D55"] },
  { id: "cinematic-teal", name: "Cinematic Teal", cat: "Cinematic", swatch: ["#0A1520", "#0F3040", "#1A6070"] },
  { id: "cinematic-orange", name: "Cinematic Orange", cat: "Cinematic", swatch: ["#1A0F05", "#3D2010", "#C8601A"] },
  { id: "cinematic-cold", name: "Cinematic Cold", cat: "Cinematic", swatch: ["#080D14", "#101828", "#1C3050"] },
  { id: "golden-hour", name: "Golden Hour", cat: "Cinematic", swatch: ["#1A1005", "#3D2800", "#C89020"] },

  // === Y2K ===
  { id: "y2k-chrome", name: "Y2K Chrome", cat: "Y2K", swatch: ["#C0C8D8", "#8090B0", "#404860"] },
  { id: "y2k-pink", name: "Y2K Pink", cat: "Y2K", swatch: ["#FFD6EC", "#FF80C0", "#C040A0"] },
  { id: "y2k-cyber", name: "Y2K Cyber", cat: "Y2K", swatch: ["#0A0020", "#200060", "#8000FF"] },
  { id: "y2k-bubble", name: "Y2K Bubble", cat: "Y2K", swatch: ["#E8F8FF", "#A0E0FF", "#40C0FF"] },
  { id: "y2k-matrix", name: "Y2K Matrix", cat: "Y2K", swatch: ["#000800", "#002000", "#00C820"] },

  // === VINTAGE ===
  { id: "vintage-film", name: "Vintage Film", cat: "Vintage", swatch: ["#E8D8B8", "#C0A870", "#805030"] },
  { id: "vintage-fade", name: "Vintage Fade", cat: "Vintage", swatch: ["#D8D0C0", "#B0A890", "#807060"] },
  { id: "vintage-kodak", name: "Vintage Kodak", cat: "Vintage", swatch: ["#F0E0C0", "#D0A060", "#903020"] },
  { id: "vintage-polaroid", name: "Vintage Polaroid", cat: "Vintage", swatch: ["#F0EEE0", "#D8D0B0", "#A09070"] },
  { id: "vintage-1970s", name: "1970s Grain", cat: "Vintage", swatch: ["#D0C080", "#A08840", "#604820"] },

  // === MOODY ===
  { id: "moody-dark", name: "Moody Dark", cat: "Moody", swatch: ["#0A0A10", "#151520", "#252535"] },
  { id: "moody-forest", name: "Moody Forest", cat: "Moody", swatch: ["#050F05", "#0A2010", "#153025"] },
  { id: "moody-purple", name: "Moody Purple", cat: "Moody", swatch: ["#0D0510", "#1A0830", "#301050"] },
  { id: "moody-blue", name: "Moody Blue", cat: "Moody", swatch: ["#050810", "#080F20", "#101830"] },
  { id: "rainy-day", name: "Rainy Day", cat: "Moody", swatch: ["#8090A0", "#607080", "#405060"] },

  // === CLEAN / MINIMAL ===
  { id: "clean-white", name: "Clean White", cat: "Minimal", swatch: ["#FFFFFF", "#F0F0F0", "#E0E0E0"] },
  { id: "soft-matte", name: "Soft Matte", cat: "Minimal", swatch: ["#F5F3EF", "#E8E4DC", "#D0CCC0"] },
  { id: "airy-light", name: "Airy Light", cat: "Minimal", swatch: ["#FAFCFF", "#EEF3FA", "#D8E4F0"] },
  { id: "nordic-clean", name: "Nordic Clean", cat: "Minimal", swatch: ["#F0F2F5", "#D8DCE8", "#B0B8C8"] },
  { id: "paper-white", name: "Paper White", cat: "Minimal", swatch: ["#FAF8F3", "#EEE8DC", "#D8D0C0"] },

  // === AESTHETIC ===
  { id: "vsco-a4", name: "VSCO A4", cat: "Aesthetic", swatch: ["#F8EED8", "#E0C898", "#B89858"] },
  { id: "vsco-g3", name: "VSCO G3", cat: "Aesthetic", swatch: ["#F0F0F0", "#D0C8B8", "#A09888"] },
  { id: "dark-academia", name: "Dark Academia", cat: "Aesthetic", swatch: ["#1E1610", "#3A2818", "#705030"] },
  { id: "cottagecore", name: "Cottagecore", cat: "Aesthetic", swatch: ["#E8F0D8", "#C8D8A8", "#90A870"] },
  { id: "angelcore", name: "Angelcore", cat: "Aesthetic", swatch: ["#FFF5F8", "#FFD8E8", "#FFA8C8"] },

  // === NEON ===
  { id: "neon-purple", name: "Neon Purple", cat: "Neon", swatch: ["#0A0010", "#200040", "#8000FF"] },
  { id: "neon-green", name: "Neon Green", cat: "Neon", swatch: ["#000A00", "#003000", "#00FF40"] },
  { id: "neon-pink", name: "Neon Pink", cat: "Neon", swatch: ["#100010", "#300030", "#FF00C0"] },
  { id: "neon-blue", name: "Neon Blue", cat: "Neon", swatch: ["#000010", "#000040", "#0080FF"] },
  { id: "cyberpunk", name: "Cyberpunk", cat: "Neon", swatch: ["#0A0010", "#200850", "#FF0080"] },

  // === WARM ===
  { id: "golden-skin", name: "Golden Skin", cat: "Warm", swatch: ["#F5E8D0", "#E0C090", "#C09050"] },
  { id: "sunset-warm", name: "Sunset Warm", cat: "Warm", swatch: ["#1A0800", "#3D1800", "#C84010"] },
  { id: "warm-film", name: "Warm Film", cat: "Warm", swatch: ["#F0D8B0", "#C8A060", "#905020"] },
  { id: "terracotta", name: "Terracotta", cat: "Warm", swatch: ["#E8C8A8", "#C89060", "#904830"] },
  { id: "desert-sand", name: "Desert Sand", cat: "Warm", swatch: ["#F0E0C8", "#D8C090", "#A08050"] },

  // === COOL ===
  { id: "icy-blue", name: "Icy Blue", cat: "Cool", swatch: ["#E8F4FF", "#C0D8F0", "#80B0D8"] },
  { id: "arctic-white", name: "Arctic White", cat: "Cool", swatch: ["#F0F5FF", "#D8E8FF", "#A8C8FF"] },
  { id: "ocean-deep", name: "Ocean Deep", cat: "Cool", swatch: ["#050F20", "#082040", "#104080"] },
  { id: "misty-morning", name: "Misty Morning", cat: "Cool", swatch: ["#D0D8E0", "#A8B8C8", "#708090"] },
  { id: "silver-tone", name: "Silver Tone", cat: "Cool", swatch: ["#E8E8EC", "#C8C8D0", "#A0A0B0"] },

  // === FOOD / PRODUCT ===
  { id: "food-warm", name: "Food Warm", cat: "Food", swatch: ["#F8E8C8", "#E8C888", "#C89840"] },
  { id: "food-fresh", name: "Food Fresh", cat: "Food", swatch: ["#E8F8E8", "#B8E8B8", "#70C870"] },
  { id: "product-clean", name: "Product Clean", cat: "Food", swatch: ["#FFFFFF", "#F5F5F5", "#E8E8E8"] },
  { id: "product-dark", name: "Product Dark", cat: "Food", swatch: ["#0A0A0A", "#151515", "#252525"] },
];

const CATEGORIES = [...new Set(STYLES.map(s => s.cat))];

const APP_CONFIG = {
  version: "1.0.0",
  maxPresets: 100,
  defaultAmount: 50,
  openrouterEndpoint: "https://openrouter.ai/api/v1/chat/completions",
  defaultModels: [],
  modelTimeout: 15000,   // 15 detik timeout per model
  modelStagger: 150,     // 150ms jeda antar model saat race
  maxRetryPerKey: 1,     // retry 1x sebelum pindah key
};
