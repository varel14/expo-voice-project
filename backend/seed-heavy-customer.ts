import "dotenv/config";
import { db } from "./src/config/database";
import {
  stores,
  categories,
  products,
  customers,
  carts,
  cartItems,
  orders,
  orderItems,
  payments,
  users,
} from "./src/db/schema";
import { hashPassword } from "./src/utils/password";
import { eq, sql } from "drizzle-orm";

const generateId = () => crypto.randomUUID();
const toFcfa = (usdPrice: number) => Math.round(usdPrice * 600);

async function seedHeavyCustomer() {
  console.log("🌱 Starting heavy customer seed...");

  // Get or create store
  let [store] = await db.select().from(stores).limit(1);
  if (!store) {
    console.log("🏪 Creating store...");
    [store] = await db
      .insert(stores)
      .values({
        id: generateId(),
        name: "TechStore CI",
        description: "Votre destination premium pour les produits électroniques en Côte d'Ivoire.",
        logoUrl: "https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=400",
        phone: "+225 07 08 09 10 11",
        email: "contact@techstore.ci",
        currency: "XOF",
        status: "ACTIVE",
      })
      .returning();
  }

  // Get or create categories
  let [smartphones] = await db.select().from(categories).where(sql`name = 'Smartphones'`).limit(1);
  if (!smartphones) {
    console.log("📂 Creating categories...");
    const categoriesData = [
      { id: generateId(), storeId: store.id, name: "Smartphones", description: "Téléphones intelligents" },
      { id: generateId(), storeId: store.id, name: "Ordinateurs", description: "Laptops et accessoires" },
      { id: generateId(), storeId: store.id, name: "Audio", description: "Écouteurs et casques" },
      { id: generateId(), storeId: store.id, name: "Accessoires", description: "Chargeurs et câbles" },
      { id: generateId(), storeId: store.id, name: "Gaming", description: "Consoles et manettes" },
    ];
    const insertedCategories = await db.insert(categories).values(categoriesData).returning();
    smartphones = insertedCategories.find(c => c.name === "Smartphones")!;
  }

  // Get or create products
  let existingProducts = await db.select().from(products).where(eq(products.storeId, store.id));
  if (existingProducts.length === 0) {
    console.log("📱 Creating products...");
    const productsData = [
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "iPhone 15 Pro Max", description: "Le smartphone le plus puissant d'Apple", sku: "IPH-15PM-256", price: toFcfa(1199).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1696446701796-da61225697cc?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Samsung Galaxy S24 Ultra", description: "Smartphone Android premium avec S Pen", sku: "SAM-S24U-512", price: toFcfa(1299).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1610945265078-3858a0b5d8f4?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Google Pixel 8 Pro", description: "L'expérience Android pure avec l'IA Google", sku: "GGL-P8P-256", price: toFcfa(999).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1598327105666-5b89351aff23?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Xiaomi 14 Ultra", description: "Smartphone photo professionnelle avec capteur Leica", sku: "XMI-14U-512", price: toFcfa(1099).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1592899677977-9c10ca588bbd?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "iPhone 15", description: "Design coloré avec Dynamic Island", sku: "IPH-15-128", price: toFcfa(799).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1695048133142-1a20484d2569?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "MacBook Pro 14 M3", description: "Ordinateur portable professionnel Apple", sku: "APP-MBP14-M3", price: toFcfa(1999).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Dell XPS 15", description: "Ultrabook Windows premium", sku: "DLL-XPS15-OLED", price: toFcfa(1799).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1593642632823-8f78536788c6?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "AirPods Pro 2", description: "Écouteurs sans fil avec réduction active du bruit", sku: "APP-APP2-USB", price: toFcfa(249).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1603302576837-37561b2e2302?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Sony WH-1000XM5", description: "Casque sans fil à réduction de bruit", sku: "SNY-XM5-BLK", price: toFcfa(399).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1618366712010-f4ae9c647dcb?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "JBL Flip 6", description: "Enceinte portable Bluetooth robuste", sku: "JBL-F6-BLU", price: toFcfa(129).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "PlayStation 5 Slim", description: "Console nouvelle génération Sony", sku: "SNY-PS5-SLM", price: toFcfa(499).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1606813907291-d86efa9b94db?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Xbox Series X", description: "Console Microsoft la plus puissante", sku: "MS-XSX-1TB", price: toFcfa(499).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1621252179027-94459d27d3ee?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Nintendo Switch OLED", description: "Console hybride avec écran OLED", sku: "NTD-SWO-WHT", price: toFcfa(349).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1578303512597-81e6cc155b3e?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Chargeur Anker 737 140W", description: "Chargeur GaNPrime 3 ports 140W", sku: "ANK-737-140W", price: toFcfa(109).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1583863788434-e58a36330cf0?w=400", isAvailable: true },
      { id: generateId(), storeId: store.id, categoryId: smartphones.id, name: "Power Bank 20000mAh", description: "Batterie externe haute capacité", sku: "PB-20K-65W", price: toFcfa(89).toString(), currency: "XOF", imageUrl: "https://images.unsplash.com/photo-1609592424303-565982b0be57?w=400", isAvailable: true },
    ];
    existingProducts = await db.insert(products).values(productsData).returning();
  }

  // Create heavy customer user and profile using unified auth
  console.log("👤 Creating heavy customer user and profile...");
  const customerPassword = await hashPassword("customer123");

  const [user] = await db
    .insert(users)
    .values({
      id: generateId(),
      email: "heavy.customer@email.ci",
      passwordHash: customerPassword,
      firstName: "Aime",
      lastName: "Otala",
      role: "CUSTOMER",
      isActive: true,
    })
    .returning();

  const [heavyCustomer] = await db
    .insert(customers)
    .values({
      userId: user.id,
      phone: "+225 07 12 34 56 78",
      email: user.email,
      firstName: user.firstName,
      lastName: user.lastName,
      notes: "Client fidèle avec plus de 10 commandes",
    })
    .returning();

  console.log(`✅ Heavy customer created: ${heavyCustomer.email}`);
  console.log(`   User ID: ${user.id}`);
  console.log(`   Customer ID: ${heavyCustomer.id}`);

  // Create 12 orders with various statuses
  const orderStatuses = [
    "DELIVERED",
    "DELIVERED",
    "DELIVERED",
    "DELIVERED",
    "DELIVERED",
    "DELIVERED",
    "DELIVERED",
    "DELIVERED",
    "CONFIRMED",
    "PREPARING",
    "READY",
    "CANCELLED",
  ];

  const orderNotes = [
    "Livrer en fin de journée",
    "Appeler avant livraison",
    "Laisser chez le gardien",
    null,
    "Livraison urgente",
    null,
    "Emballage cadeau svp",
    null,
    "Changer l'adresse de livraison",
    null,
    "Client absent, reprogrammer",
    "Annulé par le client",
  ];

  console.log("📋 Creating 12 orders with various statuses...");

  for (let i = 0; i < 12; i++) {
    const status = orderStatuses[i];
    const notes = orderNotes[i];

    // Create cart for this order
    const cart = (await db
      .insert(carts)
      .values({
        id: generateId(),
        customerId: heavyCustomer.id,
        status: "CONVERTED",
      })
      .returning())[0];

    // Add 1-3 random products to cart
    const numItems = Math.floor(Math.random() * 3) + 1;
    const shuffledProducts = [...existingProducts].sort(() => Math.random() - 0.5);
    const selectedProducts = shuffledProducts.slice(0, numItems);

    const cartItemsData = selectedProducts.map((product) => ({
      id: generateId(),
      cartId: cart.id,
      productId: product.id,
      quantity: Math.floor(Math.random() * 3) + 1,
      unitPrice: product.price,
      subtotal: (Number(product.price) * (Math.floor(Math.random() * 3) + 1)).toFixed(2),
    }));

    await db.insert(cartItems).values(cartItemsData);

    const subtotal = cartItemsData.reduce((sum, item) => sum + Number(item.subtotal), 0);
    const deliveryFee = status === "DELIVERED" ? 3000 : 0;
    const totalAmount = subtotal + deliveryFee;

    // Create order
    const order = (await db
      .insert(orders)
      .values({
        id: generateId(),
        storeId: store.id,
        customerId: heavyCustomer.id,
        cartId: cart.id,
        orderNumber: `CMD-HEAVY-${String(i + 1).padStart(3, "0")}`,
        status: status as any,
        subtotal: subtotal.toFixed(2),
        deliveryFee: deliveryFee.toFixed(2),
        totalAmount: totalAmount.toFixed(2),
        notes: notes,
      })
      .returning())[0];

    // Create order items
    const orderItemsData = cartItemsData.map((item) => {
      const product = existingProducts.find((p) => p.id === item.productId)!;
      return {
        id: generateId(),
        orderId: order.id,
        productId: item.productId,
        productName: product.name,
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      };
    });

    await db.insert(orderItems).values(orderItemsData);

    // Create payment for delivered orders
    if (status === "DELIVERED") {
      await db.insert(payments).values({
        id: generateId(),
        orderId: order.id,
        provider: "Wave CI",
        transactionId: `WVE-20240621-${generateId().slice(0, 8).toUpperCase()}`,
        amount: totalAmount.toFixed(2),
        currency: "XOF",
        status: "PAID",
        paidAt: new Date(),
      });
    }

    console.log(`  ✓ Order ${i + 1}/12: ${order.orderNumber} - ${status}`);
  }

  console.log("\n✅ Heavy customer seed completed successfully!");
  console.log("\n📊 Summary:");
  console.log(`   • Customer: ${heavyCustomer.email}`);
  console.log(`   • Password: customer123`);
  console.log(`   • Orders: 12 (various statuses)`);
  console.log(`   • Store: ${store.name}`);
  console.log(`\n💡 Customer credentials:`);
  console.log(`   Email: ${heavyCustomer.email}`);
  console.log(`   Password: customer123`);
  console.log(`   Login endpoint: POST /api/v1/auth/login`);
}

// Run seed if executed directly
if (require.main === module) {
  seedHeavyCustomer()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error("❌ Seed failed:", error);
      process.exit(1);
    });
}

export { seedHeavyCustomer };
