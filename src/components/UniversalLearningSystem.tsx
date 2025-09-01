// HYDN_TAGS: ["component","universallearningsystem","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import Brain from 'lucide-react/dist/esm/icons/brain.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Languages from 'lucide-react/dist/esm/icons/languages.js';
import { getSupabase } from '@/lib/supabase';

interface LearningSession {
  id: string;
  url: string;
  task: string;
  language: 'en' | 'es';
  status: 'learning' | 'completed' | 'failed';
  timestamp: Date;
}

const UniversalLearningSystem: React.FC = () => {
  const [url, setUrl] = useState('');
  const [task, setTask] = useState('');
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [isLearning, setIsLearning] = useState(false);

  const handleLearnTask = async () => {
    if (!url || !task) return;

    setIsLearning(true);
    const newSession: LearningSession = {
      id: Date.now().toString(),
      url,
      task,
      language,
      status: 'learning',
      timestamp: new Date()
    };

    setSessions(prev => [newSession, ...prev]);

    try {
      // Call AI learning engine
      const supabaseClient = await getSupabase();
      const { data, error } = await supabaseClient.functions.invoke('ai-learning-engine', {
        body: {
          url,
          task,
          language,
          action: 'learn'
        }
      });

      // Check for Supabase function errors
      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(`Function call failed: ${error.message}`);
      }

      // Check for application-level errors in the response
      if (data && data.success === false) {
        console.error('AI Learning Engine error:', data.error);
        throw new Error(`Learning failed: ${data.error}`);
      }

      // Update session status to completed
      setSessions(prev => 
        prev.map(s => 
          s.id === newSession.id 
            ? { ...s, status: 'completed' }
            : s
        )
      );

      // Clear form
      setUrl('');
      setTask('');
      
      console.log('Learning completed successfully:', data);
    } catch (error) {
      console.error('Learning failed:', error);
      
      // Show the actual error to the user
      alert(`Learning failed: ${error.message}`);
      
      setSessions(prev => 
        prev.map(s => 
          s.id === newSession.id 
            ? { ...s, status: 'failed' }
            : s
        )
      );
    } finally {
      setIsLearning(false);
    }
  };

  const executeTask = async (session: LearningSession) => {
    try {
      const supabaseClient = await getSupabase();
      const { data, error } = await supabaseClient.functions.invoke('ai-learning-engine', {
        body: {
          url: session.url,
          task: session.task,
          language: session.language,
          action: 'execute'
        }
      });

      if (error) {
        console.error('Supabase function error:', error);
        throw new Error(`Function call failed: ${error.message}`);
      }

      if (data && data.success === false) {
        console.error('AI Learning Engine error:', data.error);
        throw new Error(`Execution failed: ${data.error}`);
      }

      console.log('Task executed successfully:', data);
      alert('Task executed successfully!');
    } catch (error) {
      console.error('Execution failed:', error);
      alert(`Execution failed: ${error.message}`);
    }
  };


  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Brain className="w-6 h-6" />
            Universal AI Learning System
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2 mb-4">
            <Button
              variant={language === 'en' ? 'default' : 'outline'}
              onClick={() => setLanguage('en')}
              className="flex items-center gap-2"
            >
              <Languages className="w-4 h-4" />
              English
            </Button>
            <Button
              variant={language === 'es' ? 'default' : 'outline'}
              onClick={() => setLanguage('es')}
              className="flex items-center gap-2"
            >
              <Languages className="w-4 h-4" />
              Español
            </Button>
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              {language === 'en' ? 'Website URL' : 'URL del Sitio Web'}
            </label>
            <Input
              placeholder={language === 'en' ? 'https://example.com' : 'https://ejemplo.com'}
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />
          </div>

          <div>
            <label className="block text-sm font-medium mb-2">
              {language === 'en' ? 'Task Description' : 'Descripción de la Tarea'}
            </label>
            <Textarea
              placeholder={
                language === 'en' 
                  ? 'Describe what you want the AI to learn and do on this website...'
                  : 'Describe lo que quieres que la IA aprenda y haga en este sitio web...'
              }
              value={task}
              onChange={(e) => setTask(e.target.value)}
              rows={3}
            />
          </div>

          <Button
            onClick={handleLearnTask}
            disabled={!url || !task || isLearning}
            className="w-full"
          >
            {isLearning ? (
              <>
                <Zap className="w-4 h-4 mr-2 animate-spin" />
                {language === 'en' ? 'Learning...' : 'Aprendiendo...'}
              </>
            ) : (
              <>
                <Brain className="w-4 h-4 mr-2" />
                {language === 'en' ? 'Teach AI This Task' : 'Enseñar Esta Tarea a la IA'}
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>
            {language === 'en' ? 'Learned Tasks' : 'Tareas Aprendidas'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {sessions.map((session) => (
              <div key={session.id} className="flex items-center justify-between p-3 border rounded-lg">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <Globe className="w-4 h-4" />
                    <span className="text-sm font-medium">{session.url}</span>
                    <Badge variant={session.status === 'completed' ? 'default' : 'secondary'}>
                      {session.status}
                    </Badge>
                  </div>
                  <p className="text-sm text-gray-600">{session.task}</p>
                </div>
                {session.status === 'completed' && (
                  <Button
                    size="sm"
                    onClick={() => executeTask(session)}
                  >
                    <Zap className="w-4 h-4 mr-1" />
                    {language === 'en' ? 'Execute' : 'Ejecutar'}
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UniversalLearningSystem;