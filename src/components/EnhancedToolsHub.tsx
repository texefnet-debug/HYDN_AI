// HYDN_TAGS: ["component","enhancedtoolshub","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';
import { Button } from './ui/button';
import Code from 'lucide-react/dist/esm/icons/code.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import MessageSquare from 'lucide-react/dist/esm/icons/message-square.js';
import FileText from 'lucide-react/dist/esm/icons/file-text.js';
import Image from 'lucide-react/dist/esm/icons/image.js';
import Video from 'lucide-react/dist/esm/icons/video.js';
import Music from 'lucide-react/dist/esm/icons/music.js';
import Database from 'lucide-react/dist/esm/icons/database.js';
import Shield from 'lucide-react/dist/esm/icons/shield.js';
import BarChart3 from 'lucide-react/dist/esm/icons/bar-chart-3.js';
import Cpu from 'lucide-react/dist/esm/icons/cpu.js';
import YouTubeTranscriptDownloader from './YouTubeTranscriptDownloader';

interface Tool {
  id: string;
  name: string;
  description: string;
  category: 'automation' | 'content' | 'analytics' | 'security' | 'integration';
  icon: React.ReactNode;
  status: 'active' | 'beta' | 'coming-soon';
  endpoint?: string;
}

const EnhancedToolsHub: React.FC = () => {
  const [tools] = useState<Tool[]>([
    {
      id: 'youtube-transcript',
      name: 'YouTube Transcript Downloader',
      description: 'Extract transcripts from YouTube videos for content analysis',
      category: 'content',
      icon: <Video className="w-5 h-5" />,
      status: 'active',
      endpoint: '/api/youtube-transcript'
    },
    {
      id: 'content-generator',
      name: 'AI Content Generator',
      description: 'Generate high-quality content for blogs, social media, and marketing',
      category: 'content',
      icon: <FileText className="w-5 h-5" />,
      status: 'active',
      endpoint: '/api/content-generator'
    },
    {
      id: 'image-optimizer',
      name: 'Image Optimizer',
      description: 'Compress, resize, and optimize images for web performance',
      category: 'content',
      icon: <Image className="w-5 h-5" />,
      status: 'active',
      endpoint: '/api/image-optimizer'
    },
    {
      id: 'seo-analyzer',
      name: 'SEO Analyzer',
      description: 'Analyze websites for SEO optimization opportunities',
      category: 'analytics',
      icon: <BarChart3 className="w-5 h-5" />,
      status: 'active',
      endpoint: '/api/seo-analyzer'
    },
    {
      id: 'email-automator',
      name: 'Email Campaign Automator',
      description: 'Create and manage automated email marketing campaigns',
      category: 'automation',
      icon: <MessageSquare className="w-5 h-5" />,
      status: 'beta',
      endpoint: '/api/email-automator'
    },
    {
      id: 'social-scheduler',
      name: 'Social Media Scheduler',
      description: 'Schedule and manage posts across multiple social platforms',
      category: 'automation',
      icon: <Globe className="w-5 h-5" />,
      status: 'active',
      endpoint: '/api/social-scheduler'
    },
    {
      id: 'voice-cloner',
      name: 'AI Voice Cloner',
      description: 'Clone voices for personalized audio content creation',
      category: 'content',
      icon: <Music className="w-5 h-5" />,
      status: 'beta',
      endpoint: '/api/voice-cloner'
    },
    {
      id: 'data-scraper',
      name: 'Advanced Web Scraper',
      description: 'Extract structured data from any website with AI assistance',
      category: 'automation',
      icon: <Database className="w-5 h-5" />,
      status: 'active',
      endpoint: '/api/web-scraper'
    },
    {
      id: 'security-scanner',
      name: 'Security Vulnerability Scanner',
      description: 'Scan websites and applications for security vulnerabilities',
      category: 'security',
      icon: <Shield className="w-5 h-5" />,
      status: 'coming-soon',
      endpoint: '/api/security-scanner'
    },
    {
      id: 'api-generator',
      name: 'API Code Generator',
      description: 'Generate API endpoints and documentation automatically',
      category: 'integration',
      icon: <Code className="w-5 h-5" />,
      status: 'beta',
      endpoint: '/api/code-generator'
    }
  ]);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'active':
        return <Badge className="bg-green-500/20 text-green-400 border-green-500/30">Active</Badge>;
      case 'beta':
        return <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">Beta</Badge>;
      default:
        return <Badge className="bg-gray-500/20 text-gray-400 border-gray-500/30">Coming Soon</Badge>;
    }
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'automation': return <Zap className="w-4 h-4" />;
      case 'content': return <FileText className="w-4 h-4" />;
      case 'analytics': return <BarChart3 className="w-4 h-4" />;
      case 'security': return <Shield className="w-4 h-4" />;
      case 'integration': return <Cpu className="w-4 h-4" />;
      default: return <Code className="w-4 h-4" />;
    }
  };

  const categories = ['automation', 'content', 'analytics', 'security', 'integration'] as const;

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h2 className="text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          Enhanced Tools Hub
        </h2>
        <p className="text-gray-600 mt-2">
          Powerful AI-driven tools for agencies, marketers, and businesses
        </p>
      </div>

      <Tabs defaultValue="youtube-transcript" className="w-full">
        <TabsList className="grid w-full grid-cols-5 mb-6">
          {categories.map((category) => (
            <TabsTrigger key={category} value={category} className="flex items-center gap-2 capitalize">
              {getCategoryIcon(category)}
              {category}
            </TabsTrigger>
          ))}
        </TabsList>

        {categories.map((category) => (
          <TabsContent key={category} value={category} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {tools
                .filter((tool) => tool.category === category)
                .map((tool) => (
                  <Card key={tool.id} className="hover:shadow-lg transition-all duration-300 hover:scale-105">
                    <CardHeader className="pb-3">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-2">
                          {tool.icon}
                          <CardTitle className="text-lg">{tool.name}</CardTitle>
                        </div>
                        {getStatusBadge(tool.status)}
                      </div>
                      <p className="text-sm text-gray-600">{tool.description}</p>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <div className="flex items-center justify-between">
                        <code className="text-xs bg-gray-100 px-2 py-1 rounded">
                          {tool.endpoint}
                        </code>
                        <Button 
                          size="sm" 
                          disabled={tool.status === 'coming-soon'}
                          variant={tool.status === 'active' ? 'default' : 'outline'}
                        >
                          {tool.status === 'coming-soon' ? 'Soon' : 'Launch'}
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
            </div>
          </TabsContent>
        ))}

        <TabsContent value="youtube-transcript" className="space-y-6">
          <YouTubeTranscriptDownloader />
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedToolsHub;