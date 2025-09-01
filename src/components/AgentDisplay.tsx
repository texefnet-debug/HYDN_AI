// HYDN_TAGS: ["component","agentdisplay","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import BrowserController from './BrowserController';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import MessageSquare from 'lucide-react/dist/esm/icons/message-square.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import X from 'lucide-react/dist/esm/icons/x.js';

interface AgentDisplayProps {
  agentId: string;
  agentName: string;
  isActive: boolean;
  onClose: () => void;
  onCommand: (command: string, agentId: string) => void;
}

const AgentDisplay: React.FC<AgentDisplayProps> = ({
  agentId,
  agentName,
  isActive,
  onClose,
  onCommand
}) => {
  const [command, setCommand] = useState('');
  const [logs, setLogs] = useState<string[]>([]);

  const handleCommand = () => {
    if (command.trim()) {
      onCommand(command, agentId);
      setLogs(prev => [...prev, `> ${command}`]);
      setCommand('');
    }
  };

  const addLog = (message: string) => {
    setLogs(prev => [...prev, message]);
  };

  return (
    <Card className={`h-full ${isActive ? 'ring-2 ring-gradient-to-r from-cyan-400 via-purple-500 to-pink-500' : ''}`}>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Monitor className="w-5 h-5" />
            <CardTitle className="text-lg">{agentName}</CardTitle>
            <Badge variant={isActive ? 'default' : 'secondary'}>
              {isActive ? 'Active' : 'Standby'}
            </Badge>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onClose}
            className="h-8 w-8 p-0"
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Browser Display */}
        <div className="border rounded-lg p-4 bg-gray-50 min-h-[300px]">
          <BrowserController 
            agentId={agentId}
            onLog={addLog}
          />
        </div>

        {/* Command Logs */}
        <div className="border rounded-lg p-3 bg-black font-mono text-sm max-h-32 overflow-y-auto">
          {logs.length === 0 ? (
            <div className="text-gray-500">Ready for commands...</div>
          ) : (
            logs.map((log, idx) => (
              <div key={idx} className="mb-1 text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500">{log}</div>
            ))
          )}
        </div>

        {/* Command Input */}
        <div className="flex gap-2">
          <Input
            placeholder="Enter command for this agent..."
            value={command}
            onChange={(e) => setCommand(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleCommand()}
            className="flex-1"
          />
          <Button onClick={handleCommand} size="sm">
            <Zap className="w-4 h-4 mr-1" />
            Send
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};

export default AgentDisplay;