import { Router } from "express";
import { CustomerAuthController } from "./customer-auth.controller";
import { authenticateCustomer } from "../../middleware/auth";
import { authLimiter } from "../../middleware/rateLimiter";
import { validate } from "../../middleware/validate";
import {
  customerRegisterSchema,
  customerLoginSchema,
  customerChangePasswordSchema,
} from "./customer-auth.validation";

const router = Router();
const controller = new CustomerAuthController();

router.post("/register", authLimiter, validate(customerRegisterSchema), controller.register);
router.post("/login", authLimiter, validate(customerLoginSchema), controller.login);
router.get("/me", authenticateCustomer, controller.getMe);
router.post("/change-password", authenticateCustomer, validate(customerChangePasswordSchema), controller.changePassword);

export default router;
