import { useCallback } from 'react';
import { useVoiceStore } from '../store/voiceStore';

export const useVoice = () => {
  const voice = useVoiceStore();

  const startVoiceOrder = useCallback(async (storeId: string, customerId?: string) => {
    await voice.startSession(storeId, customerId);
  }, [voice]);

  const endVoiceOrder = useCallback(async (status: 'COMPLETED' | 'FAILED' | 'ABANDONED', finalOrderId?: string) => {
    await voice.endSession(status, finalOrderId);
  }, [voice]);

  const sendMessage = useCallback(async (content: string) => {
    await voice.addMessage('USER', content);
  }, [voice]);

  const sendSystemMessage = useCallback(async (content: string) => {
    await voice.addMessage('SYSTEM', content);
  }, [voice]);

  return {
    session: voice.session,
    messages: voice.messages,
    isListening: voice.isListening,
    isSpeaking: voice.isSpeaking,
    isProcessing: voice.isProcessing,
    transcript: voice.transcript,
    startVoiceOrder,
    endVoiceOrder,
    sendMessage,
    sendSystemMessage,
    setListening: voice.setListening,
    setSpeaking: voice.setSpeaking,
    setProcessing: voice.setProcessing,
    setTranscript: voice.setTranscript,
  };
};
