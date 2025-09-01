// HYDN_TAGS: ["component","controlpanelgrid","hydn"]
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Network from 'lucide-react/dist/esm/icons/network.js';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import Cpu from 'lucide-react/dist/esm/icons/cpu.js';
import Database from 'lucide-react/dist/esm/icons/database.js';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import Shield from 'lucide-react/dist/esm/icons/shield.js';
import Activity from 'lucide-react/dist/esm/icons/activity.js';

const ControlPanelGrid: React.FC = () => {
  return (
    <div className="p-6 space-y-6 bg-black/90 text-white h-full overflow-auto">
      <div className="text-center mb-6">
        <h2 className="text-3xl font-bold text-yellow-400 mb-2">⚡ Power Grid Control Panel ⚡</h2>
        <p className="text-gray-300">System Connections & Network Control</p>
      </div>

      {/* Connection Status Grid */}
      <div className="grid grid-cols-4 gap-4 mb-6">
        {[
          { name: 'Database', icon: Database, status: 'Connected', color: 'green' },
          { name: 'Network', icon: Network, status: 'Active', color: 'blue' },
          { name: 'Security', icon: Shield, status: 'Protected', color: 'yellow' },
          { name: 'Monitoring', icon: Activity, status: 'Running', color: 'purple' }
        ].map((item) => (
          <Card key={item.name} className="bg-gray-800/50 border-gray-600">
            <CardContent className="p-4 text-center">
              <item.icon className={`w-8 h-8 mx-auto mb-2 text-${item.color}-400`} />
              <p className="text-sm font-medium">{item.name}</p>
              <p className={`text-xs text-${item.color}-400`}>{item.status}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Control Buttons */}
      <div className="grid grid-cols-3 gap-4">
        {[
          'System Restart', 'Network Scan', 'Security Check',
          'Performance Boost', 'Data Backup', 'Log Analysis',
          'API Monitor', 'Load Balance', 'Emergency Stop'
        ].map((action) => (
          <Button key={action} className="bg-yellow-600/20 hover:bg-yellow-600/40 border border-yellow-400/30 text-yellow-200">
            {action}
          </Button>
        ))}
      </div>
    </div>
  );
};

export default ControlPanelGrid;