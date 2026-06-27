import { Router } from "express";
import { StoresController } from "./stores.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  createStoreSchema,
  updateStoreSchema,
  addUserSchema,
  storeQuerySchema,
} from "./stores.validation";

const router = Router();
const controller = new StoresController();

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER"),
  validate(createStoreSchema),
  controller.create
);

router.get(
  "/",
  authenticate,
  validate(storeQuerySchema),
  controller.getAll
);

router.get("/:id", authenticate, controller.getById);

router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  validate(updateStoreSchema),
  controller.update
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER"),
  controller.delete
);

// Store Users
router.post(
  "/:id/users",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  validate(addUserSchema),
  controller.addUser
);

router.delete(
  "/:id/users/:userId",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  controller.removeUser
);

router.get("/:id/users", authenticate, controller.getStoreUsers);

export default router;
