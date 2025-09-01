// HYDN_TAGS: ["component","commandcenter","hydn"]
import React, { useState, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import AgentDisplay from './AgentDisplay';
import AgentCreationDialog from './AgentCreationDialog';
import { getSupabase } from '@/lib/supabase';
import Command from 'lucide-react/dist/esm/icons/command.js';
import Users from 'lucide-react/dist/esm/icons/users.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';

interface Agent {
  id: string;
  name: string;
  isActive: boolean;
  createdAt: Date;
  firstName?: string;
  lastName?: string;
  birthday?: string;
  description?: string;
  yamlConfig?: string;
  jsonConfig?: string;
}

const CommandCenter: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([
    { id: '1', name: 'Agent 1', isActive: true, createdAt: new Date() }
  ]);
  const [selectedAgents, setSelectedAgents] = useState<string[]>(['1']);
  const [globalCommand, setGlobalCommand] = useState('');
  const [activeTab, setActiveTab] = useState('1');

  const createHumanAgent = (agentData: Partial<Agent>) => {
    const newId = (agents.length + 1).toString();
    const newAgent: Agent = {
      id: newId,
      name: agentData.name || `Agent ${newId}`,
      isActive: false,
      createdAt: new Date(),
      firstName: agentData.firstName,
      lastName: agentData.lastName,
      birthday: agentData.birthday,
      description: agentData.description,
      yamlConfig: agentData.yamlConfig,
      jsonConfig: agentData.jsonConfig
    };
    setAgents(prev => [...prev, newAgent]);
    setActiveTab(newId);
  };

  const removeAgent = (agentId: string) => {
    setAgents(prev => prev.filter(a => a.id !== agentId));
    setSelectedAgents(prev => prev.filter(id => id !== agentId));
    if (activeTab === agentId && agents.length > 1) {
      setActiveTab(agents.find(a => a.id !== agentId)?.id || '1');
    }
  };

  const toggleAgentSelection = (agentId: string) => {
    setSelectedAgents(prev => 
      prev.includes(agentId) 
        ? prev.filter(id => id !== agentId)
        : [...prev, agentId]
    );
  };

  const sendGlobalCommand = () => {
    if (globalCommand.trim() && selectedAgents.length > 0) {
      selectedAgents.forEach(agentId => {
        handleAgentCommand(globalCommand, agentId);
      });
      setGlobalCommand('');
    }
  };

  const handleAgentCommand = useCallback(async (command: string, agentId: string) => {
    try {
      const supabaseClient = await getSupabase();
      const { data, error } = await supabaseClient.functions.invoke('ai-learning-engine', {
        body: { message: command, agentId, context: 'obedient' }
      });
      
      if (data && data.response) {
        console.log(`Agent ${agentId} response:`, data.response);
      }
    } catch (error) {
      console.error('Command failed:', error);
    }
  }, []);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Command className="w-6 h-6" />
            Global Command Center
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {agents.map(agent => (
              <Badge
                key={agent.id}
                variant={selectedAgents.includes(agent.id) ? 'default' : 'outline'}
                className="cursor-pointer"
                onClick={() => toggleAgentSelection(agent.id)}
              >
                {agent.name}
              </Badge>
            ))}
          </div>

          <div className="flex gap-2">
            <Input
              placeholder="Command all selected agents..."
              value={globalCommand}
              onChange={(e) => setGlobalCommand(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && sendGlobalCommand()}
              className="flex-1"
            />
            <Button onClick={sendGlobalCommand} disabled={selectedAgents.length === 0}>
              <Zap className="w-4 h-4 mr-2" />
              Send to {selectedAgents.length} Agent{selectedAgents.length !== 1 ? 's' : ''}
            </Button>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Users className="w-6 h-6" />
              Agent Displays
            </CardTitle>
            <AgentCreationDialog onCreateAgent={createHumanAgent} />
          </div>
        </CardHeader>
        <CardContent>
          <Tabs value={activeTab} onValueChange={setActiveTab}>
            <TabsList className="grid w-full grid-cols-auto">
              {agents.map(agent => (
                <TabsTrigger key={agent.id} value={agent.id}>
                  {agent.name}
                </TabsTrigger>
              ))}
            </TabsList>
            
            {agents.map(agent => (
              <TabsContent key={agent.id} value={agent.id} className="mt-4">
                <AgentDisplay
                  agentId={agent.id}
                  agentName={agent.name}
                  isActive={selectedAgents.includes(agent.id)}
                  onClose={() => removeAgent(agent.id)}
                  onCommand={handleAgentCommand}
                />
              </TabsContent>
            ))}
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default CommandCenter;