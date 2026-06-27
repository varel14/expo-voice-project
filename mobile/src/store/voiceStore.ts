import { create } from 'zustand';
import { VoiceSession, ConversationMessage, ConversationEvent } from '../types';
import { voiceApi } from '../api/voice';

interface VoiceState {
  session: VoiceSession | null;
  messages: ConversationMessage[];
  events: ConversationEvent[];
  isListening: boolean;
  isSpeaking: boolean;
  isProcessing: boolean;
  transcript: string;

  startSession: (storeId: string, customerId?: string) => Promise<void>;
  endSession: (status: 'COMPLETED' | 'FAILED' | 'ABANDONED', finalOrderId?: string) => Promise<void>;
  addMessage: (sender: 'USER' | 'AI' | 'SYSTEM', content: string) => Promise<void>;
  addEvent: (eventType: string, payload?: Record<string, unknown>) => Promise<void>;
  setListening: (listening: boolean) => void;
  setSpeaking: (speaking: boolean) => void;
  setProcessing: (processing: boolean) => void;
  setTranscript: (transcript: string) => void;
  clearSession: () => void;
}

export const useVoiceStore = create<VoiceState>((set, get) => ({
  session: null,
  messages: [],
  events: [],
  isListening: false,
  isSpeaking: false,
  isProcessing: false,
  transcript: '',

  startSession: async (storeId, customerId) => {
    const response = await voiceApi.startSession(storeId, customerId);
    if (response.success && response.data) {
      set({ session: response.data, messages: [], events: [] });
    }
  },

  endSession: async (status, finalOrderId) => {
    const { session } = get();
    if (session) {
      await voiceApi.endSession(session.id, status, finalOrderId);
      set({ session: null, messages: [], events: [], isListening: false });
    }
  },

  addMessage: async (sender, content) => {
    const { session } = get();
    if (session) {
      const response = await voiceApi.addMessage(session.id, sender, content);
      if (response.success && response.data) {
        set((state) => ({ messages: [...state.messages, response.data!] }));
      }
    }
  },

  addEvent: async (eventType, payload) => {
    const { session } = get();
    if (session) {
      const response = await voiceApi.addEvent(session.id, eventType, payload);
      if (response.success && response.data) {
        set((state) => ({ events: [...state.events, response.data!] }));
      }
    }
  },

  setListening: (listening) => set({ isListening: listening }),
  setSpeaking: (speaking) => set({ isSpeaking: speaking }),
  setProcessing: (processing) => set({ isProcessing: processing }),
  setTranscript: (transcript) => set({ transcript }),
  clearSession: () => set({ session: null, messages: [], events: [], transcript: '' }),
}));
