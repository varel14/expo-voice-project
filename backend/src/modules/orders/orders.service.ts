import { db } from "../../config/database";
import { orders, orderItems, NewOrder, NewOrderItem } from "../../db/schema/orders";
import { carts, cartItems } from "../../db/schema/carts";
import { payments, NewPayment } from "../../db/schema/payments";
import { products } from "../../db/schema/products";
import { eq, and, desc, count, sql, inArray } from "drizzle-orm";
import { AppError } from "../../middleware/errorHandler";
import { generateOrderNumber } from "../../utils/helpers";
import { calculatePagination, buildMeta } from "../../utils/helpers";
import { InventoryService } from "../../modules/inventory/inventory.service";

interface CreateOrderInput {
  storeId: string;
  customerId: string;
  cartId: string;
  deliveryFee?: number;
  notes?: string;
}

interface OrderFilters {
  page: number;
  limit: number;
  storeId?: string;
  customerId?: string;
  status?: string;
}

export class OrdersService {
  private inventoryService = new InventoryService();

  async create(input: CreateOrderInput) {
    const [cart] = await db
      .select()
      .from(carts)
      .where(eq(carts.id, input.cartId))
      .limit(1);

    if (!cart) throw new AppError("CART_NOT_FOUND", "Cart not found", 404);
    if (cart.status !== "ACTIVE") throw new AppError("CART_INVALID", "Cart is not active", 400);

    const items = await db
      .select()
      .from(cartItems)
      .where(eq(cartItems.cartId, input.cartId));

    if (items.length === 0) throw new AppError("CART_EMPTY", "Cart is empty", 400);

    const subtotal = items.reduce((sum, item) => sum + Number(item.subtotal), 0);
    const deliveryFee = input.deliveryFee || 0;
    const totalAmount = subtotal + deliveryFee;
    const orderNumber = generateOrderNumber();

    const newOrder: NewOrder = {
      storeId: input.storeId,
      customerId: input.customerId,
      cartId: input.cartId,
      orderNumber,
      status: "PENDING",
      subtotal: subtotal.toFixed(2),
      deliveryFee: deliveryFee.toFixed(2),
      totalAmount: totalAmount.toFixed(2),
      notes: input.notes || null,
    };

    const [order] = await db.insert(orders).values(newOrder).returning();

    const orderItemsData: NewOrderItem[] = [];
    for (const item of items) {
      const [product] = await db
        .select({ name: products.name })
        .from(products)
        .where(eq(products.id, item.productId))
        .limit(1);

      orderItemsData.push({
        orderId: order.id,
        productId: item.productId,
        variantId: item.variantId,
        productName: product?.name || "Unknown Product",
        quantity: item.quantity,
        unitPrice: item.unitPrice,
        subtotal: item.subtotal,
      });
    }

    await db.insert(orderItems).values(orderItemsData);
    await db.update(carts).set({ status: "CONVERTED" }).where(eq(carts.id, input.cartId));

    return this.getById(order.id);
  }

  async getAll(filters: OrderFilters) {
    const { offset, limit } = calculatePagination(filters.page, filters.limit);

    let conditions = [];
    if (filters.storeId) conditions.push(eq(orders.storeId, filters.storeId));
    if (filters.customerId) conditions.push(eq(orders.customerId, filters.customerId));
    if (filters.status) {
      const statusList = filters.status.split(",");
      conditions.push(inArray(orders.status, statusList as any));
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(orders)
      .where(whereClause);

    const items = await db
      .select()
      .from(orders)
      .where(whereClause)
      .orderBy(desc(orders.createdAt))
      .limit(limit)
      .offset(offset);

    return {
      items,
      meta: buildMeta(filters.page, filters.limit, Number(totalResult.count)),
    };
  }

  async getById(id: string) {
    const [order] = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    if (!order) throw new AppError("ORDER_NOT_FOUND", "Order not found", 404);

    const items = await db
      .select()
      .from(orderItems)
      .where(eq(orderItems.orderId, id));

    const [payment] = await db
      .select()
      .from(payments)
      .where(eq(payments.orderId, id))
      .limit(1);

    return { ...order, items, payment };
  }

  async getByNumber(orderNumber: string) {
    const [order] = await db
      .select()
      .from(orders)
      .where(eq(orders.orderNumber, orderNumber))
      .limit(1);

    if (!order) throw new AppError("ORDER_NOT_FOUND", "Order not found", 404);
    return this.getById(order.id);
  }

  async updateStatus(id: string, status: string) {
    const order = await this.getById(id);
    const validStatuses = ["PENDING", "CONFIRMED", "PREPARING", "READY", "DELIVERING", "DELIVERED", "CANCELLED"];

    if (!validStatuses.includes(status)) {
      throw new AppError("INVALID_STATUS", "Invalid order status", 400);
    }

    if (status === "CANCELLED" && order.status !== "CANCELLED") {
      for (const item of order.items) {
        await this.inventoryService.releaseStock(item.productId, item.quantity);
      }
    }

    const [updated] = await db
      .update(orders)
      .set({ status: status as any })
      .where(eq(orders.id, id))
      .returning();

    return updated;
  }

  async cancelOrder(id: string) {
    return this.updateStatus(id, "CANCELLED");
  }

  async createPayment(orderId: string, provider: string, amount: number) {
    const order = await this.getById(orderId);

    const newPayment: NewPayment = {
      orderId,
      provider,
      amount: amount.toFixed(2),
      currency: order.currency || "USD",
      status: "PENDING",
    };

    const [payment] = await db.insert(payments).values(newPayment).returning();
    return payment;
  }
}
