import { db } from "../../config/database";
import {
  voiceSessions,
  conversationMessages,
  conversationEvents,
  NewVoiceSession,
  NewConversationMessage,
  NewConversationEvent,
} from "../../db/schema/voice";
import { eq, desc } from "drizzle-orm";
import { AppError } from "../../middleware/errorHandler";

interface StartSessionInput {
  storeId: string;
  customerId?: string;
}

interface EndSessionInput {
  status: "COMPLETED" | "FAILED" | "ABANDONED";
  finalOrderId?: string;
}

interface AddMessageInput {
  sender: "USER" | "AI" | "SYSTEM";
  content: string;
}

interface AddEventInput {
  eventType: string;
  payload?: Record<string, any>;
}

export class VoiceService {
  async startSession(input: StartSessionInput) {
    const newSession: NewVoiceSession = {
      storeId: input.storeId,
      customerId: input.customerId || null,
      status: "ACTIVE",
    };

    const [session] = await db.insert(voiceSessions).values(newSession).returning();

    await this.addEvent(session.id, {
      eventType: "SESSION_STARTED",
      payload: { customerId: input.customerId },
    });

    return session;
  }

  async getSession(id: string) {
    const [session] = await db
      .select()
      .from(voiceSessions)
      .where(eq(voiceSessions.id, id))
      .limit(1);

    if (!session) throw new AppError("SESSION_NOT_FOUND", "Voice session not found", 404);

    const messages = await db
      .select()
      .from(conversationMessages)
      .where(eq(conversationMessages.voiceSessionId, id))
      .orderBy(conversationMessages.timestamp);

    const events = await db
      .select()
      .from(conversationEvents)
      .where(eq(conversationEvents.voiceSessionId, id))
      .orderBy(conversationEvents.createdAt);

    return { ...session, messages, events };
  }

  async endSession(id: string, input: EndSessionInput) {
    const session = await this.getSession(id);

    const durationSeconds = session.startedAt
      ? Math.floor((Date.now() - new Date(session.startedAt).getTime()) / 1000)
      : null;

    const [updated] = await db
      .update(voiceSessions)
      .set({
        endedAt: new Date(),
        durationSeconds,
        status: input.status,
        finalOrderId: input.finalOrderId || null,
      })
      .where(eq(voiceSessions.id, id))
      .returning();

    await this.addEvent(id, {
      eventType: "SESSION_ENDED",
      payload: { status: input.status, durationSeconds },
    });

    return updated;
  }

  async addMessage(sessionId: string, input: AddMessageInput) {
    const newMessage: NewConversationMessage = {
      voiceSessionId: sessionId,
      sender: input.sender,
      content: input.content,
    };

    const [message] = await db
      .insert(conversationMessages)
      .values(newMessage)
      .returning();

    return message;
  }

  async addEvent(sessionId: string, input: AddEventInput) {
    const newEvent: NewConversationEvent = {
      voiceSessionId: sessionId,
      eventType: input.eventType as any,
      payload: input.payload || null,
    };

    const [event] = await db
      .insert(conversationEvents)
      .values(newEvent)
      .returning();

    return event;
  }

  async getActiveSessions(storeId?: string) {
    let query = db
      .select()
      .from(voiceSessions)
      .where(eq(voiceSessions.status, "ACTIVE"));

    if (storeId) {
      query = query.where(eq(voiceSessions.storeId, storeId));
    }

    return query;
  }

  async updateSessionCustomer(sessionId: string, customerId: string) {
    const [updated] = await db
      .update(voiceSessions)
      .set({ customerId })
      .where(eq(voiceSessions.id, sessionId))
      .returning();

    return updated;
  }
}
