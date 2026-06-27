import { Router } from "express";
import { VoiceController } from "./voice.controller";
import { authenticate } from "../../middleware/auth";
import { validate } from "../../middleware/validate";
import {
  startSessionSchema,
  endSessionSchema,
  addMessageSchema,
  addEventSchema,
  sessionParamsSchema,
  updateCustomerSchema,
} from "./voice.validation";

const router = Router();
const controller = new VoiceController();

router.post(
  "/sessions",
  authenticate,
  validate(startSessionSchema),
  controller.startSession
);

router.get(
  "/sessions/active",
  authenticate,
  controller.getActiveSessions
);

router.get(
  "/sessions/:id",
  authenticate,
  validate(sessionParamsSchema),
  controller.getSession
);

router.patch(
  "/sessions/:id/end",
  authenticate,
  validate(endSessionSchema),
  controller.endSession
);

router.post(
  "/sessions/:id/messages",
  authenticate,
  validate(addMessageSchema),
  controller.addMessage
);

router.post(
  "/sessions/:id/events",
  authenticate,
  validate(addEventSchema),
  controller.addEvent
);

router.patch(
  "/sessions/:id/customer",
  authenticate,
  validate(updateCustomerSchema),
  controller.updateSessionCustomer
);

export default router;
