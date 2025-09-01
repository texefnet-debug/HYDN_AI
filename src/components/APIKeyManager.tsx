// HYDN_TAGS: ["component","apikeymanager","hydn"]
import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import Eye from 'lucide-react/dist/esm/icons/eye.js';
import EyeOff from 'lucide-react/dist/esm/icons/eye-off.js';
import Key from 'lucide-react/dist/esm/icons/key.js';
import Save from 'lucide-react/dist/esm/icons/save.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import { Alert, AlertDescription } from './ui/alert';

interface APIKey {
  id: string;
  name: string;
  key: string;
  provider: string;
  isActive: boolean;
}

const APIKeyManager: React.FC = () => {
  const [apiKeys, setApiKeys] = useState<APIKey[]>([]);
  const [showKeys, setShowKeys] = useState<{[key: string]: boolean}>({});
  const [newKey, setNewKey] = useState({ name: '', key: '', provider: 'openai' });
  const [message, setMessage] = useState('');

  const providers = [
    { value: 'openai', label: 'OpenAI GPT' },
    { value: 'anthropic', label: 'Anthropic Claude' },
    { value: 'google', label: 'Google Gemini' },
    { value: 'cohere', label: 'Cohere' },
    { value: 'huggingface', label: 'Hugging Face' }
  ];

  useEffect(() => {
    loadAPIKeys();
  }, []);

  const loadAPIKeys = () => {
    const stored = localStorage.getItem('ai_api_keys');
    if (stored) {
      setApiKeys(JSON.parse(stored));
    }
  };

  const saveAPIKeys = (keys: APIKey[]) => {
    localStorage.setItem('ai_api_keys', JSON.stringify(keys));
    setApiKeys(keys);
  };

  const addAPIKey = () => {
    if (!newKey.name || !newKey.key) {
      setMessage('Please fill in all fields');
      return;
    }

    const key: APIKey = {
      id: Date.now().toString(),
      name: newKey.name,
      key: newKey.key,
      provider: newKey.provider,
      isActive: true
    };

    const updated = [...apiKeys, key];
    saveAPIKeys(updated);
    setNewKey({ name: '', key: '', provider: 'openai' });
    setMessage('API key added successfully');
    setTimeout(() => setMessage(''), 3000);
  };

  const deleteAPIKey = (id: string) => {
    const updated = apiKeys.filter(k => k.id !== id);
    saveAPIKeys(updated);
    setMessage('API key deleted');
    setTimeout(() => setMessage(''), 3000);
  };

  const toggleKeyVisibility = (id: string) => {
    setShowKeys(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const toggleKeyStatus = (id: string) => {
    const updated = apiKeys.map(k => 
      k.id === id ? { ...k, isActive: !k.isActive } : k
    );
    saveAPIKeys(updated);
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Key className="w-5 h-5" />
            AI API Key Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {message && (
            <Alert>
              <AlertDescription>{message}</AlertDescription>
            </Alert>
          )}

          {/* Add New API Key */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 border rounded-lg">
            <Input
              placeholder="Key Name"
              value={newKey.name}
              onChange={(e) => setNewKey(prev => ({ ...prev, name: e.target.value }))}
            />
            <select 
              className="px-3 py-2 border rounded-md"
              value={newKey.provider}
              onChange={(e) => setNewKey(prev => ({ ...prev, provider: e.target.value }))}
            >
              {providers.map(p => (
                <option key={p.value} value={p.value}>{p.label}</option>
              ))}
            </select>
            <Input
              type="password"
              placeholder="API Key"
              value={newKey.key}
              onChange={(e) => setNewKey(prev => ({ ...prev, key: e.target.value }))}
            />
            <Button onClick={addAPIKey} className="flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Add Key
            </Button>
          </div>

          {/* API Keys List */}
          <div className="space-y-3">
            {apiKeys.map(key => (
              <div key={key.id} className="flex items-center justify-between p-4 border rounded-lg">
                <div className="flex items-center gap-3">
                  <Badge variant={key.isActive ? "default" : "secondary"}>
                    {providers.find(p => p.value === key.provider)?.label}
                  </Badge>
                  <span className="font-medium">{key.name}</span>
                  <div className="flex items-center gap-2">
                    <Input
                      type={showKeys[key.id] ? "text" : "password"}
                      value={key.key}
                      readOnly
                      className="w-64"
                    />
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => toggleKeyVisibility(key.id)}
                    >
                      {showKeys[key.id] ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </Button>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant={key.isActive ? "default" : "outline"}
                    size="sm"
                    onClick={() => toggleKeyStatus(key.id)}
                  >
                    {key.isActive ? 'Active' : 'Inactive'}
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => deleteAPIKey(key.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {apiKeys.length === 0 && (
            <div className="text-center py-8 text-gray-500">
              No API keys configured. Add your first AI API key above.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default APIKeyManager;