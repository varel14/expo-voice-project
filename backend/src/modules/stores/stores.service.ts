import { db } from "../../config/database";
import { stores, storeUsers, NewStore, Store } from "../../db/schema/stores";
import { users } from "../../db/schema/users";
import { eq, and, count, like, sql } from "drizzle-orm";
import { AppError } from "../../middleware/errorHandler";
import { calculatePagination, buildMeta } from "../../utils/helpers";

interface CreateStoreInput {
  name: string;
  description?: string;
  logoUrl?: string;
  phone?: string;
  email?: string;
  currency?: string;
}

interface UpdateStoreInput extends Partial<CreateStoreInput> {
  status?: "ACTIVE" | "INACTIVE" | "SUSPENDED";
}

interface AddUserInput {
  userId: string;
  role: "OWNER" | "MANAGER" | "STAFF";
}

export class StoresService {
  async create(input: CreateStoreInput): Promise<Store> {
    const newStore: NewStore = {
      name: input.name,
      description: input.description,
      logoUrl: input.logoUrl,
      phone: input.phone,
      email: input.email,
      currency: input.currency || "USD",
    };

    const [store] = await db.insert(stores).values(newStore).returning();
    return store;
  }

  async getAll(filters: { page: number; limit: number; status?: string }) {
    const { offset, limit } = calculatePagination(filters.page, filters.limit);

    let query = db.select().from(stores);
    let countQuery = db.select({ count: count() }).from(stores);

    if (filters.status) {
      query = query.where(eq(stores.status, filters.status as any));
      countQuery = countQuery.where(eq(stores.status, filters.status as any));
    }

    const [totalResult] = await countQuery;
    const items = await query.limit(limit).offset(offset);

    return {
      items,
      meta: buildMeta(filters.page, filters.limit, Number(totalResult.count)),
    };
  }

  async getById(id: string): Promise<Store> {
    const [store] = await db.select().from(stores).where(eq(stores.id, id)).limit(1);
    if (!store) {
      throw new AppError("STORE_NOT_FOUND", "Store not found", 404);
    }
    return store;
  }

  async update(id: string, input: UpdateStoreInput): Promise<Store> {
    await this.getById(id);

    const updateData: Partial<NewStore> = {};
    if (input.name !== undefined) updateData.name = input.name;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.logoUrl !== undefined) updateData.logoUrl = input.logoUrl;
    if (input.phone !== undefined) updateData.phone = input.phone;
    if (input.email !== undefined) updateData.email = input.email;
    if (input.currency !== undefined) updateData.currency = input.currency;
    if (input.status !== undefined) updateData.status = input.status as any;

    const [store] = await db
      .update(stores)
      .set(updateData)
      .where(eq(stores.id, id))
      .returning();

    return store;
  }

  async delete(id: string): Promise<void> {
    await this.getById(id);
    await db.delete(stores).where(eq(stores.id, id));
  }

  // Store Users
  async addUser(storeId: string, input: AddUserInput) {
    await this.getById(storeId);

    const [user] = await db.select().from(users).where(eq(users.id, input.userId)).limit(1);
    if (!user) {
      throw new AppError("USER_NOT_FOUND", "User not found", 404);
    }

    const existing = await db
      .select()
      .from(storeUsers)
      .where(and(eq(storeUsers.storeId, storeId), eq(storeUsers.userId, input.userId)))
      .limit(1);

    if (existing.length > 0) {
      throw new AppError("USER_ALREADY_ASSIGNED", "User is already assigned to this store", 409);
    }

    const [result] = await db
      .insert(storeUsers)
      .values({
        storeId,
        userId: input.userId,
        role: input.role,
      })
      .returning();

    return result;
  }

  async removeUser(storeId: string, userId: string): Promise<void> {
    await db
      .delete(storeUsers)
      .where(and(eq(storeUsers.storeId, storeId), eq(storeUsers.userId, userId)));
  }

  async getStoreUsers(storeId: string) {
    await this.getById(storeId);

    return db
      .select({
        id: storeUsers.id,
        role: storeUsers.role,
        createdAt: storeUsers.createdAt,
        user: {
          id: users.id,
          email: users.email,
          firstName: users.firstName,
          lastName: users.lastName,
          isActive: users.isActive,
        },
      })
      .from(storeUsers)
      .innerJoin(users, eq(storeUsers.userId, users.id))
      .where(eq(storeUsers.storeId, storeId));
  }
}
