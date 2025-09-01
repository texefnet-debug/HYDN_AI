// HYDN_TAGS: ["component","superadvancedagentdisplay","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import BrowserController from './BrowserController';
import FullHDAgentScreen from './FullHDAgentScreen';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import MessageSquare from 'lucide-react/dist/esm/icons/message-square.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import X from 'lucide-react/dist/esm/icons/x.js';
import Grid from 'lucide-react/dist/esm/icons/grid.js';
import Users from 'lucide-react/dist/esm/icons/users.js';
import Bot from 'lucide-react/dist/esm/icons/bot.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Maximize from 'lucide-react/dist/esm/icons/maximize.js';

interface Agent {
  id: string;
  name: string;
  isActive: boolean;
  logs: string[];
  avatar: string;
}

interface SuperAdvancedAgentDisplayProps {
  agents?: Agent[];
  onClose?: () => void;
  onCommand?: (command: string, agentId?: string) => void;
}

const SuperAdvancedAgentDisplay: React.FC<SuperAdvancedAgentDisplayProps> = ({
  agents = [],
  onClose = () => {},
  onCommand = () => {}
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'single' | 'chat' | 'fullhd'>('fullhd');
  const [selectedAgent, setSelectedAgent] = useState<string | null>(null);
  const [command, setCommand] = useState('');
  const [chatMode, setChatMode] = useState<'individual' | 'broadcast'>('individual');
  const [maximizedAgent, setMaximizedAgent] = useState<string | null>(null);

  const handleCommand = () => {
    if (command.trim()) {
      if (chatMode === 'broadcast') {
        onCommand(command);
      } else if (selectedAgent) {
        onCommand(command, selectedAgent);
      }
      setCommand('');
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Bot className="w-5 h-5" />
            Super AI Display System
          </CardTitle>
          <div className="flex items-center gap-2">
            <Button
              variant={viewMode === 'grid' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('grid')}
            >
              <Grid className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'single' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('single')}
            >
              <Monitor className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'chat' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('chat')}
            >
              <MessageSquare className="w-4 h-4" />
            </Button>
            <Button
              variant={viewMode === 'fullhd' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setViewMode('fullhd')}
            >
              <Maximize className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={onClose}>
              <X className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-0 h-full">
        <Tabs value={viewMode} className="h-full">
          <TabsContent value="grid" className="p-4">
            <div className={`grid gap-4 h-full ${
              agents.length === 1 ? 'grid-cols-1' :
              agents.length === 2 ? 'grid-cols-2' :
              agents.length <= 4 ? 'grid-cols-2' :
              agents.length <= 6 ? 'grid-cols-3' :
              agents.length <= 9 ? 'grid-cols-3' : 'grid-cols-4'
            }`}>
              {agents.slice(0, agents.length).map((agent) => (
                <Card key={agent.id} className={`${agent.isActive ? 'ring-2 ring-blue-500' : ''}`}>
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                        {agent.name[0]}
                      </div>
                      <span className="font-medium">{agent.name}</span>
                      <Badge variant={agent.isActive ? 'default' : 'secondary'}>
                        {agent.isActive ? 'Active' : 'Standby'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="border rounded p-2 bg-gray-50 h-32">
                      <BrowserController agentId={agent.id} onLog={() => {}} />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="single" className="p-4">
            <div className="flex gap-4 h-full">
              <div className="w-64 space-y-2">
                {agents.map((agent) => (
                  <Button
                    key={agent.id}
                    variant={selectedAgent === agent.id ? 'default' : 'outline'}
                    className="w-full justify-start"
                    onClick={() => setSelectedAgent(agent.id)}
                  >
                    <div className="w-6 h-6 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-xs mr-2">
                      {agent.name[0]}
                    </div>
                    {agent.name}
                  </Button>
                ))}
              </div>
              <div className="flex-1">
                {selectedAgent && (
                  <Card className="h-full">
                    <CardContent className="p-4">
                      <BrowserController agentId={selectedAgent} onLog={() => {}} />
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="chat" className="p-4">
            <div className="flex flex-col h-full">
              <div className="flex items-center gap-2 mb-4">
                <Button
                  variant={chatMode === 'individual' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChatMode('individual')}
                >
                  Individual
                </Button>
                <Button
                  variant={chatMode === 'broadcast' ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setChatMode('broadcast')}
                >
                  <Users className="w-4 h-4 mr-1" />
                  Broadcast
                </Button>
              </div>
              <div className="flex-1 border rounded-lg p-4 bg-gray-50 overflow-y-auto mb-4">
                <div className="text-sm text-gray-500 mb-4">
                  Showing {agents.length} AI Agent{agents.length !== 1 ? 's' : ''} - 
                  {chatMode === 'broadcast' ? ' Broadcasting to all' : ' Individual chat mode'}
                </div>
                {agents.map((agent) => (
                  <div key={agent.id} className={`mb-4 p-3 rounded-lg ${
                    chatMode === 'individual' && selectedAgent === agent.id ? 'bg-blue-50 border border-blue-200' : 'bg-white'
                  }`}>
                    <div className="flex items-center gap-2 mb-2">
                      <div className="w-8 h-8 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white text-sm font-bold">
                        {agent.name[0]}
                      </div>
                      <span className="font-medium">{agent.name}</span>
                      <Badge variant={agent.isActive ? 'default' : 'secondary'} className="text-xs">
                        {agent.isActive ? 'Active' : 'Standby'}
                      </Badge>
                      {chatMode === 'individual' && (
                        <Button
                          size="sm"
                          variant={selectedAgent === agent.id ? 'default' : 'outline'}
                          onClick={() => setSelectedAgent(agent.id)}
                          className="ml-auto text-xs"
                        >
                          {selectedAgent === agent.id ? 'Selected' : 'Select'}
                        </Button>
                      )}
                    </div>
                    <div className="ml-10 space-y-1">
                      {agent.logs.length > 0 ? agent.logs.map((log, idx) => (
                        <div key={idx} className="text-sm text-gray-600 p-2 bg-gray-100 rounded">{log}</div>
                      )) : (
                        <div className="text-sm text-gray-400 italic">No activity yet...</div>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              <div className="flex gap-2">
                <Input
                  placeholder={chatMode === 'broadcast' ? 'Broadcast to all agents...' : 'Message selected agent...'}
                  value={command}
                  onChange={(e) => setCommand(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleCommand()}
                  className="flex-1"
                />
                <Button onClick={handleCommand}>
                  <Zap className="w-4 h-4 mr-1" />
                  Send
                </Button>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="fullhd" className="p-4">
            <div className={`grid gap-4 h-full ${
              agents.length === 1 ? 'grid-cols-1' :
              agents.length === 2 ? 'grid-cols-2' :
              agents.length <= 4 ? 'grid-cols-2' :
              agents.length <= 6 ? 'grid-cols-3' :
              agents.length <= 9 ? 'grid-cols-3' : 'grid-cols-4'
            }`}>
              {agents.slice(0, agents.length).map((agent) => (
                <FullHDAgentScreen
                  key={agent.id}
                  agent={agent}
                  isMaximized={maximizedAgent === agent.id}
                  onToggleMaximize={() => setMaximizedAgent(
                    maximizedAgent === agent.id ? null : agent.id
                  )}
                />
              ))}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};

export default SuperAdvancedAgentDisplay;