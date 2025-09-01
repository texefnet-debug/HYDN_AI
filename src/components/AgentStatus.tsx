// HYDN_TAGS: ["component","agentstatus","hydn"]
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import Users from 'lucide-react/dist/esm/icons/users.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up.js';
import { getSupabase } from '@/lib/supabase';

interface AgentStats {
  totalAgents: number;
  activeAgents: number;
  inactiveAgents: number;
  trainingAgents: number;
  totalTasks: number;
  successRate: number;
}

export const AgentStatus: React.FC = () => {
  const [stats, setStats] = useState<AgentStats>({
    totalAgents: 0,
    activeAgents: 0,
    inactiveAgents: 0,
    trainingAgents: 0,
    totalTasks: 0,
    successRate: 0
  });

  useEffect(() => {
    loadStats();
    const interval = setInterval(loadStats, 10000); // Update every 10 seconds
    return () => clearInterval(interval);
  }, []);

  const loadStats = async () => {
    const supabaseClient = await getSupabase();
    const { data: agents } = await supabaseClient
      .from('agents')
      .select('status');

    const { data: sessions } = await supabaseClient
      .from('agent_sessions')
      .select('status');

    if (Array.isArray(agents)) {
      const list = agents as { status?: string }[];
      const totalAgents = list.length;
      const activeAgents = list.filter((a) => a.status === 'active').length;
      const inactiveAgents = list.filter((a) => a.status === 'inactive').length;
      const trainingAgents = list.filter((a) => a.status === 'training').length;

      const sessList = Array.isArray(sessions) ? (sessions as { status?: string }[]) : [];
      const totalTasks = sessList.length || 0;
      const successfulTasks = sessList.filter((s) => s.status === 'completed').length || 0;
      const successRate = totalTasks > 0 ? (successfulTasks / totalTasks) * 100 : 0;

      setStats({
        totalAgents,
        activeAgents,
        inactiveAgents,
        trainingAgents,
        totalTasks,
        successRate
      });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Agents</CardTitle>
          <Users className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalAgents}</div>
          <div className="flex gap-2 mt-2">
            <Badge variant="secondary" className="text-xs">
              {stats.activeAgents} Active
            </Badge>
            <Badge variant="outline" className="text-xs">
              {stats.inactiveAgents} Inactive
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Agents</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold text-green-600">{stats.activeAgents}</div>
          <Progress value={(stats.activeAgents / Math.max(stats.totalAgents, 1)) * 100} className="mt-2" />
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Total Tasks</CardTitle>
          <Zap className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.totalTasks}</div>
          <p className="text-xs text-muted-foreground mt-1">
            Across all agents
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Success Rate</CardTitle>
          <TrendingUp className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stats.successRate.toFixed(1)}%</div>
          <Progress value={stats.successRate} className="mt-2" />
        </CardContent>
      </Card>
    </div>
  );
};
