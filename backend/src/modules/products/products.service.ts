import { db } from "../../config/database";
import {
  products,
  productVariants,
  categories,
  NewProduct,
  NewCategory,
  NewProductVariant,
} from "../../db/schema";
import { eq, and, count, like, sql } from "drizzle-orm";
import { AppError } from "../../middleware/errorHandler";
import { calculatePagination, buildMeta } from "../../utils/helpers";
import { inventory } from "../../db/schema/inventory";

interface CreateCategoryInput {
  storeId: string;
  name: string;
  description?: string;
}

interface CreateProductInput {
  storeId: string;
  categoryId?: string;
  name: string;
  description?: string;
  sku: string;
  price: string | number;
  currency?: string;
  imageUrl?: string;
  isAvailable?: boolean;
  initialStock?: number;
}

interface UpdateProductInput {
  categoryId?: string | null;
  name?: string;
  description?: string;
  sku?: string;
  price?: string | number;
  currency?: string;
  imageUrl?: string | null;
  isAvailable?: boolean;
}

interface CreateVariantInput {
  name: string;
  sku: string;
  price: string | number;
}

export class ProductsService {
  // Categories
  async createCategory(input: CreateCategoryInput) {
    const newCategory: NewCategory = {
      storeId: input.storeId,
      name: input.name,
      description: input.description,
    };
    const [category] = await db.insert(categories).values(newCategory).returning();
    return category;
  }

  async getCategories(storeId: string) {
    return db.select().from(categories).where(eq(categories.storeId, storeId));
  }

  async updateCategory(id: string, input: Partial<CreateCategoryInput>) {
    const [category] = await db
      .select()
      .from(categories)
      .where(eq(categories.id, id))
      .limit(1);
    if (!category) throw new AppError("CATEGORY_NOT_FOUND", "Category not found", 404);

    const [updated] = await db
      .update(categories)
      .set({
        name: input.name,
        description: input.description,
      })
      .where(eq(categories.id, id))
      .returning();
    return updated;
  }

  async deleteCategory(id: string) {
    await db.delete(categories).where(eq(categories.id, id));
  }

  // Products
  async create(input: CreateProductInput) {
    // Check SKU uniqueness within store
    const existingSku = await db
      .select()
      .from(products)
      .where(and(eq(products.storeId, input.storeId), eq(products.sku, input.sku)))
      .limit(1);

    if (existingSku.length > 0) {
      throw new AppError("SKU_EXISTS", "SKU already exists in this store", 409);
    }

    const newProduct: NewProduct = {
      storeId: input.storeId,
      categoryId: input.categoryId,
      name: input.name,
      description: input.description,
      sku: input.sku,
      price: input.price.toString(),
      currency: input.currency || "USD",
      imageUrl: input.imageUrl,
      isAvailable: input.isAvailable ?? true,
    };

    const [product] = await db.insert(products).values(newProduct).returning();

    // Create inventory record if initial stock provided
    if (input.initialStock !== undefined) {
      await db.insert(inventory).values({
        productId: product.id,
        quantityAvailable: input.initialStock,
        minimumStock: 0,
      });
    }

    return product;
  }

  async getAll(filters: {
    page: number;
    limit: number;
    storeId?: string;
    categoryId?: string;
    search?: string;
    isAvailable?: boolean;
  }) {
    const { offset, limit } = calculatePagination(filters.page, filters.limit);

    let conditions = [];
    if (filters.search) conditions.push(like(products.name, `%${filters.search}%`));
    if (filters.storeId) conditions.push(eq(products.storeId, filters.storeId));
    if (filters.categoryId) conditions.push(eq(products.categoryId, filters.categoryId));
    if (filters.isAvailable !== undefined) conditions.push(eq(products.isAvailable, filters.isAvailable));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const countQuery = db
      .select({ count: count() })
      .from(products)
      .where(whereClause);

    const [totalResult] = await countQuery;

    const items = await db
      .select()
      .from(products)
      .where(whereClause)
      .limit(limit)
      .offset(offset);

    return {
      items,
      meta: buildMeta(filters.page, filters.limit, Number(totalResult.count)),
    };
  }

  async getById(id: string) {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, id))
      .limit(1);

    if (!product) throw new AppError("PRODUCT_NOT_FOUND", "Product not found", 404);

    const variants = await db
      .select()
      .from(productVariants)
      .where(eq(productVariants.productId, id));

    const [stock] = await db
      .select()
      .from(inventory)
      .where(eq(inventory.productId, id))
      .limit(1);

    return { ...product, variants, inventory: stock };
  }

  async update(id: string, input: UpdateProductInput) {
    await this.getById(id);

    const updateData: Partial<NewProduct> = {};
    if (input.categoryId !== undefined) updateData.categoryId = input.categoryId;
    if (input.name !== undefined) updateData.name = input.name;
    if (input.description !== undefined) updateData.description = input.description;
    if (input.sku !== undefined) updateData.sku = input.sku;
    if (input.price !== undefined) updateData.price = input.price.toString();
    if (input.currency !== undefined) updateData.currency = input.currency;
    if (input.imageUrl !== undefined) updateData.imageUrl = input.imageUrl;
    if (input.isAvailable !== undefined) updateData.isAvailable = input.isAvailable;

    const [updated] = await db
      .update(products)
      .set(updateData)
      .where(eq(products.id, id))
      .returning();

    return updated;
  }

  async delete(id: string) {
    await db.delete(products).where(eq(products.id, id));
  }

  // Variants
  async addVariant(productId: string, input: CreateVariantInput) {
    const [product] = await db
      .select()
      .from(products)
      .where(eq(products.id, productId))
      .limit(1);

    if (!product) throw new AppError("PRODUCT_NOT_FOUND", "Product not found", 404);

    const newVariant: NewProductVariant = {
      productId,
      name: input.name,
      sku: input.sku,
      price: input.price.toString(),
    };

    const [variant] = await db
      .insert(productVariants)
      .values(newVariant)
      .returning();

    return variant;
  }

  async removeVariant(variantId: string) {
    await db.delete(productVariants).where(eq(productVariants.id, variantId));
  }
}
