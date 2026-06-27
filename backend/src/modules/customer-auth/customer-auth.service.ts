import { db } from "../../config/database";
import { customers, NewCustomer } from "../../db/schema/customers";
import { eq } from "drizzle-orm";
import { hashPassword, comparePassword } from "../../utils/password";
import { generateToken } from "../../utils/jwt";
import { AppError } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

interface RegisterInput {
  storeId: string;
  phone: string;
  email: string;
  password: string;
  firstName?: string;
  lastName?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export class CustomerAuthService {
  async register(input: RegisterInput) {
    const existing = await db
      .select()
      .from(customers)
      .where(eq(customers.email, input.email))
      .limit(1);

    if (existing.length > 0) {
      throw new AppError("EMAIL_EXISTS", "Email already registered", 409);
    }

    const passwordHash = await hashPassword(input.password);

    const newCustomer: NewCustomer = {
      storeId: input.storeId,
      phone: input.phone,
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
    };

    const [customer] = await db.insert(customers).values(newCustomer).returning();

    const token = generateToken({
      customerId: customer.id,
      email: customer.email,
      role: "CUSTOMER",
    });

    return {
      customer: {
        id: customer.id,
        storeId: customer.storeId,
        phone: customer.phone,
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
      },
      token,
    };
  }

  async login(input: LoginInput) {
    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.email, input.email))
      .limit(1);

    if (!customer) {
      throw new AppError("INVALID_CREDENTIALS", "Invalid email or password", 401);
    }

    if (!customer.isActive) {
      throw new AppError("ACCOUNT_INACTIVE", "Account is deactivated", 403);
    }

    if (!customer.passwordHash) {
      throw new AppError("NO_PASSWORD", "Please set a password for your account", 400);
    }

    const isValid = await comparePassword(input.password, customer.passwordHash);
    if (!isValid) {
      throw new AppError("INVALID_CREDENTIALS", "Invalid email or password", 401);
    }

    const token = generateToken({
      customerId: customer.id,
      email: customer.email,
      role: "CUSTOMER",
    });

    return {
      customer: {
        id: customer.id,
        storeId: customer.storeId,
        phone: customer.phone,
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
      },
      token,
    };
  }

  async getMe(customerId: string) {
    const [customer] = await db
      .select({
        id: customers.id,
        storeId: customers.storeId,
        phone: customers.phone,
        email: customers.email,
        firstName: customers.firstName,
        lastName: customers.lastName,
        isActive: customers.isActive,
        createdAt: customers.createdAt,
      })
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);

    if (!customer) {
      throw new AppError("CUSTOMER_NOT_FOUND", "Customer not found", 404);
    }

    return customer;
  }

  async changePassword(customerId: string, input: ChangePasswordInput) {
    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.id, customerId))
      .limit(1);

    if (!customer) {
      throw new AppError("CUSTOMER_NOT_FOUND", "Customer not found", 404);
    }

    if (!customer.passwordHash) {
      throw new AppError("NO_PASSWORD", "Please set a password for your account", 400);
    }

    const isValid = await comparePassword(input.currentPassword, customer.passwordHash);
    if (!isValid) {
      throw new AppError("INVALID_PASSWORD", "Current password is incorrect", 400);
    }

    const newHash = await hashPassword(input.newPassword);
    await db
      .update(customers)
      .set({ passwordHash: newHash })
      .where(eq(customers.id, customerId));
  }
}
