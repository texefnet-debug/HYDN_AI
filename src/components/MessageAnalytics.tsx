// HYDN_TAGS: ["component","messageanalytics","hydn"]
import React from 'react';

interface AnalyticsData {
  totalMessages: number;
  aiResponses: number;
  avgResponseTime: string;
  activeEndpoints: number;
  uptime: string;
}

interface MessageAnalyticsProps {
  data: AnalyticsData;
}

const MessageAnalytics: React.FC<MessageAnalyticsProps> = ({ data }) => {
  return (
    <div className="bg-gray-800 rounded-lg p-6">
      <h3 className="text-lg font-semibold text-white mb-4">Analytics Dashboard</h3>
      
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="text-2xl font-bold text-blue-400">{data.totalMessages}</div>
          <div className="text-sm text-gray-400">Total Messages</div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="text-2xl font-bold text-green-400">{data.aiResponses}</div>
          <div className="text-sm text-gray-400">AI Responses</div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="text-2xl font-bold text-purple-400">{data.avgResponseTime}</div>
          <div className="text-sm text-gray-400">Avg Response</div>
        </div>
        
        <div className="bg-gray-700 rounded-lg p-4">
          <div className="text-2xl font-bold text-yellow-400">{data.activeEndpoints}</div>
          <div className="text-sm text-gray-400">Active Endpoints</div>
        </div>
      </div>

      <div className="mt-4 p-4 bg-gray-700 rounded-lg">
        <div className="flex items-center justify-between">
          <span className="text-gray-400">System Uptime</span>
          <span className="text-green-400 font-semibold">{data.uptime}</span>
        </div>
        <div className="w-full bg-gray-600 rounded-full h-2 mt-2">
          <div className="bg-green-500 h-2 rounded-full" style={{width: '98%'}}></div>
        </div>
      </div>

      <div className="mt-4 space-y-2">
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">Message Volume (24h)</span>
          <span className="text-white">+12%</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">Response Accuracy</span>
          <span className="text-green-400">94.2%</span>
        </div>
        <div className="flex items-center justify-between text-sm">
          <span className="text-gray-400">User Satisfaction</span>
          <span className="text-blue-400">4.8/5</span>
        </div>
      </div>
    </div>
  );
};

export default MessageAnalytics;