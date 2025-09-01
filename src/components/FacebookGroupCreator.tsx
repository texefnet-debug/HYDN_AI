// HYDN_TAGS: ["component","facebookgroupcreator","hydn"]
import React, { useState } from 'react';
import { getSupabase } from '@/lib/supabase';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from './ui/select';
import { Badge } from './ui/badge';

interface GroupGuidance {
  preCreation: string[];
  postCreation: string[];
  suggestedNiches: string[];
  optimizationTips: string[];
}

const FacebookGroupCreator: React.FC = () => {
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupType, setGroupType] = useState('');
  const [targetNiche, setTargetNiche] = useState('');
  const [isCreating, setIsCreating] = useState(false);
  const [guidance, setGuidance] = useState<GroupGuidance | null>(null);
  const [isLoadingGuidance, setIsLoadingGuidance] = useState(false);
  const [creationResult, setCreationResult] = useState<string | null>(null);

  const GROUP_TYPES = [
    { id: 'public', name: 'Public', description: 'Anyone can see posts' },
    { id: 'private', name: 'Private', description: 'Only members can see posts' },
    { id: 'secret', name: 'Secret', description: 'Only members can find the group' }
  ];

  const getPreCreationGuidance = async () => {
    if (!targetNiche) return;

    setIsLoadingGuidance(true);
    try {
      const supabaseClient = await getSupabase();
      const { data, error } = await supabaseClient.functions.invoke('ai-learning-engine', {
        body: {
          action: 'get_facebook_group_guidance',
          data: {
            niche: targetNiche,
            phase: 'pre_creation'
          }
        }
      });

      if (error) throw error;

      setGuidance(data.guidance);
    } catch (error) {
      console.error('Error getting guidance:', error);
      alert(`Error getting guidance: ${error.message}`);
    } finally {
      setIsLoadingGuidance(false);
    }
  };

  const createGroup = async () => {
    if (!groupName || !groupDescription || !groupType) return;

    setIsCreating(true);
    setCreationResult(null);

    try {
  const supabaseClient = await getSupabase();
  const { data, error } = await supabaseClient.functions.invoke('ai-learning-engine', {
        body: {
          action: 'create_facebook_group',
          data: {
            name: groupName,
            description: groupDescription,
            type: groupType,
            niche: targetNiche
          }
        }
      });

      if (error) throw error;

      let result = `🎉 Facebook Group "${groupName}" created successfully!\n\n`;
      result += `📋 Group Details:\n`;
      result += `• Name: ${groupName}\n`;
      result += `• Type: ${groupType}\n`;
      result += `• Niche: ${targetNiche}\n\n`;

      if (data.postCreationGuidance) {
        result += `📈 Post-Creation Action Plan:\n`;
        data.postCreationGuidance.forEach((tip: string, index: number) => {
          result += `${index + 1}. ${tip}\n`;
        });
        result += `\n`;
      }

      if (data.scrapingTargets) {
        result += `🎯 Recommended Scraping Targets:\n`;
        data.scrapingTargets.forEach((target: string, index: number) => {
          result += `• ${target}\n`;
        });
      }

      setCreationResult(result);

      // Get post-creation guidance
      const postGuidance = await supabaseClient.functions.invoke('ai-learning-engine', {
        body: {
          action: 'get_facebook_group_guidance',
          data: {
            niche: targetNiche,
            phase: 'post_creation',
            groupName: groupName
          }
        }
      });

      if (postGuidance.data?.guidance) {
        const g = postGuidance.data.guidance as unknown as Record<string, unknown>;
        setGuidance(prev => ({
          preCreation: (prev?.preCreation ?? []) as string[],
          optimizationTips: (prev?.optimizationTips ?? []) as string[],
          postCreation: Array.isArray(g.postCreation) ? (g.postCreation as string[]) : [],
          suggestedNiches: Array.isArray(g.suggestedNiches) ? (g.suggestedNiches as string[]) : [],
        }));
      }

    } catch (error) {
      console.error('Error creating group:', error);
      setCreationResult(`❌ Error: ${error.message || 'Failed to create group'}`);
    } finally {
      setIsCreating(false);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            👥 Facebook Group Creator
            <Badge variant="outline">AI Guided</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium">Target Niche</label>
              <Input
                value={targetNiche}
                onChange={(e) => setTargetNiche(e.target.value)}
                placeholder="e.g., fitness, cooking, tech, business..."
                className="mt-1"
              />
            </div>
            <div className="flex items-end">
              <Button 
                onClick={getPreCreationGuidance}
                disabled={!targetNiche || isLoadingGuidance}
                variant="outline"
                className="w-full"
              >
                {isLoadingGuidance ? 'Getting Guidance...' : 'Get AI Guidance'}
              </Button>
            </div>
          </div>

          {guidance?.preCreation && (
            <Card className="bg-blue-50 border-blue-200">
              <CardHeader>
                <CardTitle className="text-lg">🧠 AI Pre-Creation Guidance</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {guidance.preCreation.map((tip, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-blue-600 font-bold">{index + 1}.</span>
                      <span className="text-sm">{tip}</span>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          <div>
            <label className="text-sm font-medium">Group Name</label>
            <Input
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Enter your Facebook group name..."
              className="mt-1"
            />
          </div>

          <div>
            <label className="text-sm font-medium">Group Description</label>
            <Textarea
              value={groupDescription}
              onChange={(e) => setGroupDescription(e.target.value)}
              placeholder="Describe what your group is about..."
              className="mt-1"
              rows={3}
            />
          </div>

          <div>
            <label className="text-sm font-medium">Group Type</label>
            <Select value={groupType} onValueChange={setGroupType}>
              <SelectTrigger className="mt-1">
                <SelectValue placeholder="Choose group type" />
              </SelectTrigger>
              <SelectContent>
                {GROUP_TYPES.map((type) => (
                  <SelectItem key={type.id} value={type.id}>
                    <div>
                      <div className="font-medium">{type.name}</div>
                      <div className="text-xs text-gray-500">{type.description}</div>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button 
            onClick={createGroup}
            disabled={!groupName || !groupDescription || !groupType || isCreating}
            className="w-full"
          >
            {isCreating ? 'Creating Group...' : 'Create Facebook Group'}
          </Button>
        </CardContent>
      </Card>

      {creationResult && (
        <Card>
          <CardHeader>
            <CardTitle>Creation Result</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="whitespace-pre-wrap text-sm bg-gray-50 p-4 rounded-lg">
              {creationResult}
            </pre>
          </CardContent>
        </Card>
      )}

      {guidance?.postCreation && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <CardTitle className="text-lg">🚀 Post-Creation Action Plan</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div>
                <h4 className="font-semibold text-green-800 mb-2">Next Steps:</h4>
                <div className="space-y-2">
                  {guidance.postCreation.map((step, index) => (
                    <div key={index} className="flex items-start gap-2">
                      <span className="text-green-600 font-bold">{index + 1}.</span>
                      <span className="text-sm">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {guidance.suggestedNiches && (
                <div>
                  <h4 className="font-semibold text-green-800 mb-2">🎯 Recommended Scraping Niches:</h4>
                  <div className="flex flex-wrap gap-2">
                    {guidance.suggestedNiches.map((niche, index) => (
                      <Badge key={index} variant="secondary">{niche}</Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default FacebookGroupCreator;
