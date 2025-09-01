// HYDN_TAGS: ["component","aiintegrationpanel","hydn"]
import React from 'react';

interface AIEndpoint {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'error';
  avatar: string;
  responseTime: string;
  lastActive: string;
  specialty: string;
}

interface AIIntegrationPanelProps {
  endpoints: AIEndpoint[];
  onConfigureEndpoint: (endpointId: string) => void;
}

const AIIntegrationPanel: React.FC<AIIntegrationPanelProps> = ({ endpoints, onConfigureEndpoint }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-400 bg-green-400/20';
      case 'offline': return 'text-gray-400 bg-gray-400/20';
      case 'error': return 'text-red-400 bg-red-400/20';
      default: return 'text-gray-400 bg-gray-400/20';
    }
  };

  return (
    <div className="w-96 bg-gray-900 border-l border-gray-700 flex flex-col">
      <div className="p-4 border-b border-gray-700">
        <h3 className="text-lg font-semibold text-white mb-2">AI Agency Integration</h3>
        <div className="flex items-center gap-2 text-sm">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-green-400">Live Connection</span>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-3">
        {endpoints.map((endpoint) => (
          <div key={endpoint.id} className="bg-gray-800 rounded-lg p-4 hover:bg-gray-750 transition-colors">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <img src={endpoint.avatar} alt={endpoint.name} className="w-10 h-10 rounded-full" />
                <div>
                  <h4 className="font-medium text-white">{endpoint.name}</h4>
                  <p className="text-xs text-blue-400">{endpoint.specialty}</p>
                </div>
              </div>
              <span className={`px-2 py-1 text-xs rounded-full ${getStatusColor(endpoint.status)}`}>
                {endpoint.status}
              </span>
            </div>
            
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-400">Response Time:</span>
                <span className="text-white">{endpoint.responseTime}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-400">Last Active:</span>
                <span className="text-white">{endpoint.lastActive}</span>
              </div>
            </div>

            <button
              onClick={() => onConfigureEndpoint(endpoint.id)}
              className="w-full mt-3 bg-blue-600 hover:bg-blue-700 text-white py-2 px-4 rounded text-sm transition-colors"
            >
              Configure
            </button>
          </div>
        ))}
      </div>

      <div className="p-4 border-t border-gray-700">
        <button className="w-full bg-green-600 hover:bg-green-700 text-white py-2 px-4 rounded transition-colors">
          + Add New Endpoint
        </button>
      </div>
    </div>
  );
};

export default AIIntegrationPanel;