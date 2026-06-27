import { Router } from "express";
import { CustomersController } from "./customers.controller";
import { authenticate, authorize } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  createCustomerSchema,
  updateCustomerSchema,
  customerQuerySchema,
  getByPhoneSchema,
  addAddressSchema,
  updateAddressSchema,
} from "./customers.validation";

const router = Router();
const controller = new CustomersController();

router.post(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(createCustomerSchema),
  controller.create
);

router.get(
  "/",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(customerQuerySchema),
  controller.getAll
);

router.get(
  "/by-phone",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(getByPhoneSchema),
  controller.getByPhone
);

router.get(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  controller.getById
);

router.patch(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(updateCustomerSchema),
  controller.update
);

router.delete(
  "/:id",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  controller.delete
);

// Addresses
router.post(
  "/:id/addresses",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(addAddressSchema),
  controller.addAddress
);

router.get(
  "/:id/addresses",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  controller.getAddresses
);

router.patch(
  "/:id/addresses/:addressId",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER", "STAFF"),
  validate(updateAddressSchema),
  controller.updateAddress
);

router.delete(
  "/:id/addresses/:addressId",
  authenticate,
  authorize("SUPER_ADMIN", "STORE_OWNER", "STORE_MANAGER"),
  controller.deleteAddress
);

export default router;
