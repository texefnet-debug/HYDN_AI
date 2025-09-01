// HYDN_TAGS: ["component","agentcreationdialog","hydn"]
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from './ui/dialog';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Textarea } from './ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import User from 'lucide-react/dist/esm/icons/user.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';

type AgentData = {
  firstName: string
  lastName: string
  birthday: string
  description: string
  yamlConfig: string
  jsonConfig: string
  name: string
}

interface AgentCreationDialogProps {
  onCreateAgent: (agentData: AgentData) => void;
}

const AgentCreationDialog: React.FC<AgentCreationDialogProps> = ({ onCreateAgent }) => {
  const [open, setOpen] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [birthday, setBirthday] = useState('');
  const [description, setDescription] = useState('');
  const [yamlConfig, setYamlConfig] = useState(`name: "{{firstName}} {{lastName}}"
model: "gpt-4"
temperature: 0.7
max_tokens: 2048
threads: 8
performance_level: "maximum"
capabilities:
  - web_browsing
  - code_execution
  - file_operations
  - social_media_management`);
  
  const [jsonConfig, setJsonConfig] = useState(`{
  "name": "{{firstName}} {{lastName}}",
  "model": "gpt-4",
  "temperature": 0.7,
  "max_tokens": 2048,
  "threads": 8,
  "performance_level": "maximum",
  "capabilities": [
    "web_browsing",
    "code_execution",
    "file_operations",
    "social_media_management"
  ],
  "stealth_mode": false
}`);

  const handleCreate = () => {
    const agentData: AgentData = {
      firstName,
      lastName,
      birthday,
      description,
      yamlConfig,
      jsonConfig,
      name: `${firstName} ${lastName}`.trim() || `Agent ${Date.now()}`
    };
    onCreateAgent(agentData);
    setOpen(false);
    // Reset form
    setFirstName('');
    setLastName('');
    setBirthday('');
    setDescription('');
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button 
          size="sm"
          className="bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-500 hover:from-cyan-600 hover:via-purple-700 hover:to-pink-600 text-white border-0"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Agent
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <User className="w-5 h-5" />
            Create Human Agent
          </DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="identity" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="identity">Human Identity</TabsTrigger>
            <TabsTrigger value="config">Configuration</TabsTrigger>
          </TabsList>
          
          <TabsContent value="identity" className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="firstName">First Name</Label>
                <Input
                  id="firstName"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder="John"
                />
              </div>
              <div>
                <Label htmlFor="lastName">Last Name</Label>
                <Input
                  id="lastName"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder="Smith"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="birthday">Birthday</Label>
              <Input
                id="birthday"
                type="date"
                value={birthday}
                onChange={(e) => setBirthday(e.target.value)}
              />
            </div>
            
            <div>
              <Label htmlFor="description">Description (Optional)</Label>
              <Textarea
                id="description"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Professional background, skills, personality traits..."
                rows={3}
              />
            </div>
          </TabsContent>
          
          <TabsContent value="config" className="space-y-4">
            <Tabs defaultValue="yaml" className="w-full">
              <TabsList>
                <TabsTrigger value="yaml">YAML Config</TabsTrigger>
                <TabsTrigger value="json">JSON Config</TabsTrigger>
              </TabsList>
              
              <TabsContent value="yaml">
                <div>
                  <Label>YAML Configuration</Label>
                  <Textarea
                    value={yamlConfig}
                    onChange={(e) => setYamlConfig(e.target.value)}
                    rows={12}
                    className="font-mono text-sm"
                  />
                </div>
              </TabsContent>
              
              <TabsContent value="json">
                <div>
                  <Label>JSON Configuration</Label>
                  <Textarea
                    value={jsonConfig}
                    onChange={(e) => setJsonConfig(e.target.value)}
                    rows={12}
                    className="font-mono text-sm"
                  />
                </div>
              </TabsContent>
            </Tabs>
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={handleCreate}
            className="bg-gradient-to-r from-cyan-500 via-purple-600 to-pink-500 hover:from-cyan-600 hover:via-purple-700 hover:to-pink-600"
          >
            Create Agent
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default AgentCreationDialog;
