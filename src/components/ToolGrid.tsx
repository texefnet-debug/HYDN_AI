// HYDN_TAGS: ["component","toolgrid","hydn"]
import React, { useState } from 'react';
import { Card } from './ui/card';
import { Button } from './ui/button';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Play from 'lucide-react/dist/esm/icons/play.js';
import Save from 'lucide-react/dist/esm/icons/save.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Link from 'lucide-react/dist/esm/icons/link.js';
import Maximize2 from 'lucide-react/dist/esm/icons/maximize-2.js';
import Minimize2 from 'lucide-react/dist/esm/icons/minimize-2.js';
import { SpiderWebConnector } from './SpiderWebConnector';

interface Tool {
  id: string;
  title: string;
  content: string;
  width: number;
  height: number;
  tabs: string[];
}

export const ToolGrid: React.FC = () => {
  const [tools, setTools] = useState<Tool[]>([
    { id: '1', title: 'Payment Processor', content: 'Stripe Integration', width: 300, height: 200, tabs: ['Stripe', 'PayPal', 'Square'] },
    { id: '2', title: 'API Manager', content: 'REST API Tools', width: 300, height: 200, tabs: ['GET', 'POST', 'PUT', 'DELETE'] },
    { id: '3', title: 'Database Tool', content: 'SQL Editor', width: 300, height: 200, tabs: ['Query', 'Schema', 'Backup'] },
    { id: '4', title: 'File Manager', content: 'Upload/Download', width: 300, height: 200, tabs: ['Upload', 'Download', 'Organize'] },
    { id: '5', title: 'Analytics', content: 'Data Visualization', width: 300, height: 200, tabs: ['Charts', 'Reports', 'Metrics'] },
    { id: '6', title: 'Security', content: 'Auth & Encryption', width: 300, height: 200, tabs: ['Auth', 'SSL', 'Firewall'] },
    { id: '7', title: 'Automation', content: 'Workflow Builder', width: 300, height: 200, tabs: ['Triggers', 'Actions', 'Conditions'] },
    { id: '8', title: 'Monitoring', content: 'System Health', width: 300, height: 200, tabs: ['Logs', 'Alerts', 'Performance'] }
  ]);

  const [activeTab, setActiveTab] = useState<{[key: string]: string}>({});
  const [showConnections, setShowConnections] = useState(true);

  const addTool = () => {
    const newTool: Tool = {
      id: Date.now().toString(),
      title: 'New Tool',
      content: 'Tool Content',
      width: 300,
      height: 200,
      tabs: ['Tab 1']
    };
    setTools([...tools, newTool]);
  };

  const addTabToTool = (toolId: string) => {
    setTools(tools.map(tool => 
      tool.id === toolId 
        ? { ...tool, tabs: [...tool.tabs, `Tab ${tool.tabs.length + 1}`] }
        : tool
    ));
  };

  const resizeTool = (id: string, width: number, height: number) => {
    setTools(tools.map(tool => 
      tool.id === id ? { ...tool, width, height } : tool
    ));
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900 p-6">
      {/* Main Add Button - Top Center */}
      <div className="flex justify-center mb-6">
        <Button 
          onClick={addTool}
          className="bg-green-600 hover:bg-green-700 text-white px-8 py-4 text-lg rounded-xl shadow-lg transform hover:scale-105 transition-all"
        >
          <Plus className="w-6 h-6 mr-2" />
          Add Tool
        </Button>
      </div>

      {/* Control Panel */}
      <div className="flex justify-center gap-4 mb-6">
        <Button className="bg-blue-600 hover:bg-blue-700">
          <Settings className="w-4 h-4 mr-2" />
          Customize
        </Button>
        <Button 
          onClick={() => setShowConnections(!showConnections)}
          className="bg-purple-600 hover:bg-purple-700"
        >
          <Link className="w-4 h-4 mr-2" />
          {showConnections ? 'Hide' : 'Show'} Connections
        </Button>
      </div>

      {/* Tools Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 relative z-10">
        {tools.map((tool) => (
          <Card 
            key={tool.id} 
            className="bg-gray-800/90 border-gray-700 shadow-xl backdrop-blur-sm hover:shadow-2xl transition-all duration-300 relative group"
            style={{ width: tool.width, height: tool.height }}
          >
            {/* Tool Header */}
            <div className="flex items-center justify-between p-3 border-b border-gray-700">
              <h3 className="text-white font-semibold">{tool.title}</h3>
              <div className="flex gap-1">
                <Button size="sm" variant="ghost" className="text-yellow-400 hover:bg-yellow-400/20">
                  <Settings className="w-3 h-3" />
                </Button>
                <Button size="sm" variant="ghost" className="text-green-400 hover:bg-green-400/20">
                  <Play className="w-3 h-3" />
                </Button>
                <Button size="sm" variant="ghost" className="text-blue-400 hover:bg-blue-400/20">
                  <Save className="w-3 h-3" />
                </Button>
                <Button size="sm" variant="ghost" className="text-red-400 hover:bg-red-400/20">
                  <Trash2 className="w-3 h-3" />
                </Button>
              </div>
            </div>

            {/* Tabs with Add Button */}
            <div className="flex items-center gap-1 p-2 border-b border-gray-700 bg-gray-900/50">
              {tool.tabs.map((tab, index) => (
                <div key={index} className="flex items-center">
                  <Button
                    size="sm"
                    variant={activeTab[tool.id] === tab ? "default" : "ghost"}
                    className="text-xs px-2 py-1"
                    onClick={() => setActiveTab({...activeTab, [tool.id]: tab})}
                  >
                    {tab}
                  </Button>
                  <Button 
                    size="sm" 
                    variant="ghost" 
                    className="text-yellow-400 hover:bg-yellow-400/20 ml-1"
                  >
                    <Settings className="w-2 h-2" />
                  </Button>
                </div>
              ))}
              <Button
                size="sm"
                onClick={() => addTabToTool(tool.id)}
                className="bg-green-600/20 hover:bg-green-600/40 text-green-400 ml-2"
              >
                <Plus className="w-3 h-3" />
              </Button>
            </div>

            {/* Tool Content */}
            <div className="p-4 text-gray-300 flex-1">
              {tool.content}
            </div>

            {/* Resize Handles */}
            <div 
              className="absolute bottom-0 right-0 w-4 h-4 bg-blue-500 cursor-se-resize opacity-0 group-hover:opacity-100 transition-opacity"
              onMouseDown={(e) => {
                const startX = e.clientX;
                const startY = e.clientY;
                const startWidth = tool.width;
                const startHeight = tool.height;
                
                const handleMouseMove = (e: MouseEvent) => {
                  const newWidth = Math.max(200, startWidth + (e.clientX - startX));
                  const newHeight = Math.max(150, startHeight + (e.clientY - startY));
                  resizeTool(tool.id, newWidth, newHeight);
                };
                
                const handleMouseUp = () => {
                  document.removeEventListener('mousemove', handleMouseMove);
                  document.removeEventListener('mouseup', handleMouseUp);
                };
                
                document.addEventListener('mousemove', handleMouseMove);
                document.addEventListener('mouseup', handleMouseUp);
              }}
            />
          </Card>
        ))}
      </div>

      {/* Spider Web Connections */}
      {showConnections && <SpiderWebConnector />}
    </div>
  );
};

export default ToolGrid;