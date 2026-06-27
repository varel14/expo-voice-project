import { Router } from "express";
import { InventoryController } from "./inventory.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  updateStockSchema,
  adjustStockSchema,
  lowStockQuerySchema,
} from "./inventory.validation";

const router = Router();
const controller = new InventoryController();

router.get(
  "/low-stock",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  validate(lowStockQuerySchema),
  controller.getLowStock
);

router.get(
  "/store/:storeId",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  controller.getStoreInventory
);

router.get(
  "/product/:productId",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  controller.getByProductId
);

router.put(
  "/product/:productId",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  validate(updateStockSchema),
  controller.updateStock
);

router.post(
  "/product/:productId/adjust",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  validate(adjustStockSchema),
  controller.adjustStock
);

export default router;
