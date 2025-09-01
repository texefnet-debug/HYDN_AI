// HYDN_TAGS: ["component","mlsystemoptimizer","hydn"]
import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Code from 'lucide-react/dist/esm/icons/code.js';
import Globe from 'lucide-react/dist/esm/icons/globe.js';

interface OptimizationTask {
  id: string;
  type: 'endpoint' | 'coding' | 'building';
  description: string;
  priority: number;
  status: 'pending' | 'processing' | 'completed';
  progress: number;
}

export const MLSystemOptimizer: React.FC = () => {
  const [tasks, setTasks] = useState<OptimizationTask[]>([]);
  const [systemProgress, setSystemProgress] = useState(0);
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [targetProgress] = useState(95);

  useEffect(() => {
    initializeTasks();
    const interval = setInterval(processTasks, 1000);
    return () => clearInterval(interval);
  }, [processTasks]);

  const initializeTasks = () => {
    const initialTasks: OptimizationTask[] = [
      { id: '1', type: 'endpoint', description: 'Optimize API endpoints', priority: 1, status: 'pending', progress: 0 },
      { id: '2', type: 'endpoint', description: 'Enhance endpoint security', priority: 2, status: 'pending', progress: 0 },
      { id: '3', type: 'coding', description: 'Refactor core modules', priority: 3, status: 'pending', progress: 0 },
      { id: '4', type: 'coding', description: 'Optimize database queries', priority: 4, status: 'pending', progress: 0 },
      { id: '5', type: 'building', description: 'Bundle optimization', priority: 5, status: 'pending', progress: 0 },
      { id: '6', type: 'building', description: 'Performance tuning', priority: 6, status: 'pending', progress: 0 },
    ];
    setTasks(initialTasks);
  };

  const processTasks = useCallback(async () => {
    if (!isOptimizing) return;

    setTasks(prevTasks => {
      const updatedTasks = [...prevTasks];
      const currentTask = updatedTasks.find(t => t.status === 'processing') || 
                         updatedTasks.find(t => t.status === 'pending');

      if (currentTask) {
        if (currentTask.status === 'pending') {
          currentTask.status = 'processing';
          sendTaskToML(currentTask);
        }
        
        currentTask.progress = Math.min(100, currentTask.progress + Math.random() * 5);
        
        if (currentTask.progress >= 100) {
          currentTask.status = 'completed';
        }
      }

      const completedTasks = updatedTasks.filter(t => t.status === 'completed').length;
      const newProgress = (completedTasks / updatedTasks.length) * 100;
      setSystemProgress(newProgress);

      if (newProgress >= targetProgress) {
        setIsOptimizing(false);
      }

      return updatedTasks;
    });
  }, [isOptimizing, targetProgress]);

  const sendTaskToML = async (task: OptimizationTask) => {
    try {
      const { getSupabase } = await import('@/lib/supabase');
      const supabaseClient = await getSupabase();
      await supabaseClient.functions.invoke('ai-learning-engine', {
        body: {
          type: 'optimization_task',
          task: task,
          priority: task.type === 'endpoint' ? 'critical' : 'high'
        }
      });
    } catch (error) {
      console.error('Failed to send task to ML:', error);
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'endpoint': return <Globe className="h-4 w-4" />;
      case 'coding': return <Code className="h-4 w-4" />;
      case 'building': return <Zap className="h-4 w-4" />;
      default: return <Settings className="h-4 w-4" />;
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            ML System Optimizer
            <Button size="sm" variant="ghost" className="ml-2 h-6 w-6 p-0 text-yellow-400 hover:text-yellow-300">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
          <Badge variant={systemProgress >= targetProgress ? "default" : "secondary"}>
            {systemProgress.toFixed(1)}% Complete
          </Badge>
        </CardTitle>
        <Progress value={systemProgress} className="w-full" />
      </CardHeader>
      <CardContent className="space-y-3">
        <div className="flex gap-2">
          <Button 
            onClick={() => setIsOptimizing(!isOptimizing)}
            className="flex-1"
            variant={isOptimizing ? "destructive" : "default"}
          >
            {isOptimizing ? "Stop Optimization" : "Start Optimization"}
          </Button>
          <Button size="sm" variant="outline" className="px-3">
            <Settings className="w-4 h-4 mr-1" />
            +
          </Button>
        </div>
        
        <div className="space-y-2 max-h-64 overflow-y-auto">
          {tasks.map((task) => (
            <div key={task.id} className="flex items-center gap-3 p-2 bg-gray-50 rounded">
              {getIcon(task.type)}
              <div className="flex-1">
                <div className="text-sm font-medium">{task.description}</div>
                <Progress value={task.progress} className="h-1 mt-1" />
              </div>
              <Badge variant={
                task.status === 'completed' ? 'default' : 
                task.status === 'processing' ? 'secondary' : 'outline'
              }>
                {task.status}
              </Badge>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
};

export default MLSystemOptimizer;
