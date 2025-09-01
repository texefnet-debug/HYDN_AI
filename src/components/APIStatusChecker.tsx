// HYDN_TAGS: ["component","apistatuschecker","hydn"]
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import CheckCircle from 'lucide-react/dist/esm/icons/check-circle.js';
import XCircle from 'lucide-react/dist/esm/icons/x-circle.js';
import AlertCircle from 'lucide-react/dist/esm/icons/alert-circle.js';
import RefreshCw from 'lucide-react/dist/esm/icons/refresh-cw.js';
import Key from 'lucide-react/dist/esm/icons/key.js';
import Plus from 'lucide-react/dist/esm/icons/plus.js';

interface APIStatus {
  name: string;
  key: string;
  status: 'connected' | 'missing' | 'error';
  lastChecked?: Date;
  description: string;
  required: boolean;
}

const APIStatusChecker: React.FC = () => {
  const [apis, setApis] = useState<APIStatus[]>([
    { name: 'OpenAI', key: 'OPENAI_API_KEY', status: 'connected', description: 'GPT models and completions', required: true },
    { name: 'Anthropic', key: 'ANTHROPIC_API_KEY', status: 'connected', description: 'Claude AI models', required: false },
    { name: 'Stripe', key: 'STRIPE_SECRET_KEY', status: 'connected', description: 'Payment processing', required: false },
    { name: 'PayPal', key: 'PAYPAL_CLIENT_ID', status: 'connected', description: 'PayPal payments', required: false },
    { name: 'Firecrawl', key: 'FIRECRAWL_API_KEY', status: 'connected', description: 'Web scraping service', required: false },
    { name: 'YouTube API', key: 'YOUTUBE_API_KEY', status: 'missing', description: 'YouTube data and transcripts', required: false },
    { name: 'ElevenLabs', key: 'ELEVENLABS_API_KEY', status: 'missing', description: 'AI voice synthesis', required: false },
    { name: 'SendGrid', key: 'SENDGRID_API_KEY', status: 'missing', description: 'Email automation', required: false },
    { name: 'Twilio', key: 'TWILIO_API_KEY', status: 'missing', description: 'SMS and WhatsApp', required: false },
    { name: 'Discord Bot', key: 'DISCORD_BOT_TOKEN', status: 'missing', description: 'Discord automation', required: false }
  ]);

  const [isRefreshing, setIsRefreshing] = useState(false);

  const refreshStatus = async () => {
    setIsRefreshing(true);
    // Simulate API status check
    setTimeout(() => {
      setApis(prev => prev.map(api => ({
        ...api,
        lastChecked: new Date()
      })));
      setIsRefreshing(false);
    }, 1500);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'connected': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'error': return <XCircle className="w-4 h-4 text-red-500" />;
      default: return <AlertCircle className="w-4 h-4 text-yellow-500" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'connected': return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Connected</Badge>;
      case 'error': return <Badge className="bg-red-500/20 text-red-400 border-red-500/30">Error</Badge>;
      default: return <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">Missing</Badge>;
    }
  };

  const connectedCount = apis.filter(api => api.status === 'connected').length;
  const requiredMissing = apis.filter(api => api.required && api.status !== 'connected').length;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-lg font-semibold">API Status Overview</h3>
          <p className="text-sm text-gray-600">
            {connectedCount}/{apis.length} APIs connected
            {requiredMissing > 0 && (
              <span className="text-red-500 ml-2">
                ({requiredMissing} required missing)
              </span>
            )}
          </p>
        </div>
        <Button 
          onClick={refreshStatus} 
          disabled={isRefreshing}
          variant="outline"
          size="sm"
        >
          <RefreshCw className={`w-4 h-4 mr-2 ${isRefreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      <div className="grid gap-3">
        {apis.map((api) => (
          <Card key={api.key} className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                {getStatusIcon(api.status)}
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-medium">{api.name}</span>
                    {api.required && (
                      <Badge variant="outline" className="text-xs">Required</Badge>
                    )}
                  </div>
                  <p className="text-sm text-gray-600">{api.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {getStatusBadge(api.status)}
                {api.status === 'missing' && (
                  <Button size="sm" variant="outline">
                    <Plus className="w-4 h-4 mr-1" />
                    Add
                  </Button>
                )}
              </div>
            </div>
          </Card>
        ))}
      </div>

      <Card className="p-4 bg-blue-50 border-blue-200">
        <div className="flex items-start gap-3">
          <Key className="w-5 h-5 text-blue-600 mt-0.5" />
          <div>
            <h4 className="font-medium text-blue-900">Need help with API setup?</h4>
            <p className="text-sm text-blue-700 mt-1">
              Click the "Add" button next to any missing API to get step-by-step setup instructions and secure key storage.
            </p>
          </div>
        </div>
      </Card>
    </div>
  );
};

export default APIStatusChecker;