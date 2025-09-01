// HYDN_TAGS: ["component","toolbox","hydn"]
import React, { useState } from 'react';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Play from 'lucide-react/dist/esm/icons/play.js';
import Save from 'lucide-react/dist/esm/icons/save.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Maximize2 from 'lucide-react/dist/esm/icons/maximize-2.js';
import Minimize2 from 'lucide-react/dist/esm/icons/minimize-2.js';
import Link from 'lucide-react/dist/esm/icons/link.js';
import Code from 'lucide-react/dist/esm/icons/code.js';
import Wrench from 'lucide-react/dist/esm/icons/wrench.js';
import { Button } from './ui/button';
import { Card } from './ui/card';
import { Textarea } from './ui/textarea';

interface ToolBoxProps {
  id: number;
  expanded: boolean;
  onToggleExpanded: () => void;
  onDelete: () => void;
}

const ToolBox: React.FC<ToolBoxProps> = ({ id, expanded, onToggleExpanded, onDelete }) => {
  const [content, setContent] = useState('');
  const [width, setWidth] = useState(300);
  const [height, setHeight] = useState(200);
  const [isResizing, setIsResizing] = useState(false);

  const handleCustomizeTitle = async () => {
    const title = prompt('Enter new toolbox title (dev-only):', `Tool Box #${id}`);
    if (title) {
      console.log('ToolBox: new title ->', title);
    }
  };

  const handleRun = () => {
    console.log(`ToolBox ${id}: Run clicked`);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(`toolbox.${id}.content`, content);
      console.log(`ToolBox ${id}: content saved`);
    } catch (err) {
      console.warn('ToolBox save failed', err);
    }
  };

  const handleConnect = () => {
    const endpoint = prompt('Enter connect endpoint (dev-only):', 'https://example.com');
    if (endpoint) console.log(`ToolBox ${id}: connect -> ${endpoint}`);
  };

  const handleCodeMode = () => {
    alert('Switched to Code Mode (dev-only)');
  };

  const handleWidgetMode = () => {
    alert('Switched to Widget Mode (dev-only)');
  };

  const handleAdvanced = () => {
    const val = prompt('Advanced settings (json)');
    if (val) console.log('Advanced settings:', val);
  };

  const handleMouseDown = (e: React.MouseEvent, direction: string) => {
    e.preventDefault();
    setIsResizing(true);
    
    const startX = e.clientX;
    const startY = e.clientY;
    const startWidth = width;
    const startHeight = height;

    const handleMouseMove = (e: MouseEvent) => {
      if (direction.includes('right')) {
        setWidth(Math.max(200, startWidth + (e.clientX - startX)));
      }
      if (direction.includes('bottom')) {
        setHeight(Math.max(150, startHeight + (e.clientY - startY)));
      }
    };

    const handleMouseUp = () => {
      setIsResizing(false);
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };

    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
  };

  if (expanded) {
    return (
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
        <Card className="bg-slate-800 border-slate-700 p-6 w-4/5 h-4/5 flex flex-col">
          {/* Header with Customize Buttons */}
          <div className="flex justify-between items-center mb-4">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-bold text-white">Tool Box #{id}</h3>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-4 h-4 mr-2" />
                Customize Title
              </Button>
            </div>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" className="bg-green-600 hover:bg-green-700" onClick={handleRun}>
                <Play className="w-4 h-4 mr-2" />
                Run
              </Button>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-4 h-4" />
              </Button>
              
              <Button variant="outline" size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={handleSave}>
                <Save className="w-4 h-4 mr-2" />
                Save
              </Button>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-4 h-4" />
              </Button>

              <Button variant="outline" size="sm" onClick={handleConnect}>
                <Link className="w-4 h-4 mr-2" />
                Connect
              </Button>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-4 h-4" />
              </Button>

              <Button variant="destructive" size="sm" onClick={onDelete}>
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </Button>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-4 h-4" />
              </Button>

              <Button variant="outline" size="sm" onClick={onToggleExpanded}>
                <Minimize2 className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Tool/Widget Content Area */}
          <div className="flex-1 flex flex-col">
            <div className="flex items-center gap-2 mb-4">
              <h4 className="text-lg text-white">Tool/Widget Content</h4>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-4 h-4 mr-2" />
                Customize Content
              </Button>
            </div>
            <Textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter your tool/widget code or configuration here..."
              className="flex-1 bg-slate-900 border-slate-600 text-white font-mono"
            />
          </div>

          {/* Footer with More Customize Options */}
          <div className="flex justify-between items-center mt-4 pt-4 border-t border-slate-600">
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={handleCodeMode}>
                <Code className="w-4 h-4 mr-2" />
                Code Mode
              </Button>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-4 h-4" />
              </Button>

              <Button variant="outline" size="sm" onClick={handleWidgetMode}>
                <Wrench className="w-4 h-4 mr-2" />
                Widget Mode
              </Button>
              <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
            <Button variant="outline" size="sm" className="bg-purple-600 hover:bg-purple-700" onClick={handleAdvanced}>
              <Settings className="w-4 h-4 mr-2" />
              Advanced Settings
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  return (
    <div 
      className="relative"
      style={{ width: `${width}px`, height: `${height}px` }}
    >
      <Card className="w-full h-full bg-slate-800/50 border-slate-600 border-dashed hover:bg-slate-700/50 transition-colors cursor-pointer group relative overflow-hidden">
        {/* Header with Customize Button */}
        <div className="flex justify-between items-center p-3 border-b border-slate-600">
          <div className="flex items-center gap-2">
            <span className="text-sm text-slate-400">Tool #{id}</span>
            <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
              <Settings className="w-3 h-3" />
            </Button>
          </div>
        </div>

        {/* Main Content Area */}
        <div className="flex-1 flex items-center justify-center p-6" onClick={onToggleExpanded}>
          <div className="text-center">
            <Plus className="w-16 h-16 text-slate-400 group-hover:text-white mx-auto mb-4" />
            <p className="text-slate-400 group-hover:text-white font-semibold">Add Tool/Widget</p>
          </div>
        </div>

        {/* Action Buttons with Customize */}
        <div className="absolute bottom-2 right-2 flex gap-1">
          <Button variant="outline" size="sm" onClick={onToggleExpanded}>
            <Maximize2 className="w-3 h-3" />
          </Button>
          <Button variant="outline" size="sm" className="bg-yellow-500 hover:bg-yellow-600 text-black">
            <Settings className="w-3 h-3" />
          </Button>
        </div>

        {/* Resize Handles */}
        <div
          className="absolute bottom-0 right-0 w-4 h-4 cursor-se-resize bg-slate-600 hover:bg-slate-500"
          onMouseDown={(e) => handleMouseDown(e, 'bottom-right')}
        />
        <div
          className="absolute bottom-0 right-2 w-4 h-2 cursor-s-resize bg-slate-600 hover:bg-slate-500"
          onMouseDown={(e) => handleMouseDown(e, 'bottom')}
        />
        <div
          className="absolute bottom-2 right-0 w-2 h-4 cursor-e-resize bg-slate-600 hover:bg-slate-500"
          onMouseDown={(e) => handleMouseDown(e, 'right')}
        />
      </Card>
    </div>
  );
};

export default ToolBox;