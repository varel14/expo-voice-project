import { db } from "../../config/database";
import { inventory, NewInventory } from "../../db/schema/inventory";
import { products } from "../../db/schema/products";
import { eq, and, lte, sql } from "drizzle-orm";
import { AppError } from "../../middleware/errorHandler";
import { calculatePagination, buildMeta } from "../../utils/helpers";

interface UpdateStockInput {
  quantityAvailable: number;
  minimumStock?: number;
}

interface AdjustStockInput {
  quantity: number;
  reason: string;
}

export class InventoryService {
  async getByProductId(productId: string) {
    const [item] = await db
      .select()
      .from(inventory)
      .where(eq(inventory.productId, productId))
      .limit(1);

    if (!item) {
      throw new AppError("INVENTORY_NOT_FOUND", "Inventory record not found for this product", 404);
    }

    return item;
  }

  async updateStock(productId: string, input: UpdateStockInput) {
    const existing = await db
      .select()
      .from(inventory)
      .where(eq(inventory.productId, productId))
      .limit(1);

    if (existing.length === 0) {
      // Create new inventory record
      const newInventory: NewInventory = {
        productId,
        quantityAvailable: input.quantityAvailable,
        minimumStock: input.minimumStock ?? 0,
      };
      const [created] = await db.insert(inventory).values(newInventory).returning();
      return created;
    }

    const [updated] = await db
      .update(inventory)
      .set({
        quantityAvailable: input.quantityAvailable,
        minimumStock: input.minimumStock ?? existing[0].minimumStock,
      })
      .where(eq(inventory.productId, productId))
      .returning();

    return updated;
  }

  async adjustStock(productId: string, input: AdjustStockInput) {
    const existing = await this.getByProductId(productId);

    const newQuantity = existing.quantityAvailable + input.quantity;
    if (newQuantity < 0) {
      throw new AppError("INSUFFICIENT_STOCK", "Cannot reduce stock below zero", 400);
    }

    const [updated] = await db
      .update(inventory)
      .set({ quantityAvailable: newQuantity })
      .where(eq(inventory.productId, productId))
      .returning();

    return updated;
  }

  async getLowStock(storeId?: string) {
    let query = db
      .select({
        inventory: inventory,
        product: {
          id: products.id,
          name: products.name,
          sku: products.sku,
          storeId: products.storeId,
        },
      })
      .from(inventory)
      .innerJoin(products, eq(inventory.productId, products.id))
      .where(lte(inventory.quantityAvailable, inventory.minimumStock));

    if (storeId) {
      query = query.where(eq(products.storeId, storeId));
    }

    return query;
  }

  async getStoreInventory(storeId: string, page: number, limit: number) {
    const { offset, limit: limitVal } = calculatePagination(page, limit);

    const items = await db
      .select({
        inventory: inventory,
        product: {
          id: products.id,
          name: products.name,
          sku: products.sku,
          price: products.price,
          isAvailable: products.isAvailable,
        },
      })
      .from(inventory)
      .innerJoin(products, eq(inventory.productId, products.id))
      .where(eq(products.storeId, storeId))
      .limit(limitVal)
      .offset(offset);

    const [totalResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(inventory)
      .innerJoin(products, eq(inventory.productId, products.id))
      .where(eq(products.storeId, storeId));

    return {
      items,
      meta: buildMeta(page, limit, Number(totalResult.count)),
    };
  }

  async reserveStock(productId: string, quantity: number): Promise<boolean> {
    const [item] = await db
      .select()
      .from(inventory)
      .where(eq(inventory.productId, productId))
      .limit(1);

    if (!item || item.quantityAvailable < quantity) {
      return false;
    }

    await db
      .update(inventory)
      .set({ quantityAvailable: item.quantityAvailable - quantity })
      .where(eq(inventory.productId, productId));

    return true;
  }

  async releaseStock(productId: string, quantity: number): Promise<void> {
    const [item] = await db
      .select()
      .from(inventory)
      .where(eq(inventory.productId, productId))
      .limit(1);

    if (item) {
      await db
        .update(inventory)
        .set({ quantityAvailable: item.quantityAvailable + quantity })
        .where(eq(inventory.productId, productId));
    }
  }
}
