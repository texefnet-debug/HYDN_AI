// HYDN_TAGS: ["component","errorlogger","hydn"]
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import AlertTriangle from 'lucide-react/dist/esm/icons/alert-triangle.js';
import Bug from 'lucide-react/dist/esm/icons/bug.js';
import Info from 'lucide-react/dist/esm/icons/info.js';

interface LogEntry {
  id: string;
  type: 'error' | 'warning' | 'info';
  message: string;
  timestamp: Date;
  tab: string;
  stack?: string;
}

export const ErrorLogger: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isCapturing, setIsCapturing] = useState(true);

  useEffect(() => {
    if (!isCapturing) return;

    const originalError = console.error;
    const originalWarn = console.warn;
    const originalLog = console.log;

  const captureLog = (type: 'error' | 'warning' | 'info', args: unknown[]) => {
      const message = args.map(arg => 
        typeof arg === 'object' ? JSON.stringify(arg) : String(arg)
      ).join(' ');

      const logEntry: LogEntry = {
        id: Date.now().toString(),
        type,
        message,
        timestamp: new Date(),
        tab: document.title || 'Unknown',
        stack: type === 'error' ? new Error().stack : undefined
      };

      setLogs(prev => [logEntry, ...prev.slice(0, 49)]);
      
  // Send to ML for processing
  sendToML(logEntry);
    };

    console.error = (...args) => {
      originalError(...args);
      captureLog('error', args);
    };

    console.warn = (...args) => {
      originalWarn(...args);
      captureLog('warning', args);
    };

    console.log = (...args) => {
      originalLog(...args);
      captureLog('info', args);
    };

    return () => {
      console.error = originalError;
      console.warn = originalWarn;
      console.log = originalLog;
    };
  }, [isCapturing]);

  const sendToML = async (logEntry: LogEntry) => {
    try {
      const { getSupabase } = await import('@/lib/supabase');
      const supabaseClient = await getSupabase();
      await supabaseClient.functions.invoke('ai-learning-engine', {
        body: {
          type: 'error_log',
          data: logEntry,
          priority: logEntry.type === 'error' ? 'high' : 'medium'
        }
      });
    } catch (error) {
      console.warn('Failed to send log to ML:', error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'error': return <AlertTriangle className="h-4 w-4 text-red-500" />;
      case 'warning': return <Bug className="h-4 w-4 text-yellow-500" />;
      default: return <Info className="h-4 w-4 text-blue-500" />;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2">
          Error Logger
          <Badge variant={isCapturing ? "default" : "secondary"}>
            {isCapturing ? "Active" : "Paused"}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-2 max-h-96 overflow-y-auto">
        {logs.map((log) => (
          <div key={log.id} className="flex items-start gap-2 p-2 bg-gray-50 rounded text-sm">
            {getIcon(log.type)}
            <div className="flex-1">
              <div className="font-medium">{log.message}</div>
              <div className="text-xs text-gray-500">
                {log.timestamp.toLocaleTimeString()} • {log.tab}
              </div>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
};