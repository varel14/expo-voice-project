import { Router } from "express";
import { CartsController } from "./carts.controller";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  createCartSchema,
  addItemSchema,
  updateItemSchema,
  cartParamsSchema,
} from "./carts.validation";

const router = Router();
const controller = new CartsController();

router.post("/", authenticate, validate(createCartSchema), controller.create);
router.get("/:id", authenticate, validate(cartParamsSchema), controller.getById);
router.get("/customer/:customerId/active", authenticate, controller.getActiveByCustomer);
router.post("/:id/items", authenticate, validate(addItemSchema), controller.addItem);
router.patch("/items/:itemId", authenticate, validate(updateItemSchema), controller.updateItem);
router.delete("/items/:itemId", authenticate, controller.removeItem);
router.get("/:id/total", authenticate, validate(cartParamsSchema), controller.getCartTotal);

export default router;
