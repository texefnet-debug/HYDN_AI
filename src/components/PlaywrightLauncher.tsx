// HYDN_TAGS: ["component","playwrightlauncher","hydn"]
import React, { useState } from 'react';
import { Button } from './ui/button';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

type LaunchConfig = { browser: string; headless: boolean; viewport: { width: number; height: number } }
interface PlaywrightLauncherProps {
  onLaunch: (config: LaunchConfig) => void;
  isLaunched: boolean;
  status: 'idle' | 'launching' | 'running' | 'error';
}

const PlaywrightLauncher: React.FC<PlaywrightLauncherProps> = ({
  onLaunch,
  isLaunched,
  status
}) => {
  const [selectedBrowser, setSelectedBrowser] = useState('chromium');
  const [headless, setHeadless] = useState(false);

  const handleLaunch = () => {
    onLaunch({
      browser: selectedBrowser,
      headless,
      viewport: { width: 1280, height: 720 }
    });
  };

  const getStatusColor = () => {
    switch (status) {
      case 'running': return 'bg-green-500';
      case 'launching': return 'bg-yellow-500';
      case 'error': return 'bg-red-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusText = () => {
    switch (status) {
      case 'running': return 'Running';
      case 'launching': return 'Starting...';
      case 'error': return 'Error';
      default: return 'Ready';
    }
  };

  return (
    <Card className="bg-gray-800 border-gray-700">
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle className="text-white">Playwright Browser</CardTitle>
          <Badge variant="outline" className="flex items-center gap-2">
            <div className={`w-2 h-2 rounded-full ${getStatusColor()}`}></div>
            {getStatusText()}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {!isLaunched ? (
          <>
            <div>
              <label className="text-sm text-gray-300 mb-2 block">Browser</label>
              <select 
                value={selectedBrowser}
                onChange={(e) => setSelectedBrowser(e.target.value)}
                className="w-full bg-gray-700 text-white p-2 rounded border border-gray-600"
              >
                <option value="chromium">Chromium</option>
                <option value="firefox">Firefox</option>
                <option value="webkit">WebKit</option>
              </select>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="checkbox"
                id="headless"
                checked={headless}
                onChange={(e) => setHeadless(e.target.checked)}
                className="rounded"
              />
              <label htmlFor="headless" className="text-sm text-gray-300">
                Run in headless mode
              </label>
            </div>
            <Button 
              onClick={handleLaunch}
              disabled={status === 'launching'}
              className="w-full bg-blue-600 hover:bg-blue-700"
            >
              {status === 'launching' ? 'Launching...' : 'Launch Browser'}
            </Button>
          </>
        ) : (
          <div className="text-center py-4">
            <div className="text-green-400 mb-2">✓ Browser is running</div>
            <p className="text-gray-300 text-sm">
              Ready to navigate and interact with web pages
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default PlaywrightLauncher;
