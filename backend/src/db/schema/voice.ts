import { pgTable, uuid, integer, text, timestamp, jsonb, pgEnum } from "drizzle-orm/pg-core";
import { stores } from "./stores";
import { customers } from "./customers";
import { orders } from "./orders";

export const voiceSessionStatusEnum = pgEnum("voice_session_status", [
  "ACTIVE",
  "COMPLETED",
  "FAILED",
  "ABANDONED",
]);

export const conversationSenderEnum = pgEnum("conversation_sender", ["USER", "AI", "SYSTEM"]);

export const conversationEventTypeEnum = pgEnum("conversation_event_type", [
  "PRODUCT_SEARCHED",
  "PRODUCT_FOUND",
  "ITEM_ADDED",
  "ITEM_REMOVED",
  "CART_UPDATED",
  "ORDER_CREATED",
  "ORDER_CONFIRMED",
  "SESSION_STARTED",
  "SESSION_ENDED",
  "ERROR",
]);

export const voiceSessions = pgTable("voice_sessions", {
  id: uuid("id").primaryKey().defaultRandom(),
  storeId: uuid("store_id")
    .notNull()
    .references(() => stores.id, { onDelete: "cascade" }),
  customerId: uuid("customer_id").references(() => customers.id, { onDelete: "set null" }),
  startedAt: timestamp("started_at", { withTimezone: true }).notNull().defaultNow(),
  endedAt: timestamp("ended_at", { withTimezone: true }),
  durationSeconds: integer("duration_seconds"),
  status: voiceSessionStatusEnum("status").notNull().default("ACTIVE"),
  finalOrderId: uuid("final_order_id").references(() => orders.id, { onDelete: "set null" }),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export const conversationMessages = pgTable("conversation_messages", {
  id: uuid("id").primaryKey().defaultRandom(),
  voiceSessionId: uuid("voice_session_id")
    .notNull()
    .references(() => voiceSessions.id, { onDelete: "cascade" }),
  sender: conversationSenderEnum("sender").notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp", { withTimezone: true }).notNull().defaultNow(),
});

export const conversationEvents = pgTable("conversation_events", {
  id: uuid("id").primaryKey().defaultRandom(),
  voiceSessionId: uuid("voice_session_id")
    .notNull()
    .references(() => voiceSessions.id, { onDelete: "cascade" }),
  eventType: conversationEventTypeEnum("event_type").notNull(),
  payload: jsonb("payload"),
  createdAt: timestamp("created_at", { withTimezone: true }).notNull().defaultNow(),
});

export type VoiceSession = typeof voiceSessions.$inferSelect;
export type NewVoiceSession = typeof voiceSessions.$inferInsert;
export type ConversationMessage = typeof conversationMessages.$inferSelect;
export type NewConversationMessage = typeof conversationMessages.$inferInsert;
export type ConversationEvent = typeof conversationEvents.$inferSelect;
export type NewConversationEvent = typeof conversationEvents.$inferInsert;
