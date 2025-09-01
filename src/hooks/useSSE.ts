// HYDN_TAGS: ["usesse","hydn"]
import { useState, useEffect, useRef } from 'react';

export interface SSEMessage {
  event: string;
  data: unknown;
}

export interface Agent {
  agentId: string;
  status?: 'online' | 'offline' | 'busy';
  lastSeen?: string;
}

export const useSSE = (url: string) => {
  const [connected, setConnected] = useState(false);
  const [agents, setAgents] = useState<Agent[]>([]);
  const [logs, setLogs] = useState<string[]>([]);
  const [screenshots, setScreenshots] = useState<{[key: string]: string}>({});
  const eventSourceRef = useRef<EventSource | null>(null);

  useEffect(() => {
    const connect = () => {
      try {
        const eventSource = new EventSource(`${url}/events?role=ui`);
        eventSourceRef.current = eventSource;

        eventSource.onopen = () => {
          setConnected(true);
          console.log('SSE connected');
        };

        eventSource.addEventListener('presence', (event) => {
          const data = JSON.parse(event.data);
          const arr = data as unknown as Agent[];
          setAgents(arr.map((agent) => ({
            ...agent,
            status: 'online',
            lastSeen: new Date().toISOString()
          })));
        });

        eventSource.addEventListener('log', (event) => {
          const data = JSON.parse(event.data);
          setLogs(prev => [...prev.slice(-99), `[${new Date().toLocaleTimeString()}] ${data.message}`]);
        });

        eventSource.addEventListener('screenshot', (event) => {
          const data = JSON.parse(event.data);
          setScreenshots(prev => ({
            ...prev,
            [data.agentId]: data.url
          }));
        });

        eventSource.addEventListener('command_response', (event) => {
          const data = JSON.parse(event.data);
          setLogs(prev => [...prev.slice(-99), `[${new Date().toLocaleTimeString()}] Agent ${data.agentId}: ${data.message}`]);
        });

        eventSource.onerror = () => {
          setConnected(false);
          eventSource.close();
          setTimeout(connect, 3000);
        };

      } catch (error) {
        console.error('SSE connection error:', error);
        setTimeout(connect, 3000);
      }
    };

    connect();

    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, [url]);

  return {
    connected,
    agents,
    logs,
    screenshots
  };
};
