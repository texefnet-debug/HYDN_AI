// HYDN_TAGS: ["component","modelselector","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import Brain from 'lucide-react/dist/esm/icons/brain.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign.js';
import Clock from 'lucide-react/dist/esm/icons/clock.js';

interface Model {
  id: string;
  name: string;
  provider: string;
  speed: 'fast' | 'medium' | 'slow';
  cost: 'low' | 'medium' | 'high';
  capabilities: string[];
}

const ModelSelector: React.FC<{ onModelSelect: (model: Model) => void }> = ({ onModelSelect }) => {
  const [selectedModel, setSelectedModel] = useState<string>('');

  const models: Model[] = [
    {
      id: 'gpt-4-turbo',
      name: 'GPT-4 Turbo',
      provider: 'OpenAI',
      speed: 'fast',
      cost: 'high',
      capabilities: ['Text', 'Code', 'Analysis', 'Vision']
    },
    {
      id: 'gpt-3.5-turbo',
      name: 'GPT-3.5 Turbo',
      provider: 'OpenAI',
      speed: 'fast',
      cost: 'low',
      capabilities: ['Text', 'Code', 'Chat']
    },
    {
      id: 'claude-3-opus',
      name: 'Claude 3 Opus',
      provider: 'Anthropic',
      speed: 'medium',
      cost: 'high',
      capabilities: ['Text', 'Analysis', 'Code', 'Reasoning']
    },
    {
      id: 'claude-3-sonnet',
      name: 'Claude 3 Sonnet',
      provider: 'Anthropic',
      speed: 'fast',
      cost: 'medium',
      capabilities: ['Text', 'Code', 'Analysis']
    },
    {
      id: 'gemini-pro',
      name: 'Gemini Pro',
      provider: 'Google',
      speed: 'fast',
      cost: 'medium',
      capabilities: ['Text', 'Code', 'Multimodal']
    },
    {
      id: 'cohere-command',
      name: 'Command R+',
      provider: 'Cohere',
      speed: 'fast',
      cost: 'low',
      capabilities: ['Text', 'RAG', 'Tool Use']
    }
  ];

  const handleModelChange = (modelId: string) => {
    setSelectedModel(modelId);
    const model = models.find(m => m.id === modelId);
    if (model) {
      onModelSelect(model);
    }
  };

  const getSpeedColor = (speed: string) => {
    switch (speed) {
      case 'fast': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'slow': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const getCostColor = (cost: string) => {
    switch (cost) {
      case 'low': return 'bg-green-100 text-green-800';
      case 'medium': return 'bg-yellow-100 text-yellow-800';
      case 'high': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Brain className="w-5 h-5" />
          AI Model Selection
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Select value={selectedModel} onValueChange={handleModelChange}>
          <SelectTrigger>
            <SelectValue placeholder="Select an AI model" />
          </SelectTrigger>
          <SelectContent>
            {models.map(model => (
              <SelectItem key={model.id} value={model.id}>
                <div className="flex items-center justify-between w-full">
                  <span>{model.name}</span>
                  <Badge variant="outline">{model.provider}</Badge>
                </div>
              </SelectItem>
            ))}
            <SelectItem value="custom-format">
              <div className="flex items-center justify-between w-full">
                <span>Custom Format (Not Listed)</span>
                <Badge variant="outline" className="bg-purple-100 text-purple-800">Custom</Badge>
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        {selectedModel && (
          <div className="space-y-4">
            {(() => {
              const model = models.find(m => m.id === selectedModel);
              if (!model) return null;
              
              return (
                <div className="p-4 border rounded-lg space-y-3">
                  <div className="flex items-center justify-between">
                    <h3 className="font-semibold">{model.name}</h3>
                    <Badge>{model.provider}</Badge>
                  </div>
                  
                  <div className="flex items-center gap-4">
                    <div className="flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      <Badge className={getSpeedColor(model.speed)}>
                        {model.speed} speed
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <DollarSign className="w-4 h-4" />
                      <Badge className={getCostColor(model.cost)}>
                        {model.cost} cost
                      </Badge>
                    </div>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium mb-2">Capabilities:</p>
                    <div className="flex flex-wrap gap-2">
                      {model.capabilities.map(cap => (
                        <Badge key={cap} variant="secondary">{cap}</Badge>
                      ))}
                    </div>
                  </div>
                </div>
              );
            })()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

export default ModelSelector;