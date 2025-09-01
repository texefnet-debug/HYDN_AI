// HYDN_TAGS: ["component","chatarea","hydn"]
import React, { useState, useEffect } from 'react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

interface Message {
  id: string;
  content: string;
  sender: string;
  avatar: string;
  timestamp: string;
  isAI?: boolean;
  isOwn?: boolean;
}

interface ChatAreaProps {
  chatId: string;
  chatName: string;
  chatAvatar: string;
  isAI?: boolean;
  messages: Message[];
  onSendMessage: (message: string) => void;
}

const ChatArea: React.FC<ChatAreaProps> = ({ 
  chatId, 
  chatName, 
  chatAvatar, 
  isAI, 
  messages, 
  onSendMessage 
}) => {
  const [isTyping, setIsTyping] = useState(false);

  useEffect(() => {
    if (isAI && messages.length > 0 && messages[messages.length - 1].isOwn) {
      setIsTyping(true);
      const timer = setTimeout(() => setIsTyping(false), 2000);
      return () => clearTimeout(timer);
    }
  }, [messages, isAI]);

  return (
    <div className="flex-1 flex flex-col bg-gray-800">
      {/* Chat Header */}
      <div className="p-4 border-b border-gray-700 bg-gray-900">
        <div className="flex items-center gap-3">
          <img src={chatAvatar} alt={chatName} className="w-10 h-10 rounded-full" />
          <div>
            <h2 className="font-semibold text-white">{chatName}</h2>
            <div className="flex items-center gap-2">
              {isAI && (
                <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded">
                  AI Agent
                </span>
              )}
              <span className="text-sm text-green-400">● Online</span>
            </div>
          </div>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((message) => (
          <ChatMessage key={message.id} message={message} />
        ))}
        
        {isTyping && (
          <div className="flex gap-3">
            <img src={chatAvatar} alt={chatName} className="w-8 h-8 rounded-full flex-shrink-0" />
            <div className="bg-gray-700 p-3 rounded-lg">
              <div className="flex gap-1">
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce"></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
                <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Chat Input */}
      <ChatInput 
        onSendMessage={onSendMessage}
        placeholder={isAI ? "Ask your AI agent anything..." : "Type a message..."}
      />
    </div>
  );
};

export default ChatArea;