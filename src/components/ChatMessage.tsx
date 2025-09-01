// HYDN_TAGS: ["component","chatmessage","hydn"]
import React from 'react';

interface ChatMessageProps {
  message: {
    id: string;
    content: string;
    sender: string;
    avatar: string;
    timestamp: string;
    isAI?: boolean;
    isOwn?: boolean;
  };
}

const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  return (
    <div className={`flex gap-3 mb-4 ${message.isOwn ? 'flex-row-reverse' : ''}`}>
      <img
        src={message.avatar}
        alt={message.sender}
        className="w-8 h-8 rounded-full flex-shrink-0"
      />
      <div className={`max-w-xs lg:max-w-md ${message.isOwn ? 'text-right' : ''}`}>
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-sm font-medium ${message.isAI ? 'text-blue-400' : 'text-gray-300'}`}>
            {message.sender}
          </span>
          {message.isAI && (
            <span className="px-2 py-0.5 bg-blue-500/20 text-blue-400 text-xs rounded-full">
              AI
            </span>
          )}
          <span className="text-xs text-gray-500">{message.timestamp}</span>
        </div>
        <div className={`p-3 rounded-lg ${
          message.isOwn 
            ? 'bg-blue-600 text-white' 
            : message.isAI 
              ? 'bg-blue-900/30 border border-blue-500/30 text-blue-100'
              : 'bg-gray-700 text-gray-100'
        }`}>
          {message.content}
        </div>
      </div>
    </div>
  );
};

export default ChatMessage;