// HYDN_TAGS: ["component","networkmanager","hydn"]
import React, { useState, useEffect } from 'react';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import Wifi from 'lucide-react/dist/esm/icons/wifi.js';
import Server from 'lucide-react/dist/esm/icons/server.js';
import Shield from 'lucide-react/dist/esm/icons/shield.js';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import AlertTriangle from 'lucide-react/dist/esm/icons/alert-triangle.js';
import CheckCircle from 'lucide-react/dist/esm/icons/check-circle.js';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Progress } from './ui/progress';

const NetworkManager: React.FC = () => {
  const [networkStats, setNetworkStats] = useState({
    connections: 47,
    bandwidth: 85,
    latency: 12,
    uptime: 99.8
  });

  const [servers, setServers] = useState([
    { name: 'HYDN-AI-01', status: 'online', load: 34, location: 'US-East' },
    { name: 'HYDN-AI-02', status: 'online', load: 67, location: 'EU-West' },
    { name: 'HYDN-AI-03', status: 'maintenance', load: 0, location: 'Asia-Pacific' },
    { name: 'HYDN-AI-04', status: 'online', load: 89, location: 'US-West' }
  ]);

  const [connections, setConnections] = useState([
    { id: 1, type: 'WebSocket', endpoint: 'wss://api.hydn.ai/ws', status: 'connected', latency: 45 },
    { id: 2, type: 'REST API', endpoint: 'https://api.hydn.ai/v1', status: 'connected', latency: 23 },
    { id: 3, type: 'GraphQL', endpoint: 'https://api.hydn.ai/graphql', status: 'connected', latency: 67 },
    { id: 4, type: 'gRPC', endpoint: 'grpc://api.hydn.ai:443', status: 'error', latency: 0 }
  ]);

  useEffect(() => {
    const interval = setInterval(() => {
      setNetworkStats(prev => ({
        connections: prev.connections + Math.floor(Math.random() * 5) - 2,
        bandwidth: Math.max(10, Math.min(100, prev.bandwidth + Math.floor(Math.random() * 10) - 5)),
        latency: Math.max(1, prev.latency + Math.floor(Math.random() * 6) - 3),
        uptime: Math.max(95, Math.min(100, prev.uptime + (Math.random() - 0.5) * 0.1))
      }));
    }, 3000);

    return () => clearInterval(interval);
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': case 'connected': return 'bg-green-500';
      case 'maintenance': return 'bg-yellow-500';
      case 'error': case 'offline': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-black/30 border-white/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Active Connections</p>
                <p className="text-2xl font-bold text-blue-400">{networkStats.connections}</p>
              </div>
              <Wifi className="w-8 h-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/30 border-white/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Bandwidth Usage</p>
                <p className="text-2xl font-bold text-green-400">{networkStats.bandwidth}%</p>
              </div>
              <Activity className="w-8 h-8 text-green-400" />
            </div>
            <Progress value={networkStats.bandwidth} className="mt-2" />
          </CardContent>
        </Card>

        <Card className="bg-black/30 border-white/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Latency</p>
                <p className="text-2xl font-bold text-yellow-400">{networkStats.latency}ms</p>
              </div>
              <Globe className="w-8 h-8 text-yellow-400" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/30 border-white/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-400">Uptime</p>
                <p className="text-2xl font-bold text-purple-400">{networkStats.uptime.toFixed(1)}%</p>
              </div>
              <CheckCircle className="w-8 h-8 text-purple-400" />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 flex items-center gap-2">
              <Server className="w-5 h-5" />
              Server Status
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {servers.map((server, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(server.status)}`} />
                  <div>
                    <p className="text-white font-medium">{server.name}</p>
                    <p className="text-sm text-gray-400">{server.location}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={server.status === 'online' ? 'default' : 'destructive'}>
                    {server.status}
                  </Badge>
                  <p className="text-sm text-gray-400 mt-1">Load: {server.load}%</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 flex items-center gap-2">
              <Shield className="w-5 h-5" />
              API Connections
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {connections.map((conn) => (
              <div key={conn.id} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                <div className="flex items-center gap-3">
                  <div className={`w-3 h-3 rounded-full ${getStatusColor(conn.status)}`} />
                  <div>
                    <p className="text-white font-medium">{conn.type}</p>
                    <p className="text-sm text-gray-400">{conn.endpoint}</p>
                  </div>
                </div>
                <div className="text-right">
                  <Badge variant={conn.status === 'connected' ? 'default' : 'destructive'}>
                    {conn.status}
                  </Badge>
                  <p className="text-sm text-gray-400 mt-1">{conn.latency}ms</p>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default NetworkManager;