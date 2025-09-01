// HYDN_TAGS: ["component","aichat","hydn"]
import React, { useState, useEffect } from 'react';
import ChatArea from './ChatArea';
import PlaywrightLauncher from './PlaywrightLauncher';
import { Card, CardContent } from './ui/card';

interface Message {
  id: string;
  content: string;
  sender: string;
  avatar: string;
  timestamp: string;
  isAI?: boolean;
  isOwn?: boolean;
}

const AIChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: 'Hello! I\'m your AI assistant. I can help you navigate websites, automate tasks, and learn from your interactions. Would you like to start by launching a browser?',
      sender: 'AI Assistant',
      avatar: 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756451955886_b4d91159.webp',
      timestamp: new Date().toLocaleTimeString(),
      isAI: true
    }
  ]);

  const [playwrightStatus, setPlaywrightStatus] = useState<'idle' | 'launching' | 'running' | 'error'>('idle');
  const [isPlaywrightLaunched, setIsPlaywrightLaunched] = useState(false);

  const addMessage = (content: string, isOwn: boolean = false) => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      sender: isOwn ? 'You' : 'AI Assistant',
      avatar: isOwn 
        ? 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756451957618_f743b3a9.webp'
        : 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756451955886_b4d91159.webp',
      timestamp: new Date().toLocaleTimeString(),
      isAI: !isOwn,
      isOwn
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const handleSendMessage = (message: string) => {
    addMessage(message, true);
    
    // AI Response logic
    setTimeout(() => {
      if (message.toLowerCase().includes('launch') || message.toLowerCase().includes('browser')) {
        addMessage('Great! I can help you launch a browser. Use the Playwright launcher on the right to get started. Once it\'s running, I can guide you through any website or task.');
      } else if (message.toLowerCase().includes('help')) {
        addMessage('I can help you with:\n• Launching and controlling browsers\n• Navigating websites automatically\n• Learning from your interactions\n• Automating repetitive tasks\n• Guiding you through complex processes\n\nWhat would you like to do first?');
      } else {
        addMessage('I understand. Once you have the browser running, I can help you navigate to any website and perform actions. What would you like to accomplish today?');
      }
    }, 1000);
  };

  type LaunchConfig = { browser: string; headless: boolean; viewport: { width: number; height: number } };
  const handlePlaywrightLaunch = (config: LaunchConfig) => {
    setPlaywrightStatus('launching');
    addMessage('Launching browser with your configuration...', false);
    
    // Simulate browser launch
    setTimeout(() => {
      setPlaywrightStatus('running');
      setIsPlaywrightLaunched(true);
      addMessage('Perfect! Your browser is now running. I can now help you navigate to any website, fill forms, click buttons, and learn from your interactions. Where would you like to go first?');
    }, 3000);
  };

  return (
    <div className="flex h-screen bg-gray-900">
      {/* Chat Area */}
      <div className="flex-1 flex">
        <ChatArea
          chatId="ai-assistant"
          chatName="AI Assistant"
          chatAvatar="https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756451955886_b4d91159.webp"
          isAI={true}
          messages={messages}
          onSendMessage={handleSendMessage}
        />
      </div>
      
      {/* Right Panel */}
      <div className="w-80 bg-gray-800 border-l border-gray-700 p-4 space-y-4">
        <PlaywrightLauncher
          onLaunch={handlePlaywrightLaunch}
          isLaunched={isPlaywrightLaunched}
          status={playwrightStatus}
        />
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <h3 className="text-white font-semibold mb-2">Quick Actions</h3>
            <div className="space-y-2 text-sm text-gray-300">
              <div>• Launch browser</div>
              <div>• Navigate websites</div>
              <div>• Automate tasks</div>
              <div>• Learn patterns</div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export { AIChat };
export default AIChat;