import { User } from "../db/schema/users";
import { Customer } from "../db/schema/customers";

declare global {
  namespace Express {
    interface Request {
      user?: User;
      customer?: Customer;
    }
  }
}

export {};
