import "dotenv/config"
import { db } from "./src/config/database";
import {
  users,
  stores,
  storeUsers,
  customers,
  customerAddresses,
  categories,
  products,
  productVariants,
  inventory,
  carts,
  cartItems,
  orders,
  orderItems,
  payments,
  voiceSessions,
  conversationMessages,
  conversationEvents,
} from "./src/db/schema";
import { hashPassword } from "./src/utils/password";
import { sql } from "drizzle-orm";

// Helper to generate UUID-like strings for seeding
const generateId = () => crypto.randomUUID();

// FCFA conversion helper (approximate: 1 USD = 600 FCFA)
const toFcfa = (usdPrice: number) => Math.round(usdPrice * 600);

async function seed() {
  console.log("🌱 Starting database seed...");

  // Clear existing data (optional - be careful in production)
  console.log("🧹 Clearing existing data...");
  await db.delete(conversationEvents);
  await db.delete(conversationMessages);
  await db.delete(voiceSessions);
  await db.delete(payments);
  await db.delete(orderItems);
  await db.delete(orders);
  await db.delete(cartItems);
  await db.delete(carts);
  await db.delete(inventory);
  await db.delete(productVariants);
  await db.delete(products);
  await db.delete(categories);
  await db.delete(customerAddresses);
  await db.delete(customers);
  await db.delete(storeUsers);
  await db.delete(stores);
  await db.delete(users);

  console.log("👤 Creating users...");
  const adminPassword = await hashPassword("admin123");
  const managerPassword = await hashPassword("manager123");
  const staffPassword = await hashPassword("staff123");
  const customerPassword = await hashPassword("customer123");

  const [admin] = await db
    .insert(users)
    .values({
      id: generateId(),
      email: "admin@techstore.ci",
      passwordHash: adminPassword,
      firstName: "Amadou",
      lastName: "Koné",
      role: "SUPER_ADMIN",
      isActive: true,
    })
    .returning();

  const [manager] = await db
    .insert(users)
    .values({
      id: generateId(),
      email: "manager@techstore.ci",
      passwordHash: managerPassword,
      firstName: "Fatou",
      lastName: "Diallo",
      role: "STORE_MANAGER",
      isActive: true,
    })
    .returning();

  const [staff] = await db
    .insert(users)
    .values({
      id: generateId(),
      email: "staff@techstore.ci",
      passwordHash: staffPassword,
      firstName: "Koffi",
      lastName: "Yao",
      role: "STAFF",
      isActive: true,
    })
    .returning();

  console.log("🏪 Creating store...");
  const [store] = await db
    .insert(stores)
    .values({
      id: generateId(),
      name: "TechStore CI",
      description: "Votre destination premium pour les produits électroniques en Côte d'Ivoire. Smartphones, ordinateurs, accessoires et plus encore.",
      logoUrl: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=400",
      phone: "+225 07 08 09 10 11",
      email: "contact@techstore.ci",
      currency: "XOF",
      status: "ACTIVE",
    })
    .returning();

  console.log("🔗 Linking users to store...");
  await db.insert(storeUsers).values([
    { id: generateId(), storeId: store.id, userId: admin.id, role: "OWNER" },
    { id: generateId(), storeId: store.id, userId: manager.id, role: "MANAGER" },
    { id: generateId(), storeId: store.id, userId: staff.id, role: "STAFF" },
  ]);

  console.log("📂 Creating categories...");
  const categoriesData = [
    { id: generateId(), storeId: store.id, name: "Smartphones", description: "Téléphones intelligents des meilleures marques" },
    { id: generateId(), storeId: store.id, name: "Ordinateurs", description: "Laptops, desktops et accessoires informatiques" },
    { id: generateId(), storeId: store.id, name: "Audio", description: "Écouteurs, casques et enceintes sans fil" },
    { id: generateId(), storeId: store.id, name: "Accessoires", description: "Chargeurs, câbles, coques et protections" },
    { id: generateId(), storeId: store.id, name: "Gaming", description: "Consoles, manettes et équipements gaming" },
    { id: generateId(), storeId: store.id, name: "Maison Connectée", description: "Objets connectés pour la maison intelligente" },
  ];

  const [smartphones, ordinateurs, audio, accessoires, gaming, maison] = await db
    .insert(categories)
    .values(categoriesData)
    .returning();

  console.log("📱 Creating products...");
  const productsData = [
    // Smartphones
    {
      id: generateId(),
      storeId: store.id,
      categoryId: smartphones.id,
      name: "iPhone 15 Pro Max",
      description: "Le smartphone le plus puissant d'Apple. Écran Super Retina XDR 6,7 pouces, puce A17 Pro, système photo professionnel 48 MP. Disponible en titane naturel, bleu, noir et blanc.",
      sku: "IPH-15PM-256",
      price: toFcfa(1199).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1696446701796-da61225697cc?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: smartphones.id,
      name: "Samsung Galaxy S24 Ultra",
      description: "Smartphone Android premium avec S Pen intégré. Écran AMOLED 6,8 pouces 120Hz, appareil photo 200 MP, batterie 5000 mAh. Intelligence artificielle Galaxy AI.",
      sku: "SAM-S24U-512",
      price: toFcfa(1299).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1610945265078-3858a0b5d8f4?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: smartphones.id,
      name: "Google Pixel 8 Pro",
      description: "L'expérience Android pure avec l'intelligence artificielle Google. Écran LTPO 6,7 pouces, appareil photo triple 50 MP, mise à jour 7 ans. Magie de l'IA pour vos photos.",
      sku: "GGL-P8P-256",
      price: toFcfa(999).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1598327105666-5b89351aff23?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: smartphones.id,
      name: "Xiaomi 14 Ultra",
      description: "Smartphone photo professionnelle avec capteur Leica. Écran AMOLED 6,73 pouces, Snapdragon 8 Gen 3, charge rapide 90W. Quatre capteurs Leica Summilux.",
      sku: "XMI-14U-512",
      price: toFcfa(1099).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: smartphones.id,
      name: "iPhone 15",
      description: "Design coloré avec Dynamic Island. Écran Super Retina XDR 6,1 pouces, puce A16 Bionic, appareil photo 48 MP. USB-C pour la première fois sur iPhone.",
      sku: "IPH-15-128",
      price: toFcfa(799).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400",
      isAvailable: true,
    },

    // Ordinateurs
    {
      id: generateId(),
      storeId: store.id,
      categoryId: ordinateurs.id,
      name: "MacBook Pro 14 M3",
      description: "Ordinateur portable professionnel Apple. Puce M3 Pro, écran Liquid Retina XDR 14,2 pouces, jusqu'à 18h d'autonomie. Performance exceptionnelle pour les créatifs.",
      sku: "APP-MBP14-M3",
      price: toFcfa(1999).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: ordinateurs.id,
      name: "Dell XPS 15",
      description: "Ultrabook Windows premium. Écran InfinityEdge OLED 3,5K 15,6 pouces, Intel Core i7 13e gen, RTX 4050. Design aluminium et carbone, clavier rétroéclairé.",
      sku: "DLL-XPS15-OLED",
      price: toFcfa(1799).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1593642632823-8f78536788c6?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: ordinateurs.id,
      name: "ASUS ROG Zephyrus G14",
      description: "Laptop gaming compact et puissant. AMD Ryzen 9, RTX 4060, écran 14 pouces 165Hz. Design AniMe Matrix LED personnalisable. Parfait pour le jeu et la création.",
      sku: "ASU-G14-2024",
      price: toFcfa(1599).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: ordinateurs.id,
      name: "Lenovo ThinkPad X1 Carbon",
      description: "Ultrabook professionnel robuste. Écran 14 pouces 2,8K OLED, Intel Core i7 vPro, 32 Go RAM. Clavier légendaire ThinkPad, sécurité d'entreprise.",
      sku: "LNV-X1C-G11",
      price: toFcfa(1899).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: ordinateurs.id,
      name: "HP Spectre x360",
      description: "Convertible 2-en-1 élégant. Écran OLED tactile 13,5 pouces, Intel Evo Core i7, stylet inclus. Charnière 360° pour mode tablette, tente ou stand.",
      sku: "HP-S360-13",
      price: toFcfa(1399).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1544731612-de7f96afe55f?w=400",
      isAvailable: true,
    },

    // Audio
    {
      id: generateId(),
      storeId: store.id,
      categoryId: audio.id,
      name: "AirPods Pro 2",
      description: "Écouteurs sans fil avec réduction active du bruit. Audio spatial personnalisé, mode Transparence adaptative, charge MagSafe. Jusqu'à 6h d'écoute.",
      sku: "APP-APP2-USB",
      price: toFcfa(249).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1600294037681-c80b4cb5b434?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: audio.id,
      name: "Sony WH-1000XM5",
      description: "Casque sans fil à réduction de bruit leader du marché. 8 microphones, autonomie 30h, charge rapide 3 min = 3h. Son Hi-Res Audio LDAC.",
      sku: "SNY-XM5-BLK",
      price: toFcfa(399).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: audio.id,
      name: "JBL Flip 6",
      description: "Enceinte portable Bluetooth robuste. Son puissant 360°, basses profondes, étanche IP67. 12h d'autonomie, PartyBoost pour connecter plusieurs enceintes.",
      sku: "JBL-F6-BLU",
      price: toFcfa(129).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: audio.id,
      name: "Bose QuietComfort Ultra",
      description: "Casque supra-auriculaire avec immersion audio personnalisée. Réduction de bruit personnalisée, audio spatial, confort premium. Jusqu'à 24h d'autonomie.",
      sku: "BSE-QCU-BLK",
      price: toFcfa(429).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1546435770-a3e426bf472b?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: audio.id,
      name: "Samsung Galaxy Buds3 Pro",
      description: "Écouteurs true wireless avec IA Galaxy. Réduction active du bruit adaptative, son 24bit Hi-Fi, traduction en temps réel. Design lumineux à tige.",
      sku: "SAM-GB3P-SLV",
      price: toFcfa(229).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=400",
      isAvailable: true,
    },

    // Accessoires
    {
      id: generateId(),
      storeId: store.id,
      categoryId: accessoires.id,
      name: "Chargeur Anker 737 140W",
      description: "Chargeur GaNPrime 3 ports 140W. Charge un MacBook Pro 16 pouces à pleine vitesse. Technologie ActiveShield 2.0 pour la sécurité. Compact et léger.",
      sku: "ANK-737-140W",
      price: toFcfa(109).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: accessoires.id,
      name: "Power Bank 20000mAh",
      description: "Batterie externe haute capacité avec charge rapide 65W. Charge un laptop et 2 appareils simultanément. Écran LED affichant le pourcentage. Voltsafe pour la sécurité.",
      sku: "PB-20K-65W",
      price: toFcfa(89).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1609592424303-565982b0be57?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: accessoires.id,
      name: "Support MagSafe 3-en-1",
      description: "Station de charge sans fil pour iPhone, Apple Watch et AirPods. Design aluminium premium, charge rapide 15W. Rotation 360° pour mode paysage.",
      sku: "ST-M3N1-WHT",
      price: toFcfa(149).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1586816879360-004f5b0c51e3?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: accessoires.id,
      name: "Câble USB-C vers Lightning 2m",
      description: "Câble tressé renforcé MFi certifié. Supporte charge rapide 20W, transfert données USB 2.0. Connecteurs aluminium, gaine nylon tressé. Garantie à vie.",
      sku: "CBL-UC-LGT-2M",
      price: toFcfa(29).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1622434641406-a158123450f9?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: accessoires.id,
      name: "Coque iPhone 15 Pro Max",
      description: "Coque de protection militaire avec MagSafe. Protection contre les chutes jusqu'à 4m, bords surélevés pour l'écran et les caméras. Design transparent anti-jaunissement.",
      sku: "CS-15PM-CLR",
      price: toFcfa(49).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1603313011101-320f26a4f6f6?w=400",
      isAvailable: true,
    },

    // Gaming
    {
      id: generateId(),
      storeId: store.id,
      categoryId: gaming.id,
      name: "PlayStation 5 Slim",
      description: "Console nouvelle génération Sony, version compacte. SSD 1 To intégré, ray tracing, 4K 120Hz. Manette DualSense avec retour haptique et gâchettes adaptatives.",
      sku: "SNY-PS5-SLM",
      price: toFcfa(499).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: gaming.id,
      name: "Xbox Series X",
      description: "Console Microsoft la plus puissante. 12 TFLOPS, SSD 1 To, 4K 120Hz, ray tracing. Quick Resume pour basculer entre jeux instantanément. Game Pass compatible.",
      sku: "MS-XSX-1TB",
      price: toFcfa(499).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1621252179027-94459d27d3ee?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: gaming.id,
      name: "Nintendo Switch OLED",
      description: "Console hybride avec écran OLED 7 pouces vibrant. Dock avec port LAN, 64 Go stockage, son amélioré. Jouez sur TV, mode tablette ou portable.",
      sku: "NTD-SWO-WHT",
      price: toFcfa(349).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: gaming.id,
      name: "Steam Deck OLED 512Go",
      description: "Console PC portable Valve. Écran OLED 7,4 pouces HDR, APU AMD personnalisée, 512 Go SSD NVMe. Jouez à votre bibliothèque Steam n'importe où.",
      sku: "VL-SDO-512",
      price: toFcfa(549).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1592840496694-26d035b52b48?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: gaming.id,
      name: "Manette Xbox Elite S2",
      description: "Manette pro avec composants interchangeables. Palettes arrière, sticks ajustables, gâchettes à course réduite. Autonomie 40h, étui de transport inclus.",
      sku: "MS-ELT-S2",
      price: toFcfa(179).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1598550476439-6847785fcea6?w=400",
      isAvailable: true,
    },

    // Maison Connectée
    {
      id: generateId(),
      storeId: store.id,
      categoryId: maison.id,
      name: "Amazon Echo Show 10",
      description: "Écran intelligent HD 10 pouces avec caméra motorisée qui vous suit. Alexa intégrée, hub Zigbee, streaming Netflix/Prime Video. Parfait pour les appels vidéo.",
      sku: "AMZ-ES10-3G",
      price: toFcfa(249).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1543512214-318c77a07232?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: maison.id,
      name: "Google Nest Hub Max",
      description: "Écran intelligent 10 pouces avec caméra intégrée. Assistant Google, reconnaissance faciale Face Match, contrôle domotique. Son stéréo puissant.",
      sku: "GGL-NHM-2G",
      price: toFcfa(229).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1558089687-f282ffcbc126?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: maison.id,
      name: "Philips Hue Starter Kit",
      description: "Kit éclairage connecté avec 3 ampoules White & Color et pont Hue. 16 millions de couleurs, synchronisation musique/films. Contrôle vocal et application.",
      sku: "PHL-HUE-SK3",
      price: toFcfa(199).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1558618666-fcd25c85f82e?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: maison.id,
      name: "Ring Video Doorbell Pro 2",
      description: "Sonnette vidéo 3D avec détection de mouvement. Vision nocturne couleur, audio bidirectionnel, vue aérienne 3D. Alimentation filaire ou batterie.",
      sku: "RNG-VDP2-3D",
      price: toFcfa(259).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1558002038-1055907df827?w=400",
      isAvailable: true,
    },
    {
      id: generateId(),
      storeId: store.id,
      categoryId: maison.id,
      name: "Robot Aspirateur Roborock S8",
      description: "Aspirateur robot avec station de vidage automatique. Navigation LiDAR, aspiration 6000Pa, serpillère vibrante. Cartographie multi-étages, zones interdites.",
      sku: "RBK-S8-PRO",
      price: toFcfa(599).toString(),
      currency: "XOF",
      imageUrl: "https://images.unsplash.com/photo-1589820296156-2454bb8a6d54?w=400",
      isAvailable: true,
    },
  ];

  const insertedProducts = await db
    .insert(products)
    .values(productsData)
    .returning();

  console.log("🔧 Creating product variants...");
  const variantsData = [
    // iPhone 15 Pro Max variants
    { id: generateId(), productId: insertedProducts[0].id, name: "256 Go - Titane Naturel", sku: "IPH-15PM-256-TN", price: toFcfa(1199).toString() },
    { id: generateId(), productId: insertedProducts[0].id, name: "512 Go - Titane Bleu", sku: "IPH-15PM-512-TB", price: toFcfa(1399).toString() },
    { id: generateId(), productId: insertedProducts[0].id, name: "1 To - Titane Noir", sku: "IPH-15PM-1T-TBK", price: toFcfa(1599).toString() },

    // Samsung S24 Ultra variants
    { id: generateId(), productId: insertedProducts[1].id, name: "256 Go - Gris Titane", sku: "SAM-S24U-256-GT", price: toFcfa(1299).toString() },
    { id: generateId(), productId: insertedProducts[1].id, name: "512 Go - Noir Titane", sku: "SAM-S24U-512-BT", price: toFcfa(1499).toString() },
    { id: generateId(), productId: insertedProducts[1].id, name: "1 To - Violet Titane", sku: "SAM-S24U-1T-VT", price: toFcfa(1699).toString() },

    // MacBook Pro variants
    { id: generateId(), productId: insertedProducts[5].id, name: "M3 Pro 18Go/512Go", sku: "APP-MBP14-M3P-512", price: toFcfa(1999).toString() },
    { id: generateId(), productId: insertedProducts[5].id, name: "M3 Max 36Go/1To", sku: "APP-MBP14-M3X-1T", price: toFcfa(3199).toString() },

    // AirPods Pro 2 variants
    { id: generateId(), productId: insertedProducts[10].id, name: "Avec boîtier MagSafe USB-C", sku: "APP-APP2-USBC", price: toFcfa(249).toString() },
    { id: generateId(), productId: insertedProducts[10].id, name: "Avec boîtier charge sans fil", sku: "APP-APP2-WLC", price: toFcfa(269).toString() },
  ];

  await db.insert(productVariants).values(variantsData);

  console.log("📦 Creating inventory...");
  const inventoryData = insertedProducts.map((product) => ({
    id: generateId(),
    productId: product.id,
    quantityAvailable: Math.floor(Math.random() * 50) + 10,
    minimumStock: 5,
  }));

  await db.insert(inventory).values(inventoryData);

  console.log("👥 Creating customers...");

  const usersRes = await db
  .insert(users)
  .values([
    {
      id: generateId(),
      passwordHash: customerPassword,
      email: "jean.dupont@email.ci",
      firstName: "Jean",
      lastName: "Dupont",
      role: "CUSTOMER",
      isActive: true,
    },
    {
      id: generateId(),
      passwordHash: customerPassword,
      email: "marie.kouassi@email.ci",
      firstName: "Marie",
      lastName: "Kouassi",
      role: "CUSTOMER",
      isActive: true,
    },
    {
      id: generateId(),
      passwordHash: customerPassword,
      email: "pierre.bamba@email.ci",
      firstName: "Pierre",
      lastName: "Bamba",
      role: "CUSTOMER",
      isActive: true,
    },
  ])
  .returning();

  const customersData = [
    {
      id: generateId(),
      storeId: store.id,
      phone: "+225 07 12 34 56 78",
      email: usersRes[0].email,
      firstName: usersRes[0].firstName,
      lastName: usersRes[0].lastName,
      userId: usersRes[0].id,
      notes: "Client fidèle, préfère les produits Apple",
    },
    {
      id: generateId(),
      storeId: store.id,
      phone: "+225 05 98 76 54 32",
      email: usersRes[1].email,
      firstName: usersRes[1].firstName,
      lastName: usersRes[1].lastName,
      userId: usersRes[1].id,
      notes: "Intéressée par les produits gaming",
    },
    {
      id: generateId(),
      storeId: store.id,
      phone: "+225 01 23 45 67 89",
      email: usersRes[2].email,
      firstName: usersRes[2].firstName,
      lastName: usersRes[2].lastName,
      userId: usersRes[2].id,
      notes: "Cherche des accessoires pour son bureau",
    },
  ];

  const insertedCustomers = await db
    .insert(customers)
    .values(customersData)
    .returning();

  console.log("🏠 Creating customer addresses...");
  await db.insert(customerAddresses).values([
    {
      id: generateId(),
      customerId: insertedCustomers[0].id,
      country: "Côte d'Ivoire",
      city: "Abidjan",
      addressLine1: "Cocody, Rue des Jardins, Villa 45",
      addressLine2: "Près du Super U",
      isDefault: true,
    },
    {
      id: generateId(),
      customerId: insertedCustomers[0].id,
      country: "Côte d'Ivoire",
      city: "Abidjan",
      addressLine1: "Plateau, Avenue Noguès, Immeuble Le Cygne",
      addressLine2: "Bureau 304",
      isDefault: false,
    },
    {
      id: generateId(),
      customerId: insertedCustomers[1].id,
      country: "Côte d'Ivoire",
      city: "Abidjan",
      addressLine1: "Marcory, Boulevard de Marseille, Résidence Les Palmiers",
      addressLine2: "Appartement 12B",
      isDefault: true,
    },
  ]);

  console.log("🛒 Creating sample carts...");
  const [cart1] = await db
    .insert(carts)
    .values({
      id: generateId(),
      customerId: insertedCustomers[0].id,
      status: "ACTIVE",
    })
    .returning();

  await db.insert(cartItems).values([
    {
      id: generateId(),
      cartId: cart1.id,
      productId: insertedProducts[0].id,
      quantity: 1,
      unitPrice: insertedProducts[0].price,
      subtotal: insertedProducts[0].price,
    },
    {
      id: generateId(),
      cartId: cart1.id,
      productId: insertedProducts[10].id,
      quantity: 2,
      unitPrice: insertedProducts[10].price,
      subtotal: (Number(insertedProducts[10].price) * 2).toString(),
    },
  ]);

  console.log("📋 Creating sample orders...");
  const [order1] = await db
    .insert(orders)
    .values({
      id: generateId(),
      storeId: store.id,
      customerId: insertedCustomers[0].id,
      cartId: cart1.id,
      orderNumber: "CMD-TECH-240621-001",
      status: "DELIVERED",
      subtotal: "838800",
      deliveryFee: "3000",
      totalAmount: "841800",
      notes: "Livrer en fin de journée",
    })
    .returning();

  await db.insert(orderItems).values([
    {
      id: generateId(),
      orderId: order1.id,
      productId: insertedProducts[0].id,
      productName: insertedProducts[0].name,
      quantity: 1,
      unitPrice: insertedProducts[0].price,
      subtotal: insertedProducts[0].price,
    },
    {
      id: generateId(),
      orderId: order1.id,
      productId: insertedProducts[10].id,
      productName: insertedProducts[10].name,
      quantity: 2,
      unitPrice: insertedProducts[10].price,
      subtotal: (Number(insertedProducts[10].price) * 2).toString(),
    },
  ]);

  await db.insert(payments).values({
    id: generateId(),
    orderId: order1.id,
    provider: "Wave CI",
    transactionId: "WVE-20240621-ABC123",
    amount: "841800",
    currency: "XOF",
    status: "PAID",
    paidAt: new Date(),
  });

  const [order2] = await db
    .insert(orders)
    .values({
      id: generateId(),
      storeId: store.id,
      customerId: insertedCustomers[1].id,
      cartId: cart1.id,
      orderNumber: "CMD-TECH-240620-002",
      status: "PREPARING",
      subtotal: "359400",
      deliveryFee: "3000",
      totalAmount: "362400",
      notes: null,
    })
    .returning();

  await db.insert(orderItems).values({
    id: generateId(),
    orderId: order2.id,
    productId: insertedProducts[14].id,
    productName: insertedProducts[14].name,
    quantity: 1,
    unitPrice: insertedProducts[14].price,
    subtotal: insertedProducts[14].price,
  });

  console.log("🎙️ Creating sample voice sessions...");
  const [voiceSession1] = await db
    .insert(voiceSessions)
    .values({
      id: generateId(),
      storeId: store.id,
      customerId: insertedCustomers[0].id,
      startedAt: new Date(Date.now() - 3600000),
      endedAt: new Date(Date.now() - 3000000),
      durationSeconds: 600,
      status: "COMPLETED",
      finalOrderId: order1.id,
    })
    .returning();

  await db.insert(conversationMessages).values([
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "AI",
      content: "Bonjour ! Je suis votre assistant vocal TechStore. Comment puis-je vous aider aujourd'hui ?",
      timestamp: new Date(Date.now() - 3600000),
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "USER",
      content: "Je cherche un iPhone 15 Pro Max",
      timestamp: new Date(Date.now() - 3590000),
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "AI",
      content: "Parfait ! L'iPhone 15 Pro Max est disponible en plusieurs capacités. Quelle taille de stockage préférez-vous ? 256 Go, 512 Go ou 1 To ?",
      timestamp: new Date(Date.now() - 3580000),
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "USER",
      content: "Je prends le 256 Go en titane naturel",
      timestamp: new Date(Date.now() - 3570000),
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "AI",
      content: "Excellent choix ! L'iPhone 15 Pro Max 256 Go Titane Naturel est au prix de 719 400 FCFA. Souhaitez-vous ajouter des AirPods Pro 2 pour compléter votre expérience ?",
      timestamp: new Date(Date.now() - 3560000),
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "USER",
      content: "Oui, prenez-moi deux paires d'AirPods",
      timestamp: new Date(Date.now() - 3550000),
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "AI",
      content: "C'est noté ! Deux AirPods Pro 2 à 149 400 FCFA l'unité. Votre panier total est de 838 800 FCFA. Souhaitez-vous passer commande ?",
      timestamp: new Date(Date.now() - 3540000),
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "USER",
      content: "Oui, livrez à mon adresse habituelle",
      timestamp: new Date(Date.now() - 3530000),
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      sender: "AI",
      content: "Commande confirmée ! Votre numéro de commande est CMD-TECH-240621-001. Livraison prévue demain à Cocody. Merci pour votre confiance !",
      timestamp: new Date(Date.now() - 3520000),
    },
  ]);

  await db.insert(conversationEvents).values([
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      eventType: "SESSION_STARTED",
      payload: { customerId: insertedCustomers[0].id, greeting: "auto" },
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      eventType: "PRODUCT_SEARCHED",
      payload: { query: "iPhone 15 Pro Max", results: 1 },
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      eventType: "PRODUCT_FOUND",
      payload: { productId: insertedProducts[0].id, name: "iPhone 15 Pro Max" },
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      eventType: "ITEM_ADDED",
      payload: { productId: insertedProducts[0].id, quantity: 1, variant: "256 Go - Titane Naturel" },
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      eventType: "ITEM_ADDED",
      payload: { productId: insertedProducts[10].id, quantity: 2, variant: "Avec boîtier MagSafe USB-C" },
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      eventType: "ORDER_CREATED",
      payload: { orderId: order1.id, orderNumber: "CMD-TECH-240621-001", total: 841800 },
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      eventType: "ORDER_CONFIRMED",
      payload: { orderId: order1.id, paymentMethod: "Wave CI" },
    },
    {
      id: generateId(),
      voiceSessionId: voiceSession1.id,
      eventType: "SESSION_ENDED",
      payload: { duration: 600, status: "COMPLETED" },
    },
  ]);

  console.log("✅ Seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`   • Users: 3 (admin, manager, staff)`);
  console.log(`   • Store: TechStore CI`);
  console.log(`   • Categories: 6`);
  console.log(`   • Products: ${insertedProducts.length}`);
  console.log(`   • Variants: ${variantsData.length}`);
  console.log(`   • Customers: ${insertedCustomers.length}`);
  console.log(`   • Orders: 2`);
  console.log(`   • Voice Sessions: 1 (with full conversation)`);
  console.log(`\n💡 Login credentials:`);
  console.log(`   Admin: admin@techstore.ci / admin123`);
  console.log(`   Manager: manager@techstore.ci / manager123`);
  console.log(`   Staff: staff@techstore.ci / staff123`);
}

// Run seed if executed directly
if (require.main === module) {
  seed()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("❌ Seed failed:", error);
      process.exit(1);
    });
}

export { seed };