import { db } from "../../config/database";
import { carts, cartItems, NewCart, NewCartItem } from "../../db/schema/carts";
import { products, productVariants } from "../../db/schema/products";
import { eq, and, sql } from "drizzle-orm";
import { AppError } from "../../middleware/errorHandler";
import { InventoryService } from "../inventory/inventory.service";

interface AddItemInput {
  productId: string;
  variantId?: string;
  quantity: number;
}

export class CartsService {
  private inventoryService = new InventoryService();

  async create(customerId?: string, voiceSessionId?: string) {
    const newCart: NewCart = {
      customerId: customerId || null,
      voiceSessionId: voiceSessionId || null,
      status: "ACTIVE",
    };
    const [cart] = await db.insert(carts).values(newCart).returning();
    return cart;
  }

  async getById(id: string) {
    const [cart] = await db.select().from(carts).where(eq(carts.id, id)).limit(1);
    if (!cart) throw new AppError("CART_NOT_FOUND", "Cart not found", 404);

    const items = await db
      .select({
        item: cartItems,
        product: { id: products.id, name: products.name, sku: products.sku },
      })
      .from(cartItems)
      .innerJoin(products, eq(cartItems.productId, products.id))
      .where(eq(cartItems.cartId, id));

    return {
      ...cart,
      items: items.map((i) => ({ ...i.item, product: i.product })),
    };
  }

  async getActiveByCustomer(customerId: string) {
    const [cart] = await db
      .select()
      .from(carts)
      .where(and(eq(carts.customerId, customerId), eq(carts.status, "ACTIVE")))
      .limit(1);

    if (!cart) return null;
    return this.getById(cart.id);
  }

  async addItem(cartId: string, input: AddItemInput) {
    const cart = await this.getById(cartId);
    if (cart.status !== "ACTIVE") {
      throw new AppError("CART_INVALID", "Cart is not active", 400);
    }

    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, input.productId))
      .limit(1);

    if (!product || !product.isAvailable) {
      throw new AppError("PRODUCT_UNAVAILABLE", "Product is not available", 400);
    }

    let unitPrice = product.price;
    if (input.variantId) {
      const [variant] = await db
        .select()
        .from(productVariants)
        .where(eq(productVariants.id, input.variantId))
        .limit(1);
      if (variant) unitPrice = variant.price;
    }

    const available = await this.inventoryService.reserveStock(input.productId, input.quantity);
    if (!available) {
      throw new AppError("INSUFFICIENT_STOCK", "Not enough stock available", 400);
    }

    const subtotal = (Number(unitPrice) * input.quantity).toFixed(2);

    const [existing] = await db
      .select()
      .from(cartItems)
      .where(
        and(
          eq(cartItems.cartId, cartId),
          eq(cartItems.productId, input.productId),
          input.variantId
            ? eq(cartItems.variantId, input.variantId)
            : sql`${cartItems.variantId} IS NULL`
        )
      )
      .limit(1);

    if (existing) {
      const newQuantity = existing.quantity + input.quantity;
      const newSubtotal = (Number(unitPrice) * newQuantity).toFixed(2);
      const [updated] = await db
        .update(cartItems)
        .set({ quantity: newQuantity, subtotal: newSubtotal })
        .where(eq(cartItems.id, existing.id))
        .returning();
      return updated;
    }

    const newItem: NewCartItem = {
      cartId,
      productId: input.productId,
      variantId: input.variantId || null,
      quantity: input.quantity,
      unitPrice: unitPrice.toString(),
      subtotal,
    };

    const [item] = await db.insert(cartItems).values(newItem).returning();
    return item;
  }

  async updateItem(itemId: string, quantity: number) {
    const [item] = await db.select().from(cartItems).where(eq(cartItems.id, itemId)).limit(1);
    if (!item) throw new AppError("ITEM_NOT_FOUND", "Cart item not found", 404);

    const quantityDiff = quantity - item.quantity;
    if (quantityDiff > 0) {
      const available = await this.inventoryService.reserveStock(item.productId, quantityDiff);
      if (!available) throw new AppError("INSUFFICIENT_STOCK", "Not enough stock", 400);
    } else if (quantityDiff < 0) {
      await this.inventoryService.releaseStock(item.productId, Math.abs(quantityDiff));
    }

    const subtotal = (Number(item.unitPrice) * quantity).toFixed(2);
    const [updated] = await db
      .update(cartItems)
      .set({ quantity, subtotal })
      .where(eq(cartItems.id, itemId))
      .returning();

    return updated;
  }

  async removeItem(itemId: string) {
    const [item] = await db.select().from(cartItems).where(eq(cartItems.id, itemId)).limit(1);
    if (item) {
      await this.inventoryService.releaseStock(item.productId, item.quantity);
      await db.delete(cartItems).where(eq(cartItems.id, itemId));
    }
  }

  async convertToOrder(cartId: string) {
    await db.update(carts).set({ status: "CONVERTED" }).where(eq(carts.id, cartId));
  }

  async getCartTotal(cartId: string) {
    const result = await db
      .select({ total: sql<string>`COALESCE(SUM(${cartItems.subtotal}), 0)` })
      .from(cartItems)
      .where(eq(cartItems.cartId, cartId));
    return Number(result[0]?.total || 0);
  }
}
