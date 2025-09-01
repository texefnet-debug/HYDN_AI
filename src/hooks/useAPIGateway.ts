// HYDN_TAGS: ["useapigateway","hydn"]
import { useState, useCallback } from 'react';
import { getSupabase } from '@/lib/supabase';

interface APIRequest {
  endpoint: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  payload?: unknown;
  headers?: Record<string, string>;
}

interface APIResponse {
  success: boolean;
  data?: unknown;
  error?: string;
  timestamp?: string;
}

interface UseAPIGatewayReturn {
  isLoading: boolean;
  lastResponse: APIResponse | null;
  callAPI: (request: APIRequest) => Promise<APIResponse>;
  clearResponse: () => void;
}

export const useAPIGateway = (): UseAPIGatewayReturn => {
  const [isLoading, setIsLoading] = useState(false);
  const [lastResponse, setLastResponse] = useState<APIResponse | null>(null);

  const callAPI = useCallback(async (request: APIRequest): Promise<APIResponse> => {
    setIsLoading(true);
    
    try {
      const supabase = await getSupabase();
      const { data, error } = await supabase.functions.invoke('api-gateway', {
        body: request
      });

      if (error) {
        const errorResponse: APIResponse = {
          success: false,
          error: error.message || 'API call failed'
        };
        setLastResponse(errorResponse);
        return errorResponse;
      }

      const response: APIResponse = {
        success: true,
        data,
        timestamp: new Date().toISOString()
      };
      
      setLastResponse(response);
      return response;
    } catch (error) {
      const errorResponse: APIResponse = {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error'
      };
      setLastResponse(errorResponse);
      return errorResponse;
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearResponse = useCallback(() => {
    setLastResponse(null);
  }, []);

  return {
    isLoading,
    lastResponse,
    callAPI,
    clearResponse
  };
};
