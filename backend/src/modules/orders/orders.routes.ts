import { Router } from "express";
import { OrdersController } from "./orders.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  createOrderSchema,
  updateStatusSchema,
  orderQuerySchema,
  createPaymentSchema,
} from "./orders.validation";

const router = Router();
const controller = new OrdersController();

router.post(
  "/",
  authenticate,
  validate(createOrderSchema),
  controller.create
);

router.get(
  "/",
  authenticate,
  // authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(orderQuerySchema),
  controller.getAll
);

router.get(
  "/:id",
  authenticate,
  controller.getById
);

router.get(
  "/number/:orderNumber",
  authenticate,
  controller.getByNumber
);

router.patch(
  "/:id/status",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(updateStatusSchema),
  controller.updateStatus
);

router.post(
  "/:id/cancel",
  authenticate,
  controller.cancelOrder
);

router.post(
  "/:id/payments",
  authenticate,
  validate(createPaymentSchema),
  controller.createPayment
);

export default router;
