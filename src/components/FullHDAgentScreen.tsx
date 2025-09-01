// HYDN_TAGS: ["component","fullhdagentscreen","hydn"]
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import Maximize2 from 'lucide-react/dist/esm/icons/maximize-2.js';
import Minimize2 from 'lucide-react/dist/esm/icons/minimize-2.js';
import Activity from 'lucide-react/dist/esm/icons/activity.js';
import Cpu from 'lucide-react/dist/esm/icons/cpu.js';
import MemoryStick from 'lucide-react/dist/esm/icons/memory-stick.js';
import Wifi from 'lucide-react/dist/esm/icons/wifi.js';

interface FullHDAgentScreenProps {
  agent: {
    id: string;
    name: string;
    isActive: boolean;
    logs: string[];
    avatar: string;
  };
  isMaximized?: boolean;
  onToggleMaximize?: () => void;
}

const FullHDAgentScreen: React.FC<FullHDAgentScreenProps> = ({
  agent,
  isMaximized = false,
  onToggleMaximize
}) => {
  const [cpuUsage, setCpuUsage] = useState(0);
  const [memoryUsage, setMemoryUsage] = useState(0);
  const [networkActivity, setNetworkActivity] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setCpuUsage(Math.floor(Math.random() * 100));
      setMemoryUsage(Math.floor(Math.random() * 100));
      setNetworkActivity(Math.floor(Math.random() * 100));
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  return (
    <Card className={`relative bg-black text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text font-mono ${
      isMaximized ? 'fixed inset-4 z-50' : 'h-96'
    } transition-all duration-300`}>
      <CardHeader className="pb-2 bg-gray-900 border-b border-gradient-to-r from-cyan-400 via-purple-500 to-pink-500">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text">
            <Monitor className="w-5 h-5 text-cyan-400" />
            {agent.name} - Full HD Display
          </CardTitle>
          <div className="flex items-center gap-2">
            <Badge variant={agent.isActive ? 'default' : 'secondary'} 
                   className={agent.isActive ? 'bg-gradient-to-r from-cyan-400 to-purple-500' : 'bg-gray-600'}>
              {agent.isActive ? 'ONLINE' : 'STANDBY'}
            </Badge>
            {onToggleMaximize && (
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleMaximize}
                className="text-cyan-400 hover:bg-purple-900"
              >
                {isMaximized ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
              </Button>
            )}
          </div>
        </div>
        
        {/* System Stats */}
        <div className="flex items-center gap-4 text-xs text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text">
          <div className="flex items-center gap-1">
            <Cpu className="w-3 h-3 text-cyan-400" />
            <span>CPU: {cpuUsage}%</span>
          </div>
          <div className="flex items-center gap-1">
            <MemoryStick className="w-3 h-3 text-purple-400" />
            <span>MEM: {memoryUsage}%</span>
          </div>
          <div className="flex items-center gap-1">
            <Wifi className="w-3 h-3 text-pink-400" />
            <span>NET: {networkActivity}%</span>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-4 h-full overflow-hidden">
        <div className="h-full bg-black border border-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 rounded p-2 overflow-y-auto">
          {/* Terminal-style display */}
          <div className="space-y-1 text-sm">
            <div className="text-cyan-400">
              ╔══════════════════════════════════════════════════════════════╗
            </div>
            <div className="text-purple-400">
              ║                    {agent.name} AI SYSTEM v2.1                    ║
            </div>
            <div className="text-pink-400">
              ╚══════════════════════════════════════════════════════════════╝
            </div>
            <div className="mt-4">
              <div className="text-yellow-400">[SYSTEM] Initializing neural networks...</div>
              <div className="text-blue-400">[CORE] Loading knowledge base...</div>
              <div className="text-cyan-400">[AI] {agent.name} is {agent.isActive ? 'ACTIVE' : 'STANDBY'}</div>
            </div>
            
            {/* Live Activity Feed */}
            <div className="mt-4 border-t border-purple-500 pt-2">
              <div className="text-cyan-400 font-bold">LIVE ACTIVITY FEED:</div>
              {agent.logs.length > 0 ? (
                agent.logs.map((log, idx) => (
                  <div key={idx} className="text-purple-300 ml-2">
                    [{new Date().toLocaleTimeString()}] {log}
                  </div>
                ))
              ) : (
                <div className="text-gray-500 ml-2 italic">Awaiting commands...</div>
              )}
            </div>

            {/* Simulated AI Processing */}
            <div className="mt-4 border-t border-pink-500 pt-2">
              <div className="text-purple-400 font-bold">NEURAL PROCESSING:</div>
              <div className="ml-2 space-y-1">
                <div className="flex justify-between">
                  <span>Pattern Recognition:</span>
                  <span className="text-cyan-400">█████████░ 90%</span>
                </div>
                <div className="flex justify-between">
                  <span>Language Processing:</span>
                  <span className="text-purple-400">███████░░░ 70%</span>
                </div>
                <div className="flex justify-between">
                  <span>Decision Making:</span>
                  <span className="text-pink-400">████████░░ 80%</span>
                </div>
              </div>
            </div>

            {/* Matrix-style scrolling effect */}
            <div className="mt-4 border-t border-cyan-500 pt-2">
              <div className="text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text opacity-50 text-xs">
                {Array.from({ length: 10 }, (_, i) => (
                  <div key={i} className="animate-pulse">
                    {Math.random().toString(36).substring(2, 15)}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
};

export default FullHDAgentScreen;