// HYDN_TAGS: ["component","humanagentcreator","hydn"]
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import User from 'lucide-react/dist/esm/icons/user.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import FileText from 'lucide-react/dist/esm/icons/file-text.js';
import Code from 'lucide-react/dist/esm/icons/code.js';

interface HumanIdentity {
  firstName: string;
  lastName: string;
  age: number;
  birthday: string;
  occupation: string;
  location: string;
  bio: string;
  interests: string[];
  socialMediaHandle: string;
}

interface AgentConfig {
  performanceLevel: 'stealth' | 'balanced' | 'maximum';
  yamlConfig: string;
  jsonConfig: string;
}

export const HumanAgentCreator: React.FC<{ onAgentCreated: () => void }> = ({ onAgentCreated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [identity, setIdentity] = useState<HumanIdentity>({
    firstName: '',
    lastName: '',
    age: 25,
    birthday: '',
    occupation: '',
    location: '',
    bio: '',
    interests: [],
    socialMediaHandle: ''
  });
  
  const [config, setConfig] = useState<AgentConfig>({
    performanceLevel: 'balanced',
    yamlConfig: `# HYDN AI Agent Configuration
agent:
  name: "{{firstName}} {{lastName}}"
  performance: "{{performanceLevel}}"
  capabilities:
    - web_browsing
    - social_media
    - content_creation
  stealth_mode: {{stealthMode}}
  max_threads: {{maxThreads}}`,
    jsonConfig: `{
  "agent": {
    "name": "{{firstName}} {{lastName}}",
    "performance": "{{performanceLevel}}",
    "capabilities": ["web_browsing", "social_media", "content_creation"],
    "stealth_mode": {{stealthMode}},
    "max_threads": {{maxThreads}}
  }
}`
  });

  const generateRandomIdentity = () => {
    const firstNames = ['Alex', 'Jordan', 'Casey', 'Riley', 'Morgan', 'Taylor', 'Jamie', 'Avery', 'Quinn', 'Sage'];
    const lastNames = ['Smith', 'Johnson', 'Williams', 'Brown', 'Jones', 'Garcia', 'Miller', 'Davis', 'Rodriguez', 'Martinez'];
    const occupations = ['Marketing Specialist', 'Software Developer', 'Content Creator', 'Data Analyst', 'Project Manager', 'Designer', 'Consultant', 'Writer', 'Researcher', 'Entrepreneur'];
    const locations = ['New York, NY', 'Los Angeles, CA', 'Chicago, IL', 'Houston, TX', 'Phoenix, AZ', 'Philadelphia, PA', 'San Antonio, TX', 'San Diego, CA', 'Dallas, TX', 'San Jose, CA'];
    
    const firstName = firstNames[Math.floor(Math.random() * firstNames.length)];
    const lastName = lastNames[Math.floor(Math.random() * lastNames.length)];
    const age = Math.floor(Math.random() * 30) + 22;
    const year = new Date().getFullYear() - age;
    const month = Math.floor(Math.random() * 12) + 1;
    const day = Math.floor(Math.random() * 28) + 1;
    
    setIdentity({
      firstName,
      lastName,
      age,
      birthday: `${year}-${month.toString().padStart(2, '0')}-${day.toString().padStart(2, '0')}`,
      occupation: occupations[Math.floor(Math.random() * occupations.length)],
      location: locations[Math.floor(Math.random() * locations.length)],
      bio: `Passionate ${occupations[Math.floor(Math.random() * occupations.length)].toLowerCase()} with ${age - 18} years of experience. Love connecting with people and exploring new technologies.`,
      interests: ['Technology', 'Travel', 'Photography', 'Music', 'Fitness'].slice(0, Math.floor(Math.random() * 3) + 2),
      socialMediaHandle: `@${firstName.toLowerCase()}${lastName.toLowerCase()}${Math.floor(Math.random() * 999)}`
    });
  };

  const createAgent = async () => {
    const maxThreads = config.performanceLevel === 'maximum' ? 16 : config.performanceLevel === 'balanced' ? 8 : 4;
    const stealthMode = config.performanceLevel === 'stealth';
    
    const processedYaml = config.yamlConfig
      .replace(/{{firstName}}/g, identity.firstName)
      .replace(/{{lastName}}/g, identity.lastName)
      .replace(/{{performanceLevel}}/g, config.performanceLevel)
      .replace(/{{stealthMode}}/g, stealthMode.toString())
      .replace(/{{maxThreads}}/g, maxThreads.toString());
    
    const processedJson = config.jsonConfig
      .replace(/{{firstName}}/g, identity.firstName)
      .replace(/{{lastName}}/g, identity.lastName)
      .replace(/{{performanceLevel}}/g, config.performanceLevel)
      .replace(/{{stealthMode}}/g, stealthMode.toString())
      .replace(/{{maxThreads}}/g, maxThreads.toString());

    const { getSupabase } = await import('@/lib/supabase');
    const supabaseClient = await getSupabase();
    const { data, error } = await supabaseClient
      .from('agents')
      .insert([{
        name: `${identity.firstName} ${identity.lastName}`,
        description: identity.bio,
        platform: 'both',
        capabilities: ['social_media', 'web_browsing', 'content_creation'],
        status: 'active',
        human_identity: identity,
        yaml_config: processedYaml,
        json_config: processedJson,
        performance_level: config.performanceLevel
      }]);

    if (!error) {
      onAgentCreated();
      setIsOpen(false);
      setIdentity({
        firstName: '', lastName: '', age: 25, birthday: '', occupation: '', location: '', bio: '', interests: [], socialMediaHandle: ''
      });
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button className="flex items-center gap-2 bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-600 hover:via-purple-600 hover:to-pink-600">
          <Plus className="h-4 w-4" />
          Create Human Agent
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-transparent bg-gradient-to-r from-cyan-400 via-purple-500 to-pink-500 bg-clip-text">
            Create HYDN AI Human Agent
          </DialogTitle>
        </DialogHeader>
        
        <Tabs defaultValue="identity" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="identity" className="flex items-center gap-2">
              <User className="w-4 h-4" />
              Identity
            </TabsTrigger>
            <TabsTrigger value="yaml" className="flex items-center gap-2">
              <FileText className="w-4 h-4" />
              YAML Config
            </TabsTrigger>
            <TabsTrigger value="json" className="flex items-center gap-2">
              <Code className="w-4 h-4" />
              JSON Config
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="identity" className="space-y-4">
            <div className="flex justify-between items-center">
              <h3 className="text-lg font-semibold">Human Identity</h3>
              <Button onClick={generateRandomIdentity} variant="outline">
                Generate Random Identity
              </Button>
            </div>
            
            <div className="grid grid-cols-2 gap-4">
              <Input
                placeholder="First Name"
                value={identity.firstName}
                onChange={(e) => setIdentity({...identity, firstName: e.target.value})}
              />
              <Input
                placeholder="Last Name"
                value={identity.lastName}
                onChange={(e) => setIdentity({...identity, lastName: e.target.value})}
              />
              <Input
                type="number"
                placeholder="Age"
                value={identity.age}
                onChange={(e) => setIdentity({...identity, age: parseInt(e.target.value) || 25})}
              />
              <Input
                type="date"
                placeholder="Birthday"
                value={identity.birthday}
                onChange={(e) => setIdentity({...identity, birthday: e.target.value})}
              />
              <Input
                placeholder="Occupation"
                value={identity.occupation}
                onChange={(e) => setIdentity({...identity, occupation: e.target.value})}
              />
              <Input
                placeholder="Location"
                value={identity.location}
                onChange={(e) => setIdentity({...identity, location: e.target.value})}
              />
            </div>
            
            <Textarea
              placeholder="Bio/Description"
              value={identity.bio}
              onChange={(e) => setIdentity({...identity, bio: e.target.value})}
              rows={3}
            />
            
            <Input
              placeholder="Social Media Handle"
              value={identity.socialMediaHandle}
              onChange={(e) => setIdentity({...identity, socialMediaHandle: e.target.value})}
            />
            
            <div>
              <label className="block text-sm font-medium mb-2">Performance Level</label>
              <Select value={config.performanceLevel} onValueChange={(value: string) => setConfig({...config, performanceLevel: value as AgentConfig['performanceLevel']})}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stealth">Stealth Mode (4 threads, low profile)</SelectItem>
                  <SelectItem value="balanced">Balanced (8 threads, moderate performance)</SelectItem>
                  <SelectItem value="maximum">Maximum Performance (16 threads, high speed)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </TabsContent>
          
          <TabsContent value="yaml" className="space-y-4">
            <h3 className="text-lg font-semibold">YAML Configuration</h3>
            <Textarea
              value={config.yamlConfig}
              onChange={(e) => setConfig({...config, yamlConfig: e.target.value})}
              rows={15}
              className="font-mono text-sm"
            />
          </TabsContent>
          
          <TabsContent value="json" className="space-y-4">
            <h3 className="text-lg font-semibold">JSON Configuration</h3>
            <Textarea
              value={config.jsonConfig}
              onChange={(e) => setConfig({...config, jsonConfig: e.target.value})}
              rows={15}
              className="font-mono text-sm"
            />
          </TabsContent>
        </Tabs>
        
        <div className="flex justify-end gap-2 pt-4">
          <Button variant="outline" onClick={() => setIsOpen(false)}>
            Cancel
          </Button>
          <Button 
            onClick={createAgent}
            className="bg-gradient-to-r from-cyan-500 via-purple-500 to-pink-500 hover:from-cyan-600 hover:via-purple-600 hover:to-pink-600"
          >
            Create Agent
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};