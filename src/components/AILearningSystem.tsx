// HYDN_TAGS: ["component","ailearningsystem","hydn"]
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import { getSupabase } from '@/lib/supabase';

interface LearningSession {
  id: string;
  user_instruction: string;
  platform: string;
  success: boolean;
  created_at: string;
}

interface KnowledgeItem {
  id: string;
  platform: string;
  task_type: string;
  success_rate: number;
}

const AILearningSystem: React.FC = () => {
  const [instruction, setInstruction] = useState('');
  const [platform, setPlatform] = useState('');
  const [isLearning, setIsLearning] = useState(false);
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [knowledge, setKnowledge] = useState<KnowledgeItem[]>([]);

  useEffect(() => {
    loadLearningData();
  }, []);

  const loadLearningData = async () => {
    try {
      const supabaseClient = await getSupabase();
      const { data: sessionsData } = await supabaseClient
        .from('ai_learning_sessions')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(10);

      const { data: knowledgeData } = await supabaseClient
        .from('ai_knowledge_base')
        .select('*')
        .order('success_rate', { ascending: false });

      setSessions(sessionsData || []);
      setKnowledge(knowledgeData || []);
    } catch (error) {
      console.error('Error loading learning data:', error);
    }
  };

  const teachAI = async () => {
    if (!instruction.trim() || !platform.trim()) return;

    setIsLearning(true);
    try {
  const supabaseClient = await getSupabase();
  const { data, error } = await supabaseClient.functions.invoke('ai-learning-engine', {
        body: {
          action: 'learn_task',
          data: {
            instruction,
            platform: platform.toLowerCase(),
            steps: parseInstructionToSteps(instruction),
            success: true
          }
        }
      });

      if (error) throw error;

      setInstruction('');
      setPlatform('');
      loadLearningData();
    } catch (error) {
      console.error('Error teaching AI:', error);
    } finally {
      setIsLearning(false);
    }
  };

  const parseInstructionToSteps = (instruction: string) => {
    const steps = [];
    const words = instruction.toLowerCase().split(' ');
    
    if (words.includes('post') || words.includes('share')) {
      steps.push({ action: 'click', selector: '[aria-label*="post"]', wait: 2000 });
      steps.push({ action: 'type', selector: '[contenteditable="true"]', text: 'Generated content' });
    }
    
    if (words.includes('upload') || words.includes('video')) {
      steps.push({ action: 'click', selector: 'input[type="file"]', wait: 1000 });
    }
    
    if (words.includes('comment')) {
      steps.push({ action: 'click', selector: '[aria-label*="comment"]', wait: 1000 });
      steps.push({ action: 'type', selector: '[contenteditable="true"]', text: 'Auto comment' });
    }
    
    return steps;
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🧠 AI Learning System
            <Badge variant="outline">Always Learning</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <label className="text-sm font-medium">Platform</label>
            <Input
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
              placeholder="instagram, facebook, twitter, linkedin, tiktok, youtube..."
              className="mt-1"
            />
          </div>
          
          <div>
            <label className="text-sm font-medium">Teach the AI</label>
            <Textarea
              value={instruction}
              onChange={(e) => setInstruction(e.target.value)}
              placeholder="Tell me what you want me to learn... e.g., 'Post a story on Instagram with this image and caption' or 'Upload a video to TikTok with trending hashtags'"
              className="mt-1 min-h-[100px]"
            />
          </div>
          
          <Button 
            onClick={teachAI} 
            disabled={isLearning || !instruction.trim() || !platform.trim()}
            className="w-full"
          >
            {isLearning ? 'Teaching AI...' : 'Teach AI This Task'}
          </Button>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Recent Learning Sessions</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {sessions.map((session) => (
                <div key={session.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant={session.success ? "default" : "destructive"}>
                      {session.platform}
                    </Badge>
                    <span className="text-xs text-gray-500">
                      {new Date(session.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-sm">{session.user_instruction}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>AI Knowledge Base</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-80 overflow-y-auto">
              {knowledge.map((item) => (
                <div key={item.id} className="p-3 border rounded-lg">
                  <div className="flex items-center justify-between mb-2">
                    <Badge variant="outline">{item.platform}</Badge>
                    <div className="flex items-center gap-2">
                      <span className="text-xs">Success Rate:</span>
                      <Badge variant={item.success_rate > 0.8 ? "default" : "secondary"}>
                        {Math.round(item.success_rate * 100)}%
                      </Badge>
                    </div>
                  </div>
                  <p className="text-sm font-medium">{item.task_type.replace('_', ' ')}</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AILearningSystem;
