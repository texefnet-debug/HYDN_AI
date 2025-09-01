// HYDN_TAGS: ["component","troubleshootingtools","hydn"]
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Bug from 'lucide-react/dist/esm/icons/bug.js';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import AlertTriangle from 'lucide-react/dist/esm/icons/alert-triangle.js';
import CheckCircle from 'lucide-react/dist/esm/icons/check-circle.js';
import XCircle from 'lucide-react/dist/esm/icons/x-circle.js';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw.js';
import Terminal from 'lucide-react/dist/esm/icons/terminal.js';
import Network from 'lucide-react/dist/esm/icons/network.js';
import Database from 'lucide-react/dist/esm/icons/database.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';

interface LogEntry {
  id: string;
  timestamp: string;
  level: 'info' | 'warning' | 'error';
  message: string;
  component?: string;
}

interface SystemStatus {
  api: 'online' | 'offline' | 'degraded';
  database: 'online' | 'offline' | 'degraded';
  network: 'online' | 'offline' | 'degraded';
  memory: number;
  cpu: number;
}

const TroubleshootingTools: React.FC = () => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    api: 'online',
    database: 'online',
    network: 'online',
    memory: 45,
    cpu: 23
  });
  const [isMonitoring, setIsMonitoring] = useState(false);

  useEffect(() => {
    // Simulate real-time logs
    const interval = setInterval(() => {
      if (isMonitoring) {
        const newLog: LogEntry = {
          id: Date.now().toString(),
          timestamp: new Date().toLocaleTimeString(),
          level: Math.random() > 0.8 ? 'error' : Math.random() > 0.6 ? 'warning' : 'info',
          message: [
            'Component rendered successfully',
            'API request completed',
            'Database connection established',
            'Warning: High memory usage detected',
            'Error: Failed to load resource',
            'User interaction logged',
            'Cache updated'
          ][Math.floor(Math.random() * 7)],
          component: ['AppLayout', 'FileEditor', 'DeveloperPanel', 'APIManager'][Math.floor(Math.random() * 4)]
        };
        setLogs(prev => [newLog, ...prev.slice(0, 49)]);
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [isMonitoring]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'offline': return <XCircle className="w-4 h-4 text-red-500" />;
      case 'degraded': return <AlertTriangle className="w-4 h-4 text-yellow-500" />;
      default: return <XCircle className="w-4 h-4 text-gray-500" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'offline': return 'bg-red-500';
      case 'degraded': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  };

  const getLevelColor = (level: string) => {
    switch (level) {
      case 'error': return 'text-red-400 bg-red-900/20';
      case 'warning': return 'text-yellow-400 bg-yellow-900/20';
      case 'info': return 'text-blue-400 bg-blue-900/20';
      default: return 'text-gray-400 bg-gray-900/20';
    }
  };

  const runDiagnostics = async () => {
    setSystemStatus(prev => ({ ...prev, api: 'degraded', database: 'degraded' }));
    
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    setSystemStatus({
      api: 'online',
      database: 'online',
      network: 'online',
      memory: Math.floor(Math.random() * 30) + 20,
      cpu: Math.floor(Math.random() * 40) + 10
    });
  };

  const clearLogs = () => {
    setLogs([]);
  };

  return (
    <div className="space-y-6">
      <Card className="bg-gray-900 border-gray-700">
        <CardHeader>
          <CardTitle className="text-white flex items-center gap-2">
            <Bug className="w-5 h-5" />
            Troubleshooting Tools
          </CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="status" className="w-full">
            <TabsList className="grid w-full grid-cols-4 bg-gray-800">
              <TabsTrigger value="status">System Status</TabsTrigger>
              <TabsTrigger value="logs">Live Logs</TabsTrigger>
              <TabsTrigger value="diagnostics">Diagnostics</TabsTrigger>
              <TabsTrigger value="performance">Performance</TabsTrigger>
            </TabsList>

            <TabsContent value="status" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card className="bg-gray-800 border-gray-600">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Network className="w-5 h-5 text-blue-400" />
                        <span className="text-white">API Status</span>
                      </div>
                      {getStatusIcon(systemStatus.api)}
                    </div>
                    <div className={`h-2 rounded-full mt-2 ${getStatusColor(systemStatus.api)}`} />
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-600">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Database className="w-5 h-5 text-green-400" />
                        <span className="text-white">Database</span>
                      </div>
                      {getStatusIcon(systemStatus.database)}
                    </div>
                    <div className={`h-2 rounded-full mt-2 ${getStatusColor(systemStatus.database)}`} />
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-600">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Zap className="w-5 h-5 text-yellow-400" />
                        <span className="text-white">Network</span>
                      </div>
                      {getStatusIcon(systemStatus.network)}
                    </div>
                    <div className={`h-2 rounded-full mt-2 ${getStatusColor(systemStatus.network)}`} />
                  </CardContent>
                </Card>
              </div>

              <Button onClick={runDiagnostics} className="w-full">
                <RefreshCw className="w-4 h-4 mr-2" />
                Run System Check
              </Button>
            </TabsContent>

            <TabsContent value="logs" className="space-y-4">
              <div className="flex gap-2">
                <Button 
                  onClick={() => setIsMonitoring(!isMonitoring)}
                  variant={isMonitoring ? "destructive" : "default"}
                >
                  <Activity className="w-4 h-4 mr-2" />
                  {isMonitoring ? 'Stop' : 'Start'} Monitoring
                </Button>
                <Button onClick={clearLogs} variant="outline">
                  Clear Logs
                </Button>
              </div>

              <div className="max-h-96 overflow-auto space-y-2">
                {logs.length === 0 ? (
                  <Alert>
                    <Terminal className="w-4 h-4" />
                    <AlertDescription>
                      No logs available. Start monitoring to see real-time logs.
                    </AlertDescription>
                  </Alert>
                ) : (
                  logs.map(log => (
                    <div key={log.id} className={`p-3 rounded border-l-4 ${getLevelColor(log.level)}`}>
                      <div className="flex justify-between items-start">
                        <div>
                          <Badge variant="outline" className="text-xs mb-1">
                            {log.level.toUpperCase()}
                          </Badge>
                          <p className="text-sm">{log.message}</p>
                          {log.component && (
                            <span className="text-xs text-gray-500">Component: {log.component}</span>
                          )}
                        </div>
                        <span className="text-xs text-gray-500">{log.timestamp}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </TabsContent>

            <TabsContent value="diagnostics" className="space-y-4">
              <Alert>
                <CheckCircle className="w-4 h-4" />
                <AlertDescription>
                  All systems operational. No issues detected.
                </AlertDescription>
              </Alert>

              <div className="grid grid-cols-2 gap-4">
                <Button variant="outline" className="h-20 flex-col">
                  <RefreshCw className="w-6 h-6 mb-2" />
                  Clear Cache
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Database className="w-6 h-6 mb-2" />
                  Reset Database
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Network className="w-6 h-6 mb-2" />
                  Test Connections
                </Button>
                <Button variant="outline" className="h-20 flex-col">
                  <Bug className="w-6 h-6 mb-2" />
                  Debug Mode
                </Button>
              </div>
            </TabsContent>

            <TabsContent value="performance" className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <Card className="bg-gray-800 border-gray-600">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white">Memory Usage</span>
                      <span className="text-gray-400">{systemStatus.memory}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${systemStatus.memory}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>

                <Card className="bg-gray-800 border-gray-600">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-white">CPU Usage</span>
                      <span className="text-gray-400">{systemStatus.cpu}%</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full transition-all duration-300"
                        style={{ width: `${systemStatus.cpu}%` }}
                      />
                    </div>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
};

export default TroubleshootingTools;