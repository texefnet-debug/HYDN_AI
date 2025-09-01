// HYDN_TAGS: ["component","virtualmonitordisplay","hydn"]
import React, { useState, useEffect } from 'react';
import { Card } from './ui/card';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Brain from 'lucide-react/dist/esm/icons/brain.js';
import Globe from 'lucide-react/dist/esm/icons/globe.js';

interface MonitorData {
  id: string;
  title: string;
  type: 'analytics' | 'agents' | 'performance' | 'network';
  image: string;
  metrics: { label: string; value: string; trend: 'up' | 'down' | 'stable' }[];
  status: 'active' | 'idle' | 'processing';
}

const VirtualMonitorDisplay: React.FC = () => {
  const [monitors] = useState<MonitorData[]>([
    {
      id: '1',
      title: 'AI Analytics Hub',
      type: 'analytics',
      image: 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756494763528_913fd63f.webp',
      metrics: [
        { label: 'Active Tasks', value: '247', trend: 'up' },
        { label: 'Success Rate', value: '98.7%', trend: 'up' },
        { label: 'Response Time', value: '0.3s', trend: 'stable' }
      ],
      status: 'active'
    },
    {
      id: '2',
      title: 'Agent Performance',
      type: 'agents',
      image: 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756494765304_78b02b6b.webp',
      metrics: [
        { label: 'Active Agents', value: '12', trend: 'stable' },
        { label: 'CPU Usage', value: '34%', trend: 'down' },
        { label: 'Memory', value: '2.1GB', trend: 'up' }
      ],
      status: 'processing'
    },
    {
      id: '3',
      title: 'Network Monitor',
      type: 'network',
      image: 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756494767094_119ea328.webp',
      metrics: [
        { label: 'Bandwidth', value: '1.2GB/s', trend: 'up' },
        { label: 'Latency', value: '12ms', trend: 'stable' },
        { label: 'Uptime', value: '99.9%', trend: 'stable' }
      ],
      status: 'active'
    },
    {
      id: '4',
      title: 'System Overview',
      type: 'performance',
      image: 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756494769520_ed55c558.webp',
      metrics: [
        { label: 'Total Ops', value: '1.2M', trend: 'up' },
        { label: 'Efficiency', value: '94.2%', trend: 'up' },
        { label: 'Errors', value: '0.01%', trend: 'down' }
      ],
      status: 'active'
    }
  ]);

  const [pulseAnimation, setPulseAnimation] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setPulseAnimation(prev => !prev);
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'border-green-400 shadow-green-400/20';
      case 'processing': return 'border-blue-400 shadow-blue-400/20';
      default: return 'border-gray-400 shadow-gray-400/20';
    }
  };

  const getIcon = (type: string) => {
    switch (type) {
      case 'analytics': return <Activity className="w-5 h-5" />;
      case 'agents': return <Brain className="w-5 h-5" />;
      case 'network': return <Globe className="w-5 h-5" />;
      default: return <Zap className="w-5 h-5" />;
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      {monitors.map((monitor) => (
        <Card 
          key={monitor.id}
          className={`relative overflow-hidden bg-black/20 backdrop-blur-sm border-2 ${getStatusColor(monitor.status)} ${pulseAnimation ? 'animate-pulse' : ''} transition-all duration-300 hover:scale-105`}
        >
          <div className="relative h-48">
            <img 
              src={monitor.image} 
              alt={monitor.title}
              className="w-full h-full object-cover opacity-80"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
            <div className="absolute top-4 left-4 flex items-center gap-2 text-white">
              {getIcon(monitor.type)}
              <span className="font-semibold">{monitor.title}</span>
            </div>
            <div className={`absolute top-4 right-4 w-3 h-3 rounded-full ${monitor.status === 'active' ? 'bg-green-400' : monitor.status === 'processing' ? 'bg-blue-400 animate-pulse' : 'bg-gray-400'}`} />
          </div>
          <div className="p-4 space-y-2">
            {monitor.metrics.map((metric, idx) => (
              <div key={idx} className="flex justify-between items-center text-sm">
                <span className="text-gray-300">{metric.label}</span>
                <div className="flex items-center gap-2">
                  <span className="text-white font-semibold">{metric.value}</span>
                  <div className={`w-2 h-2 rounded-full ${metric.trend === 'up' ? 'bg-green-400' : metric.trend === 'down' ? 'bg-red-400' : 'bg-yellow-400'}`} />
                </div>
              </div>
            ))}
          </div>
        </Card>
      ))}
    </div>
  );
};

export default VirtualMonitorDisplay;