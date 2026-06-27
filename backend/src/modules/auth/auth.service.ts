import { db } from "../../config/database";
import { users, NewUser } from "../../db/schema/users";
import { storeUsers } from "../../db/schema/stores";
import { customers } from "../../db/schema/customers";
import { eq } from "drizzle-orm";
import { hashPassword, comparePassword } from "../../utils/password";
import { generateToken } from "../../utils/jwt";
import { AppError } from "../../middleware/errorHandler";
import { logger } from "../../config/logger";

interface RegisterInput {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  role?: "SUPER_ADMIN" | "STORE_OWNER" | "STORE_MANAGER" | "STAFF" | "CUSTOMER";
  storeId?: string;
  phone?: string;
}

interface LoginInput {
  email: string;
  password: string;
}

interface ChangePasswordInput {
  currentPassword: string;
  newPassword: string;
}

export class AuthService {
  async register(input: RegisterInput) {
    const existing = await db
      .select()
      .from(users)
      .where(eq(users.email, input.email))
      .limit(1);

    if (existing.length > 0) {
      throw new AppError("EMAIL_EXISTS", "Email already registered", 409);
    }

    const passwordHash = await hashPassword(input.password);

    const newUser: NewUser = {
      email: input.email,
      passwordHash,
      firstName: input.firstName,
      lastName: input.lastName,
      role: input.role || "STAFF",
    };

    const [user] = await db.insert(users).values(newUser).returning();

    // If registering as customer, also create customer profile
    let customerProfile = null;
    if (input.role === "CUSTOMER" && input.phone) {
      const [customer] = await db
        .insert(customers)
        .values({
          userId: user.id,
          phone: input.phone,
          email: input.email,
          firstName: input.firstName,
          lastName: input.lastName,
        })
        .returning();
      customerProfile = {
        id: customer.id,
        phone: customer.phone,
        email: customer.email,
        firstName: customer.firstName,
        lastName: customer.lastName,
      };
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      customer: customerProfile,
      token,
    };
  }

  async envlogin(input: LoginInput) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.email, input.email))
      .limit(1);

    if (!user) {
      throw new AppError("INVALID_CREDENTIALS", "Invalid email or password", 401);
    }

    if (!user.isActive) {
      throw new AppError("ACCOUNT_INACTIVE", "Account is deactivated", 403);
    }

    const isValid = await comparePassword(input.password, user.passwordHash);
    if (!isValid) {
      throw new AppError("INVALID_CREDENTIALS", "Invalid email or password", 401);
    }

    const token = generateToken({
      userId: user.id,
      email: user.email,
      role: user.role,
    });

    // If customer, also return customer profile
    let customerProfile = null;
    if (user.role === "CUSTOMER") {
      const [customer] = await db
        .select()
        .from(customers)
        .where(eq(customers.userId, user.id))
        .limit(1);
      if (customer) {
        customerProfile = {
          id: customer.id,
          phone: customer.phone,
          email: customer.email,
          firstName: customer.firstName,
          lastName: customer.lastName,
        };
      }
    }

    return {
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
      },
      customer: customerProfile,
      token,
    };
  }

  async getMe(userId: string) {
    const [user] = await db
      .select({
        id: users.id,
        email: users.email,
        firstName: users.firstName,
        lastName: users.lastName,
        role: users.role,
        isActive: users.isActive,
        createdAt: users.createdAt,
      })
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new AppError("USER_NOT_FOUND", "User not found", 404);
    }

    // For non-customer users, also return their storeId
    let storeId: string | undefined;
    if (user.role !== "CUSTOMER") {
      const [storeUser] = await db
        .select({ storeId: storeUsers.storeId })
        .from(storeUsers)
        .where(eq(storeUsers.userId, userId))
        .limit(1);
      storeId = storeUser?.storeId;
    }

    return { ...user, storeId };
  }

  async getCustomerProfile(userId: string) {
    const [customer] = await db
      .select()
      .from(customers)
      .where(eq(customers.userId, userId))
      .limit(1);

    if (!customer) {
      return null;
    }

    return {
      id: customer.id,
      phone: customer.phone,
      email: customer.email,
      firstName: customer.firstName,
      lastName: customer.lastName,
    };
  }

  async changePassword(userId: string, input: ChangePasswordInput) {
    const [user] = await db
      .select()
      .from(users)
      .where(eq(users.id, userId))
      .limit(1);

    if (!user) {
      throw new AppError("USER_NOT_FOUND", "User not found", 404);
    }

    const isValid = await comparePassword(input.currentPassword, user.passwordHash);
    if (!isValid) {
      throw new AppError("INVALID_PASSWORD", "Current password is incorrect", 400);
    }

    const newHash = await hashPassword(input.newPassword);
    await db
      .update(users)
      .set({ passwordHash: newHash })
      .where(eq(users.id, userId));
  }
}
