import { Router } from "express";
import { ProductsController } from "./products.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  createCategorySchema,
  updateCategorySchema,
  createProductSchema,
  updateProductSchema,
  productQuerySchema,
  addVariantSchema,
} from "./products.validation";

const router = Router();
const controller = new ProductsController();

// Categories
router.post(
  "/categories",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  validate(createCategorySchema),
  controller.createCategory
);

router.get("/categories/:storeId", authenticate, controller.getCategories);

router.patch(
  "/categories/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  validate(updateCategorySchema),
  controller.updateCategory
);

router.delete(
  "/categories/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  controller.deleteCategory
);

// Products
router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(createProductSchema),
  controller.create
);

router.get("/", authenticate, validate(productQuerySchema), controller.getAll);

router.get("/:id", authenticate, controller.getById);

router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(updateProductSchema),
  controller.update
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  controller.delete
);

// Variants
router.post(
  "/:id/variants",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(addVariantSchema),
  controller.addVariant
);

router.delete(
  "/:id/variants/:variantId",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  controller.removeVariant
);

export default router;
