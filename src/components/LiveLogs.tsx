// HYDN_TAGS: ["component","livelogs","hydn"]
import React, { useEffect, useRef } from 'react';
import { Badge } from './ui/badge';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'error' | 'warning' | 'success';
  agentId: string;
  message: string;
}

interface LiveLogsProps {
  logs: LogEntry[];
}

const LiveLogs: React.FC<LiveLogsProps> = ({ logs }) => {
  const logsEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'bg-red-500';
      case 'warning': return 'bg-yellow-500';
      case 'success': return 'bg-green-500';
      default: return 'bg-blue-500';
    }
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-white font-semibold mb-4">Live Logs</h3>
      
      <div className="h-64 overflow-y-auto space-y-2 bg-gray-900 rounded-lg p-4">
        {logs.map((log) => (
          <div key={log.id} className="flex items-start space-x-3 text-sm">
            <Badge className={`${getLevelColor(log.level)} text-white text-xs px-2 py-1`}>
              {log.level}
            </Badge>
            <div className="flex-1 min-w-0">
              <div className="flex items-center space-x-2 mb-1">
                <span className="text-gray-400 text-xs">{log.timestamp}</span>
                <span className="text-blue-400 text-xs">{log.agentId}</span>
              </div>
              <p className="text-gray-300 break-words">{log.message}</p>
            </div>
          </div>
        ))}
        <div ref={logsEndRef} />
      </div>
      
      {logs.length === 0 && (
        <div className="text-center py-8">
          <p className="text-gray-400">No logs available</p>
        </div>
      )}
    </div>
  );
};

export { LiveLogs };
export default LiveLogs;