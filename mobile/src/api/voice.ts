import client from './client';
import { ApiResponse, VoiceSession, ConversationMessage, ConversationEvent } from '../types';

export const voiceApi = {
  startSession: async (storeId: string, customerId?: string): Promise<ApiResponse<VoiceSession>> => {
    const response = await client.post('/voice/sessions', { storeId, customerId });
    return response.data;
  },

  getSession: async (id: string): Promise<ApiResponse<VoiceSession & { messages: ConversationMessage[]; events: ConversationEvent[] }>> => {
    const response = await client.get(`/voice/sessions/${id}`);
    return response.data;
  },

  endSession: async (id: string, status: string, finalOrderId?: string): Promise<ApiResponse<VoiceSession>> => {
    const response = await client.patch(`/voice/sessions/${id}/end`, { status, finalOrderId });
    return response.data;
  },

  addMessage: async (sessionId: string, sender: 'USER' | 'AI' | 'SYSTEM', content: string): Promise<ApiResponse<ConversationMessage>> => {
    const response = await client.post(`/voice/sessions/${sessionId}/messages`, { sender, content });
    return response.data;
  },

  addEvent: async (sessionId: string, eventType: string, payload?: Record<string, unknown>): Promise<ApiResponse<ConversationEvent>> => {
    const response = await client.post(`/voice/sessions/${sessionId}/events`, { eventType, payload });
    return response.data;
  },
};
