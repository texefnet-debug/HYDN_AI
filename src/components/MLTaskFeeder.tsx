// HYDN_TAGS: ["component","mltaskfeeder","hydn"]
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import Brain from 'lucide-react/dist/esm/icons/brain.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import TrendingUp from 'lucide-react/dist/esm/icons/trending-up.js';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';

interface TaskMetrics {
  tasksProcessed: number;
  successRate: number;
  averageProcessingTime: number;
  queueSize: number;
}

interface ProcessingTask {
  id: string;
  type: string;
  description: string;
  status: 'queued' | 'processing' | 'completed' | 'failed';
  progress: number;
}

export const MLTaskFeeder: React.FC = () => {
  const [isFeeding, setIsFeeding] = useState(false);
  const [metrics, setMetrics] = useState<TaskMetrics>({
    tasksProcessed: 0,
    successRate: 98.5,
    averageProcessingTime: 40,
    queueSize: 0
  });
  const [currentTasks, setCurrentTasks] = useState<ProcessingTask[]>([]);
  const [tasksPerSecond] = useState(25);

  const processTaskBatch = React.useCallback(async () => {
    // Generate new tasks
    const newTasks: ProcessingTask[] = Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, i) => ({
      id: `task-${Date.now()}-${i}`,
      type: ['optimization', 'analysis', 'learning', 'prediction'][Math.floor(Math.random() * 4)],
      description: getRandomTaskDescription(),
      status: 'queued',
      progress: 0
    }));

    setCurrentTasks(prev => {
      const updated = [...prev.slice(-10), ...newTasks];

      // Process existing tasks
      const processed = updated.map(task => {
        if (task.status === 'queued') {
          return { ...task, status: 'processing' };
        } else if (task.status === 'processing') {
          const newProgress = Math.min(100, task.progress + Math.random() * 30);
          if (newProgress >= 100) {
            const success = Math.random() > 0.02; // 98% success rate
            return { ...task, status: success ? 'completed' : 'failed', progress: 100 };
          }
          return { ...task, progress: newProgress };
        }
        return task;
      });

      // Update metrics based on processed list
      setMetrics(prev => ({
        ...prev,
        tasksProcessed: prev.tasksProcessed + Math.floor(Math.random() * 3) + 1,
        queueSize: processed.filter(t => t.status === 'queued').length,
        averageProcessingTime: 35 + Math.random() * 10
      }));

      return processed;
    });

    // Send batch to AI learning engine (best-effort)
    try {
      const supabaseModule = await import('@/lib/supabase');
      const supabaseClient = (await supabaseModule.getSupabase()) as unknown as { functions?: { invoke: (name: string, args: unknown) => Promise<unknown> } };
      if (supabaseClient.functions) {
        await supabaseClient.functions.invoke('ai-learning-engine', {
          body: {
            type: 'task_batch',
            tasks: newTasks,
            timestamp: new Date().toISOString()
          }
        });
      }
    } catch (error) {
      console.error('Failed to send tasks to AI engine:', error);
    }
  }, [setCurrentTasks, setMetrics]);

  useEffect(() => {
    if (isFeeding) {
      const interval = setInterval(() => processTaskBatch(), 1000 / tasksPerSecond);
      return () => clearInterval(interval);
    }
  }, [isFeeding, tasksPerSecond, processTaskBatch]);

  

  const getRandomTaskDescription = () => {
    const descriptions = [
      'Analyzing user behavior patterns',
      'Optimizing database queries',
      'Processing natural language input',
      'Training recommendation model',
      'Validating data integrity',
      'Generating performance insights',
      'Updating knowledge base',
      'Refining prediction algorithms'
    ];
    return descriptions[Math.floor(Math.random() * descriptions.length)];
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'default';
      case 'processing': return 'secondary';
      case 'failed': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Card className="h-full">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Brain className="h-5 w-5" />
            ML Task Feeder
            <Badge variant={isFeeding ? "default" : "secondary"}>
              {tasksPerSecond} tasks/sec
            </Badge>
            <Button size="sm" variant="ghost" className="ml-2 h-6 w-6 p-0 text-yellow-400 hover:text-yellow-300">
              <Settings className="w-4 h-4" />
            </Button>
          </div>
          <div className="flex gap-2">
            <Button
              onClick={() => setIsFeeding(!isFeeding)}
              variant={isFeeding ? "destructive" : "default"}
              size="sm"
            >
              {isFeeding ? "Stop Feeding" : "Start Feeding"}
            </Button>
            <Button size="sm" variant="outline" className="px-2">
              +
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-blue-500" />
              <span className="text-sm font-medium">Tasks Processed</span>
            </div>
            <div className="text-2xl font-bold">{metrics.tasksProcessed.toLocaleString()}</div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <TrendingUp className="h-4 w-4 text-green-500" />
              <span className="text-sm font-medium">Success Rate</span>
            </div>
            <div className="text-2xl font-bold">{metrics.successRate}%</div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Zap className="h-4 w-4 text-yellow-500" />
              <span className="text-sm font-medium">Avg Time</span>
            </div>
            <div className="text-2xl font-bold">{metrics.averageProcessingTime.toFixed(0)}ms</div>
          </div>
          
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <Brain className="h-4 w-4 text-purple-500" />
              <span className="text-sm font-medium">Queue Size</span>
            </div>
            <div className="text-2xl font-bold">{metrics.queueSize}</div>
          </div>
        </div>

        <div className="space-y-2">
          <h4 className="text-sm font-medium">Recent Tasks</h4>
          <div className="space-y-1 max-h-48 overflow-y-auto">
            {currentTasks.slice(-8).map((task) => (
              <div key={task.id} className="flex items-center gap-2 p-2 bg-gray-50 rounded text-sm">
                <div className="flex-1">
                  <div className="font-medium">{task.description}</div>
                  {task.status === 'processing' && (
                    <Progress value={task.progress} className="h-1 mt-1" />
                  )}
                </div>
                <Badge variant={getStatusColor(task.status)} className="text-xs">
                  {task.status}
                </Badge>
              </div>
            ))}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};