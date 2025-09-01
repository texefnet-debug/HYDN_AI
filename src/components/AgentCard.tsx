// HYDN_TAGS: ["component","agentcard","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import Bot from 'lucide-react/dist/esm/icons/bot.js';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Play from 'lucide-react/dist/esm/icons/play.js';
import Pause from 'lucide-react/dist/esm/icons/pause.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import Apple from 'lucide-react/dist/esm/icons/apple.js';
import { getSupabase } from '@/lib/supabase';

interface Agent {
  id: string;
  name: string;
  description: string;
  platform: 'windows' | 'mac' | 'both';
  status: 'active' | 'inactive' | 'training';
  capabilities: string[];
  performance_metrics?: Record<string, number> | null;
  performance_metrics?: Record<string, number> | null;
  created_at: string;
}

interface AgentCardProps {
  agent: Agent;
  onUpdate: () => void;
}

export const AgentCard: React.FC<AgentCardProps> = ({ agent, onUpdate }) => {
  const [isLoading, setIsLoading] = useState(false);

  const toggleStatus = async () => {
    setIsLoading(true);
    const newStatus = agent.status === 'active' ? 'inactive' : 'active';
    const supabaseClient = await getSupabase();
    const { error } = await supabaseClient
      .from('agents')
      .update({ status: newStatus })
      .eq('id', agent.id);

    if (!error) {
      onUpdate();
    }
    setIsLoading(false);
  };

  const deleteAgent = async () => {
    if (confirm('Are you sure you want to delete this agent?')) {
      setIsLoading(true);
      const supabaseClient = await getSupabase();
      const { error } = await supabaseClient
        .from('agents')
        .delete()
        .eq('id', agent.id);

      if (!error) {
        onUpdate();
      }
      setIsLoading(false);
    }
  };

  const getPlatformIcon = () => {
    if (agent.platform === 'mac') return <Apple className="h-4 w-4" />;
    if (agent.platform === 'windows') return <Monitor className="h-4 w-4" />;
    return <div className="flex gap-1"><Monitor className="h-3 w-3" /><Apple className="h-3 w-3" /></div>;
  };

  const getStatusColor = () => {
    switch (agent.status) {
      case 'active': return 'bg-green-500';
      case 'inactive': return 'bg-gray-500';
      case 'training': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <Card className="hover:shadow-lg transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            <CardTitle className="text-lg">{agent.name}</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            {getPlatformIcon()}
            <div className={`w-3 h-3 rounded-full ${getStatusColor()}`} />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-sm text-muted-foreground">{agent.description}</p>
        
        <div className="flex flex-wrap gap-1">
          {agent.capabilities?.slice(0, 3).map((capability, index) => (
            <Badge key={index} variant="secondary" className="text-xs">
              {capability}
            </Badge>
          ))}
          {agent.capabilities?.length > 3 && (
            <Badge variant="outline" className="text-xs">
              +{agent.capabilities.length - 3} more
            </Badge>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Activity className="h-4 w-4" />
          <span className="text-sm">Status: {agent.status}</span>
        </div>

        <div className="flex gap-2">
          <Button
            size="sm"
            variant={agent.status === 'active' ? 'destructive' : 'default'}
            onClick={toggleStatus}
            disabled={isLoading}
            className="flex-1"
          >
            {agent.status === 'active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            {agent.status === 'active' ? 'Pause' : 'Activate'}
          </Button>
          <Button size="sm" variant="outline" onClick={deleteAgent} disabled={isLoading}>
            <Trash2 className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};