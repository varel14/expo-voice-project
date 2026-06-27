import { db } from "../../config/database";
import {
  customers,
  customerAddresses,
  NewCustomer,
  NewCustomerAddress,
} from "../../db/schema/customers";
import { eq, and, like, count, sql } from "drizzle-orm";
import { AppError } from "../../middleware/errorHandler";
import { calculatePagination, buildMeta, sanitizePhone } from "../../utils/helpers";

interface CreateCustomerInput {
  storeId?: string;
  phone: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  notes?: string;
}

interface UpdateCustomerInput {
  phone?: string;
  email?: string;
  firstName?: string;
  lastName?: string;
  notes?: string;
}

interface CreateAddressInput {
  country?: string;
  city?: string;
  addressLine1?: string;
  addressLine2?: string;
  isDefault?: boolean;
}

export class CustomersService {
  async create(input: CreateCustomerInput) {
    const sanitizedPhone = sanitizePhone(input.phone);

    // Check if customer with this phone already exists
    const existing = await db
      .select()
      .from(customers)
      .where(eq(customers.phone, sanitizedPhone))
      .limit(1);

    if (existing.length > 0) {
      throw new AppError(
        "CUSTOMER_EXISTS",
        "Customer with this phone number already exists",
        409
      );
    }

    const newCustomer: NewCustomer = {
      phone: sanitizedPhone,
      email: input.email,
      firstName: input.firstName,
      lastName: input.lastName,
      notes: input.notes,
    };

    const [customer] = await db.insert(customers).values(newCustomer).returning();
    return customer;
  }

  async getAll(filters: {
    page: number;
    limit: number;
    storeId?: string;
    search?: string;
  }) {
    const { offset, limit } = calculatePagination(filters.page, filters.limit);

    let conditions = [];
    if (filters.search) {
      conditions.push(
        sql`${customers.phone} ILIKE ${`%${filters.search}%`} OR \
            ${customers.firstName} ILIKE ${`%${filters.search}%`} OR \
            ${customers.lastName} ILIKE ${`%${filters.search}%`}`
      );
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;

    const [totalResult] = await db
      .select({ count: count() })
      .from(customers)
      .where(whereClause);

    const items = await db
      .select()
      .from(customers)
      .where(whereClause)
      .limit(limit)
      .offset(offset);

    return {
      items,
      meta: buildMeta(filters.page, filters.limit, Number(totalResult.count)),
    };
  }

  async getById(id: string) {
    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, id))
      .limit(1);

    if (!customer) {
      throw new AppError("CUSTOMER_NOT_FOUND", "Customer not found", 404);
    }

    const addresses = await db
      .select()
      .from(customerAddresses)
      .where(eq(customerAddresses.customerId, id));

    return { ...customer, addresses };
  }

  async getByPhone(phone: string) {
    const sanitizedPhone = sanitizePhone(phone);

    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.phone, sanitizedPhone))
      .limit(1);

    if (!customer) {
      throw new AppError("CUSTOMER_NOT_FOUND", "Customer not found", 404);
    }

    const addresses = await db
      .select()
      .from(customerAddresses)
      .where(eq(customerAddresses.customerId, customer.id));

    return { ...customer, addresses };
  }

  async update(id: string, input: UpdateCustomerInput) {
    await this.getById(id);

    const updateData: Partial<NewCustomer> = {};
    if (input.phone !== undefined) updateData.phone = sanitizePhone(input.phone);
    if (input.email !== undefined) updateData.email = input.email;
    if (input.firstName !== undefined) updateData.firstName = input.firstName;
    if (input.lastName !== undefined) updateData.lastName = input.lastName;
    if (input.notes !== undefined) updateData.notes = input.notes;

    const [updated] = await db
      .update(customers)
      .set(updateData)
      .where(eq(customers.id, id))
      .returning();

    return updated;
  }

  async delete(id: string) {
    await db.delete(customers).where(eq(customers.id, id));
  }

  // Addresses
  async addAddress(customerId: string, input: CreateAddressInput) {
    await this.getById(customerId);

    // If setting as default, unset other defaults
    if (input.isDefault) {
      await db
        .update(customerAddresses)
        .set({ isDefault: false })
        .where(eq(customerAddresses.customerId, customerId));
    }

    const newAddress: NewCustomerAddress = {
      customerId,
      country: input.country,
      city: input.city,
      addressLine1: input.addressLine1,
      addressLine2: input.addressLine2,
      isDefault: input.isDefault ?? false,
    };

    const [address] = await db
      .insert(customerAddresses)
      .values(newAddress)
      .returning();

    return address;
  }

  async getAddresses(customerId: string) {
    return db
      .select()
      .from(customerAddresses)
      .where(eq(customerAddresses.customerId, customerId));
  }

  async updateAddress(addressId: string, input: Partial<CreateAddressInput>) {
    const [address] = await db
      .select()
      .from(customerAddresses)
      .where(eq(customerAddresses.id, addressId))
      .limit(1);

    if (!address) {
      throw new AppError("ADDRESS_NOT_FOUND", "Address not found", 404);
    }

    // If setting as default, unset other defaults for this customer
    if (input.isDefault) {
      await db
        .update(customerAddresses)
        .set({ isDefault: false })
        .where(eq(customerAddresses.customerId, address.customerId));
    }

    const [updated] = await db
      .update(customerAddresses)
      .set({
        country: input.country,
        city: input.city,
        addressLine1: input.addressLine1,
        addressLine2: input.addressLine2,
        isDefault: input.isDefault,
      })
      .where(eq(customerAddresses.id, addressId))
      .returning();

    return updated;
  }

  async deleteAddress(addressId: string) {
    await db.delete(customerAddresses).where(eq(customerAddresses.id, addressId));
  }
}
