// HYDN_TAGS: ["component","universallogger","hydn"]
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import Server from 'lucide-react/dist/esm/icons/server.js';
import Database from 'lucide-react/dist/esm/icons/database.js';
import Wifi from 'lucide-react/dist/esm/icons/wifi.js';

interface SystemHealth {
  backend: 'healthy' | 'warning' | 'error';
  database: 'healthy' | 'warning' | 'error';
  api: 'healthy' | 'warning' | 'error';
  network: 'healthy' | 'warning' | 'error';
}

interface LogEvent {
  id: string;
  timestamp: Date;
  level: 'info' | 'warning' | 'error';
  source: string;
  message: string;
  data?: unknown;
}

export const UniversalLogger: React.FC = () => {
  const [logs, setLogs] = useState<LogEvent[]>([]);
  const [health, setHealth] = useState<SystemHealth>({
    backend: 'healthy',
    database: 'healthy',
    api: 'healthy',
    network: 'healthy'
  });
  const [isMonitoring, setIsMonitoring] = useState(true);

  const logEvent = useCallback((level: 'info' | 'warning' | 'error', source: string, message: string, data?: unknown) => {
    const event: LogEvent = {
      id: Date.now().toString(),
      timestamp: new Date(),
      level,
      source,
      message,
      data
    };
    
    setLogs(prev => [event, ...prev.slice(0, 99)]);
    
    // Send to ML if error or warning
    if (level !== 'info') {
      sendToML(event);
    }
  }, []);

  const performHealthCheck = useCallback(async () => {
    const newHealth: SystemHealth = { ...health };
    
    try {
      // Check Supabase connection
      const { getSupabase } = await import('@/lib/supabase');
      const supabaseClient = (await getSupabase()) as unknown as { from: (t: string) => { select: (s: string) => { limit: (n: number) => Promise<{ data?: unknown; error?: unknown }> } }; functions?: { invoke: (name: string, args: unknown) => Promise<{ error?: unknown }> } };
      const { data, error } = await supabaseClient.from('system_metrics').select('*').limit(1);
      newHealth.database = error ? 'error' : 'healthy';
      
      // Check API endpoints
      let apiHasError = false;
      if (supabaseClient.functions) {
        const apiCheckRes = await supabaseClient.functions.invoke('ai-learning-engine', { body: { type: 'health_check' } });
        if (typeof apiCheckRes === 'object' && apiCheckRes !== null && 'error' in apiCheckRes) {
          const err = (apiCheckRes as { error?: unknown }).error;
          apiHasError = Boolean(err);
        }
      }
      newHealth.api = apiHasError ? 'warning' : 'healthy';
      
      // Network check (simplified)
      newHealth.network = navigator.onLine ? 'healthy' : 'error';
      newHealth.backend = 'healthy';
      
    } catch (error) {
      newHealth.backend = 'error';
      logEvent('error', 'HealthCheck', 'Health check failed', error as unknown);
    }
    
    setHealth(newHealth);
  }, [health, logEvent]);

  useEffect(() => {
    if (isMonitoring) {
      const interval = setInterval(performHealthCheck, 5000);
      return () => clearInterval(interval);
    }
  }, [isMonitoring, performHealthCheck]);

  

  const sendToML = async (event: LogEvent) => {
    try {
      const { getSupabase } = await import('@/lib/supabase');
      const supabaseClient = await getSupabase();
      const clientWithFunctions = supabaseClient as unknown as { functions?: { invoke: (name: string, args: unknown) => Promise<unknown> } };
      if (clientWithFunctions.functions) {
        await clientWithFunctions.functions.invoke('ai-learning-engine', {
        body: {
          type: 'system_log',
          event,
          priority: event.level === 'error' ? 'critical' : 'high'
        }
        });
      }
    } catch (error) {
      console.error('Failed to send log to ML:', error);
    }
  };

  const getHealthColor = (status: string) => {
    switch (status) {
      case 'healthy': return 'bg-green-500';
      case 'warning': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getHealthIcon = (type: keyof SystemHealth) => {
    const iconClass = "h-4 w-4";
    switch (type) {
      case 'backend': return <Server className={iconClass} />;
      case 'database': return <Database className={iconClass} />;
      case 'api': return <Activity className={iconClass} />;
      case 'network': return <Wifi className={iconClass} />;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          Universal Logger
          <Button
            size="sm"
            variant={isMonitoring ? "destructive" : "default"}
            onClick={() => setIsMonitoring(!isMonitoring)}
          >
            {isMonitoring ? "Stop" : "Start"}
          </Button>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(health).map(([key, status]) => (
            <div key={key} className="flex items-center gap-2 p-2 bg-gray-50 rounded">
              {getHealthIcon(key as keyof SystemHealth)}
              <span className="text-sm capitalize">{key}</span>
              <div className={`w-2 h-2 rounded-full ${getHealthColor(status)}`} />
            </div>
          ))}
        </div>
        
        <div className="space-y-2 max-h-48 overflow-y-auto">
          {logs.slice(0, 10).map((log) => (
            <div key={log.id} className="p-2 bg-gray-50 rounded text-xs">
              <div className="flex items-center gap-2">
                <Badge variant={log.level === 'error' ? 'destructive' : log.level === 'warning' ? 'secondary' : 'outline'}>
                  {log.level}
                </Badge>
                <span className="font-medium">{log.source}</span>
                <span className="text-gray-500">{log.timestamp.toLocaleTimeString()}</span>
              </div>
              <div className="mt-1">{log.message}</div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};
