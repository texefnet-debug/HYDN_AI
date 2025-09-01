// HYDN_TAGS: ["component","commandpanel","hydn"]
import React, { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Textarea } from './ui/textarea';

interface CommandPanelProps {
  selectedAgent: string;
  onSendCommand: (command: unknown) => void;
}

const CommandPanel: React.FC<CommandPanelProps> = ({ selectedAgent, onSendCommand }) => {
  const [commandType, setCommandType] = useState('');
  const [target, setTarget] = useState('');
  const [text, setText] = useState('');
  const [url, setUrl] = useState('');
  const [keywords, setKeywords] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const command = {
      agentId: selectedAgent,
      type: commandType,
      target,
      text,
      url,
      keywords: keywords.split(',').map(k => k.trim()).filter(Boolean)
    };
    onSendCommand(command);
    
    // Reset form
    setTarget('');
    setText('');
    setUrl('');
    setKeywords('');
  };

  return (
    <div className="bg-gray-800 rounded-lg p-6 border border-gray-700">
      <h3 className="text-white font-semibold mb-4">Send Command</h3>
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-gray-300 text-sm mb-2">Command Type</label>
          <Select value={commandType} onValueChange={setCommandType}>
            <SelectTrigger className="bg-gray-700 border-gray-600 text-white">
              <SelectValue placeholder="Select command type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="navigate">Navigate</SelectItem>
              <SelectItem value="click">Click</SelectItem>
              <SelectItem value="type">Type Text</SelectItem>
              <SelectItem value="search">Search</SelectItem>
              <SelectItem value="screenshot">Take Screenshot</SelectItem>
              <SelectItem value="extract">Extract Data</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {(commandType === 'navigate') && (
          <div>
            <label className="block text-gray-300 text-sm mb-2">URL</label>
            <Input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="https://example.com"
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>
        )}

        {(commandType === 'click' || commandType === 'type') && (
          <div>
            <label className="block text-gray-300 text-sm mb-2">Target Selector</label>
            <Input
              value={target}
              onChange={(e) => setTarget(e.target.value)}
              placeholder="CSS selector or element description"
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>
        )}

        {commandType === 'type' && (
          <div>
            <label className="block text-gray-300 text-sm mb-2">Text to Type</label>
            <Textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Enter text to type"
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>
        )}

        {commandType === 'search' && (
          <div>
            <label className="block text-gray-300 text-sm mb-2">Keywords (comma-separated)</label>
            <Input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="keyword1, keyword2, keyword3"
              className="bg-gray-700 border-gray-600 text-white"
            />
          </div>
        )}

        <Button
          type="submit"
          disabled={!commandType || !selectedAgent}
          className="w-full bg-blue-600 hover:bg-blue-700"
        >
          Send Command
        </Button>
      </form>
    </div>
  );
};

export { CommandPanel };
export default CommandPanel;