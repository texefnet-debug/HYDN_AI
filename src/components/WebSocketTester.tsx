// HYDN_TAGS: ["component","websockettester","hydn"]
import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { useWebSocket } from '@/hooks/useWebSocket';
import { useAPIGateway } from '@/hooks/useAPIGateway';
import Wifi from 'lucide-react/dist/esm/icons/wifi.js';
import WifiOff from 'lucide-react/dist/esm/icons/wifi-off.js';
import Send from 'lucide-react/dist/esm/icons/send.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';

const WebSocketTester: React.FC = () => {
  const { isConnected, messages, sendMessage, connect, disconnect, clearMessages } = useWebSocket();
  const { callAPI, isLoading, lastResponse } = useAPIGateway();
  const [messageText, setMessageText] = useState('');

  const handleSendMessage = async () => {
    if (!messageText.trim()) return;
    
    try {
      await sendMessage('user_message', { text: messageText });
      setMessageText('');
    } catch (error) {
      console.error('Failed to send message:', error);
    }
  };

  const testAPIGateway = async () => {
    await callAPI({
      endpoint: '/ai/chat',
      method: 'POST',
      payload: { message: 'Test API Gateway functionality' }
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
      {/* WebSocket Section */}
      <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {isConnected ? <Wifi className="w-5 h-5 text-green-400" /> : <WifiOff className="w-5 h-5 text-red-400" />}
              WebSocket Test
            </div>
            <div className="flex gap-2">
              <Button
                size="sm"
                onClick={isConnected ? disconnect : connect}
                variant={isConnected ? "destructive" : "default"}
              >
                {isConnected ? 'Disconnect' : 'Connect'}
              </Button>
              <Button size="sm" onClick={clearMessages} variant="outline">
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Type a message..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && handleSendMessage()}
              disabled={!isConnected}
            />
            <Button onClick={handleSendMessage} disabled={!isConnected || !messageText.trim()}>
              <Send className="w-4 h-4" />
            </Button>
          </div>
          
          <div className="h-64 overflow-y-auto bg-gray-900/50 rounded-lg p-3 space-y-2">
            {messages.map((msg) => (
              <div key={msg.id} className="text-sm">
                <span className="text-blue-400">[{new Date(msg.timestamp).toLocaleTimeString()}]</span>
                <span className="text-purple-400 ml-2">{msg.type}:</span>
                <span className="text-gray-300 ml-2">{JSON.stringify(msg.data as unknown)}</span>
              </div>
            ))}
            {messages.length === 0 && (
              <div className="text-gray-500 text-center">No messages yet...</div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* API Gateway Section */}
      <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="w-5 h-5 text-yellow-400" />
            API Gateway Test
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <Button 
            onClick={testAPIGateway} 
            disabled={isLoading}
            className="w-full"
          >
            {isLoading ? 'Testing...' : 'Test API Gateway'}
          </Button>
          
          <div className="h-64 overflow-y-auto bg-gray-900/50 rounded-lg p-3">
            {lastResponse ? (
              <pre className="text-sm text-gray-300 whitespace-pre-wrap">
                {JSON.stringify(lastResponse as unknown, null, 2)}
              </pre>
            ) : (
              <div className="text-gray-500 text-center">No API responses yet...</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default WebSocketTester;