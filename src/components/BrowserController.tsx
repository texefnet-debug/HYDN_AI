// HYDN_TAGS: ["component","browsercontroller","hydn"]
import React, { useState, useEffect } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { getSupabase } from '@/lib/supabase';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import MousePointer from 'lucide-react/dist/esm/icons/mouse-pointer.js';
import Keyboard from 'lucide-react/dist/esm/icons/keyboard.js';
import Camera from 'lucide-react/dist/esm/icons/camera.js';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw.js';
import ArrowLeft from 'lucide-react/dist/esm/icons/arrow-left.js';
import ArrowRight from 'lucide-react/dist/esm/icons/arrow-right.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';

interface BrowserControllerProps {
  agentId?: string;
  onLog?: (message: string) => void;
}
interface BrowserSession {
  sessionId: string;
  status: 'idle' | 'launching' | 'running' | 'error';
  currentUrl?: string;
  title?: string;
}

const BrowserController: React.FC<BrowserControllerProps> = ({ agentId = 'default', onLog }) => {
  const [session, setSession] = useState<BrowserSession>({
    sessionId: '',
    status: 'idle'
  });
  const [url, setUrl] = useState('https://famous.ai/login');
  const [selector, setSelector] = useState('');
  const [text, setText] = useState('');
  const [logs, setLogs] = useState<string[]>([]);
  const [screenshot, setScreenshot] = useState<string>('');

  const addLog = (message: string) => {
    const logMessage = `${new Date().toLocaleTimeString()}: ${message}`;
    setLogs(prev => [...prev, logMessage]);
    if (onLog) onLog(logMessage);
  };

  const launchBrowser = async () => {
    setSession(prev => ({ ...prev, status: 'launching' }));
    addLog('Launching browser...');

    try {
  const supabaseClient = await getSupabase();
  const { data, error } = await supabaseClient.functions.invoke('browser-automation', {
        body: { action: 'launch' }
      });

      if (error) throw error;

      setSession({
        sessionId: data.sessionId,
        status: 'running'
      });
      addLog('✅ Browser launched successfully');
    } catch (error) {
      setSession(prev => ({ ...prev, status: 'error' }));
      addLog(`❌ Error: ${error.message}`);
    }
  };

  const navigateToUrl = async () => {
    if (!url || session.status !== 'running') return;

    addLog(`Yes king! Navigating to ${url}...`);

    try {
  const supabaseClient = await getSupabase();
  const { data, error } = await supabaseClient.functions.invoke('browser-automation', {
        body: { action: 'navigate', url }
      });

      if (error) throw error;

      setSession(prev => ({
        ...prev,
        currentUrl: data.url,
        title: data.title
      }));
      
      addLog(data.message || `✅ Successfully navigated to ${url}`);
      
      // If we got real content, show it
      if (data.content) {
        addLog(`📄 Page loaded with ${data.content.length} characters of content`);
      }
      
      // If we got a screenshot, show it
      if (data.screenshot) {
        setScreenshot(data.screenshot);
        addLog('📸 Page screenshot captured automatically');
      }
      
    } catch (error) {
      addLog(`❌ Navigation error: ${error.message}`);
    }
  };

  const clickElement = async () => {
    if (!selector || session.status !== 'running') return;

    addLog(`Clicking element: ${selector}...`);

    try {
  const supabaseClient = await getSupabase();
  const { data, error } = await supabaseClient.functions.invoke('browser-automation', {
        body: { action: 'click', selector }
      });

      if (error) throw error;

      addLog(`✅ Clicked: ${selector}`);
    } catch (error) {
      addLog(`❌ Click error: ${error.message}`);
    }
  };

  const typeText = async () => {
    if (!selector || !text || session.status !== 'running') return;

    addLog(`Typing "${text}" into ${selector}...`);

    try {
  const supabaseClient = await getSupabase();
  const { data, error } = await supabaseClient.functions.invoke('browser-automation', {
        body: { action: 'type', selector, text }
      });

      if (error) throw error;

      addLog(`✅ Typed text into: ${selector}`);
    } catch (error) {
      addLog(`❌ Type error: ${error.message}`);
    }
  };

  const takeScreenshot = async () => {
    if (session.status !== 'running') return;

    addLog('Taking screenshot...');

    try {
  const supabaseClient = await getSupabase();
  const { data, error } = await supabaseClient.functions.invoke('browser-automation', {
        body: { action: 'screenshot' }
      });

      if (error) throw error;

      setScreenshot(data.screenshot);
      addLog('✅ Screenshot captured');
    } catch (error) {
      addLog(`❌ Screenshot error: ${error.message}`);
    }
  };

  const getStatusColor = () => {
    switch (session.status) {
      case 'running': return 'bg-green-500';
      case 'launching': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      {/* Browser Status */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Globe className="w-5 h-5" />
              Browser Controller
            </CardTitle>
            <Badge variant="outline" className="flex items-center gap-2">
              <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
              {session.status}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          {session.status === 'idle' ? (
            <Button onClick={launchBrowser} className="w-full">
              Launch Browser
            </Button>
          ) : (
            <div className="space-y-4">
              {session.currentUrl && (
                <div className="text-sm text-gray-600">
                  <strong>Current URL:</strong> {session.currentUrl}
                </div>
              )}
              
              {/* Navigation */}
              <div className="flex gap-2">
                <Input
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="Enter URL to navigate..."
                  className="flex-1"
                />
                <Button onClick={navigateToUrl} disabled={session.status !== 'running'}>
                  Go
                </Button>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Controls */}
      {session.status === 'running' && (
        <Card>
          <CardHeader>
            <CardTitle>Browser Actions</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Element Interaction */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Input
                  value={selector}
                  onChange={(e) => setSelector(e.target.value)}
                  placeholder="CSS selector (e.g., #login-button)"
                />
              </div>
              <div>
                <Input
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Text to type (optional)"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 flex-wrap">
              <Button onClick={clickElement} disabled={!selector} size="sm">
                <MousePointer className="w-4 h-4 mr-2" />
                Click
              </Button>
              <Button onClick={typeText} disabled={!selector || !text} size="sm">
                <Keyboard className="w-4 h-4 mr-2" />
                Type
              </Button>
              <Button onClick={takeScreenshot} size="sm">
                <Camera className="w-4 h-4 mr-2" />
                Screenshot
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Screenshot */}
      {screenshot && (
        <Card>
          <CardHeader>
            <CardTitle>Screenshot</CardTitle>
          </CardHeader>
          <CardContent>
            <img src={screenshot} alt="Browser screenshot" className="w-full border rounded" />
          </CardContent>
        </Card>
      )}

      {/* Logs */}
      <Card>
        <CardHeader>
          <CardTitle>Activity Log</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="bg-black text-green-400 p-4 rounded font-mono text-sm h-64 overflow-y-auto">
            {logs.map((log, index) => (
              <div key={index}>{log}</div>
            ))}
            {logs.length === 0 && (
              <div className="text-gray-500">No activity yet...</div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default BrowserController;