import { Router } from "express";
import { AuthController } from "./auth.controller";
import { authenticate } from "../../middleware/auth";
import { authLimiter } from "../../middleware/rateLimiter";
import { validate } from "../../middleware/validate";
import { registerSchema, loginSchema, changePasswordSchema } from "./auth.validation";

const router = Router();
const controller = new AuthController();

router.post("/register", authLimiter, validate(registerSchema), controller.register);
router.post("/login", authLimiter, validate(loginSchema), controller.login);
router.get("/me", authenticate, controller.getMe);
router.post("/change-password", authenticate, validate(changePasswordSchema), controller.changePassword);

export default router;
