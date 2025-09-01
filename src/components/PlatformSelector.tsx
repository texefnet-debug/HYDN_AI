// HYDN_TAGS: ["component","platformselector","hydn"]
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import Apple from 'lucide-react/dist/esm/icons/apple.js';

interface PlatformSelectorProps {
  onPlatformChange: (platform: 'windows' | 'mac') => void;
  currentPlatform: 'windows' | 'mac';
}

export const PlatformSelector: React.FC<PlatformSelectorProps> = ({ 
  onPlatformChange, 
  currentPlatform 
}) => {
  const [detectedPlatform, setDetectedPlatform] = useState<'windows' | 'mac'>('windows');

  useEffect(() => {
    const platform = navigator.platform.toLowerCase();
    if (platform.includes('mac')) {
      setDetectedPlatform('mac');
    } else {
      setDetectedPlatform('windows');
    }
  }, []);

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant={currentPlatform === 'windows' ? 'default' : 'ghost'}
        onClick={() => onPlatformChange('windows')}
        className="relative overflow-hidden bg-gradient-to-br from-slate-700 to-slate-600 border border-slate-500/30 text-slate-200 hover:from-slate-600 hover:to-slate-500 transition-all duration-600 group"
        aria-label="Select Windows platform"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-300/20 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-1000"></div>
        <Monitor className="h-4 w-4 relative z-10" />
      </Button>
      <Button
        size="sm"
        variant={currentPlatform === 'mac' ? 'default' : 'ghost'}
        onClick={() => onPlatformChange('mac')}
        className="relative overflow-hidden bg-gradient-to-br from-slate-700 to-slate-600 border border-slate-500/30 text-slate-200 hover:from-slate-600 hover:to-slate-500 transition-all duration-600 group"
        aria-label="Select Mac platform"
      >
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-slate-300/20 to-transparent skew-x-12 -translate-x-full group-hover:translate-x-full transition-transform duration-800"></div>
        <Apple className="h-4 w-4 relative z-10" />
      </Button>
    </div>
  );
};

export default PlatformSelector;
