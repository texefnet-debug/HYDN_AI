// HYDN_TAGS: ["component","agentmanager","hydn"]
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import Bot from 'lucide-react/dist/esm/icons/bot.js';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import { getSupabase } from '@/lib/supabase';
import { AgentCard } from './AgentCard';
import { HumanAgentCreator } from './HumanAgentCreator';

interface Agent {
  id: string;
  name: string;
  description: string;
  platform: 'windows' | 'mac' | 'both';
  status: 'active' | 'inactive' | 'training';
  capabilities: string[];
  performance_metrics?: Record<string, number> | null;
  created_at: string;
}

export const AgentManager: React.FC = () => {
  const [agents, setAgents] = useState<Agent[]>([]);
  const [isCreating, setIsCreating] = useState(false);
  const [newAgent, setNewAgent] = useState({
    name: '',
    description: '',
    platform: 'both' as 'windows' | 'mac' | 'both',
    capabilities: ''
  });

  useEffect(() => {
    loadAgents();
  }, []);

  const loadAgents = async () => {
    const supabaseClient = await getSupabase();
    const { data, error } = await supabaseClient
      .from('agents')
      .select('*')
      .order('created_at', { ascending: false });

    if (data && !error) {
      setAgents(data);
    }
  };

  const createAgent = async () => {
    const capabilities = newAgent.capabilities.split(',').map(c => c.trim()).filter(Boolean);
    
    const supabaseClient = await getSupabase();
    const { data, error } = await supabaseClient
      .from('agents')
      .insert([{
        name: newAgent.name,
        description: newAgent.description,
        platform: newAgent.platform,
        capabilities: capabilities,
        status: 'active'
      }])
      .select()
      .single();

    if (data && !error) {
      setAgents([data, ...agents]);
      setNewAgent({ name: '', description: '', platform: 'both', capabilities: '' });
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-2xl font-bold text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text">
          Agent Management
        </h2>
        <div className="flex gap-2">
          <HumanAgentCreator onAgentCreated={loadAgents} />
          <Dialog open={isCreating} onOpenChange={setIsCreating}>
            <DialogTrigger asChild>
              <Button className="flex items-center gap-2" variant="outline">
                <Plus className="h-4 w-4" />
                Add Basic Agent
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Agent</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Input
                  placeholder="Agent Name"
                  value={newAgent.name}
                  onChange={(e) => setNewAgent({...newAgent, name: e.target.value})}
                />
                <Textarea
                  placeholder="Agent Description"
                  value={newAgent.description}
                  onChange={(e) => setNewAgent({...newAgent, description: e.target.value})}
                />
                <Select value={newAgent.platform} onValueChange={(value: string) => setNewAgent({...newAgent, platform: value as 'windows' | 'mac' | 'both'})}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select Platform" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="windows">Windows Only</SelectItem>
                    <SelectItem value="mac">Mac Only</SelectItem>
                    <SelectItem value="both">Both Platforms</SelectItem>
                  </SelectContent>
                </Select>
                <Input
                  placeholder="Capabilities (comma-separated)"
                  value={newAgent.capabilities}
                  onChange={(e) => setNewAgent({...newAgent, capabilities: e.target.value})}
                />
                <Button onClick={createAgent} className="w-full">
                  Create Agent
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {agents.map((agent) => (
          <AgentCard key={agent.id} agent={agent} onUpdate={loadAgents} />
        ))}
      </div>
    </div>
  );
};