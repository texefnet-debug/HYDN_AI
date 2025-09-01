// HYDN_TAGS: ["component","floatingchatwidget","hydn"]
import React, { useState } from 'react';
import MessageCircle from 'lucide-react/dist/esm/icons/message-circle.js';
import X from 'lucide-react/dist/esm/icons/x.js';
import Minus from 'lucide-react/dist/esm/icons/minus.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Send from 'lucide-react/dist/esm/icons/send.js';
import Bot from 'lucide-react/dist/esm/icons/bot.js';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Input } from './ui/input';

const FloatingChatWidget: React.FC = () => {
  const [isExpanded, setIsExpanded] = useState(false);
  const [isMinimized, setIsMinimized] = useState(false);
  const [message, setMessage] = useState('');
  const [messages, setMessages] = useState([
    { id: 1, text: 'Hello! I\'m Alpha AI Plus. How can I help you today?', isBot: true }
  ]);

  const sendMessage = () => {
    if (message.trim()) {
      setMessages([...messages, { id: messages.length + 1, text: message, isBot: false }]);
      setMessage('');
      // Simulate bot response
      setTimeout(() => {
        setMessages(prev => [...prev, { 
          id: prev.length + 1, 
          text: 'I received your message! How can I assist you further?', 
          isBot: true 
        }]);
      }, 1000);
    }
  };

  if (isMinimized) {
    return (
      <div className="fixed bottom-4 right-4 z-50">
        <Button
          onClick={() => setIsMinimized(false)}
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-full w-16 h-16 shadow-lg"
        >
          <MessageCircle className="w-8 h-8" />
        </Button>
      </div>
    );
  }

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {!isExpanded ? (
        <Card className="bg-gradient-to-r from-purple-600 to-blue-600 p-4 shadow-2xl border-0 cursor-pointer hover:scale-105 transition-transform">
          <div className="flex items-center gap-3" onClick={() => setIsExpanded(true)}>
            <div className="bg-white rounded-full p-2">
              <Bot className="w-6 h-6 text-purple-600" />
            </div>
            <div className="text-white">
              <h3 className="font-bold text-lg">Alpha AI Plus</h3>
              <p className="text-sm opacity-90">Chat with AI Assistant</p>
            </div>
            <div className="flex flex-col gap-1 ml-2">
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black p-1">
                <Settings className="w-3 h-3" />
              </Button>
            </div>
          </div>
        </Card>
      ) : (
        <Card className="w-96 h-96 bg-slate-800 border-slate-700 shadow-2xl flex flex-col">
          {/* Header with Customize Buttons */}
          <div className="flex justify-between items-center p-4 bg-gradient-to-r from-purple-600 to-blue-600 rounded-t-lg">
            <div className="flex items-center gap-2">
              <div className="bg-white rounded-full p-1">
                <Bot className="w-5 h-5 text-purple-600" />
              </div>
              <div className="text-white">
                <h3 className="font-bold">Alpha AI Plus</h3>
                <div className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                  <span className="text-xs">Online</span>
                </div>
              </div>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-3 h-3" />
              </Button>
            </div>
            <div className="flex gap-1">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsMinimized(true)}
                className="text-white hover:bg-white/20"
              >
                <Minus className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-3 h-3" />
              </Button>
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => setIsExpanded(false)}
                className="text-white hover:bg-white/20"
              >
                <X className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Chat Messages with Customize */}
          <div className="flex-1 p-4 overflow-y-auto bg-slate-900">
            <div className="flex items-center justify-between mb-4">
              <h4 className="text-white text-sm">Chat Messages</h4>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-3 h-3" />
              </Button>
            </div>
            {messages.map((msg) => (
              <div key={msg.id} className={`mb-3 flex ${msg.isBot ? 'justify-start' : 'justify-end'}`}>
                <div className={`max-w-xs p-3 rounded-lg ${
                  msg.isBot 
                    ? 'bg-slate-700 text-white' 
                    : 'bg-gradient-to-r from-purple-600 to-blue-600 text-white'
                }`}>
                  <p className="text-sm">{msg.text}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Input Area with Customize */}
          <div className="p-4 border-t border-slate-700">
            <div className="flex items-center gap-2 mb-2">
              <span className="text-white text-sm">Message Input</span>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-3 h-3" />
              </Button>
            </div>
            <div className="flex gap-2">
              <Input
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && sendMessage()}
                placeholder="Type your message..."
                className="bg-slate-700 border-slate-600 text-white"
              />
              <Button 
                onClick={sendMessage}
                className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700"
              >
                <Send className="w-4 h-4" />
              </Button>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-3 h-3" />
              </Button>
            </div>
          </div>

          {/* Footer with Advanced Customize */}
          <div className="p-2 bg-slate-800 rounded-b-lg border-t border-slate-700">
            <div className="flex justify-center">
              <Button variant="outline" size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                <Settings className="w-3 h-3 mr-1" />
                Advanced Chat Settings
              </Button>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};

export default FloatingChatWidget;