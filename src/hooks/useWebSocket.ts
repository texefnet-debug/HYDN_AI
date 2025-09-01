// HYDN_TAGS: ["usewebsocket","hydn"]
import { useState, useEffect, useCallback } from 'react';
import { getSupabase } from '@/lib/supabase';

interface WebSocketMessage {
  id: string;
  type: string;
  data: unknown;
  timestamp: string;
}

interface UseWebSocketReturn {
  isConnected: boolean;
  messages: WebSocketMessage[];
  sendMessage: (type: string, data: unknown) => Promise<void>;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  clearMessages: () => void;
}

export const useWebSocket = (): UseWebSocketReturn => {
  const [isConnected, setIsConnected] = useState(false);
  const [messages, setMessages] = useState<WebSocketMessage[]>([]);
  const [connectionId, setConnectionId] = useState<string | null>(null);

  const connect = useCallback(async () => {
    try {
      const supabase = await getSupabase();
      const { data, error } = await supabase.functions.invoke('websocket-manager', {
        body: { action: 'connect' }
      });

      if (error) throw error;

      if (data?.success) {
        setConnectionId(data.connectionId);
        setIsConnected(true);
        
        // Add connection message
        const message: WebSocketMessage = {
          id: crypto.randomUUID(),
          type: 'system',
          data: { message: 'Connected to WebSocket' },
          timestamp: new Date().toISOString()
        };
        setMessages(prev => [...prev, message]);
      }
    } catch (error) {
      console.error('WebSocket connection failed:', error);
      setIsConnected(false);
    }
  }, []);

  const disconnect = useCallback(async () => {
    if (!connectionId) return;

    try {
      const supabase = await getSupabase();
      await supabase.functions.invoke('websocket-manager', {
        body: { action: 'disconnect', data: { connectionId } }
      });

      setIsConnected(false);
      setConnectionId(null);
      
      // Add disconnection message
      const message: WebSocketMessage = {
        id: crypto.randomUUID(),
        type: 'system',
        data: { message: 'Disconnected from WebSocket' },
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, message]);
    } catch (error) {
      console.error('WebSocket disconnection failed:', error);
    }
  }, [connectionId]);

  type BroadcastPayload = { type: string; data: unknown; connectionId: string }
  type InvokeResult<T> = { data?: T; error?: { message?: string } }
  const sendMessage = useCallback(async (type: string, data: unknown) => {
    if (!isConnected || !connectionId) {
      throw new Error('WebSocket not connected');
    }

    try {
    type SupabaseFunctions = { invoke: (fn: string, args: { body: unknown }) => Promise<InvokeResult<unknown>> }
    const supabase = (await getSupabase()) as { functions: SupabaseFunctions }
      const response = await supabase.functions.invoke('websocket-manager', {
        body: { 
          action: 'broadcast', 
      data: { type, data, connectionId } as BroadcastPayload 
        }
      });

      if (response.error) throw new Error(response.error.message || 'Broadcast failed');

      // Add sent message to local state
      const message: WebSocketMessage = {
        id: crypto.randomUUID(),
        type,
        data,
        timestamp: new Date().toISOString()
      };
      setMessages(prev => [...prev, message]);
    } catch (err) {
      console.error('Failed to send message:', err);
      throw err instanceof Error ? err : new Error(String(err));
    }
  }, [isConnected, connectionId]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  // Auto-connect on mount
  useEffect(() => {
    connect();
    return () => {
      if (connectionId) {
        disconnect();
      }
    };
  }, [connect, disconnect, connectionId]);

  return {
    isConnected,
    messages,
    sendMessage,
    connect,
    disconnect,
    clearMessages
  };
};
