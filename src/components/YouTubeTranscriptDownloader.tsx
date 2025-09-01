// HYDN_TAGS: ["component","youtubetranscriptdownloader","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import Download from 'lucide-react/dist/esm/icons/download.js';
import Youtube from 'lucide-react/dist/esm/icons/youtube.js';
import FileText from 'lucide-react/dist/esm/icons/file-text.js';
import Clock from 'lucide-react/dist/esm/icons/clock.js';
import Users from 'lucide-react/dist/esm/icons/users.js';

interface TranscriptData {
  videoId: string;
  title: string;
  duration: string;
  transcript: string;
  language: string;
  downloadedAt: Date;
}

const YouTubeTranscriptDownloader: React.FC = () => {
  const [url, setUrl] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [transcript, setTranscript] = useState<TranscriptData | null>(null);
  const [recentDownloads] = useState<TranscriptData[]>([
    {
      videoId: 'dQw4w9WgXcQ',
      title: 'AI Marketing Strategies 2024',
      duration: '15:32',
      transcript: 'Welcome to our comprehensive guide on AI marketing strategies...',
      language: 'en',
      downloadedAt: new Date(Date.now() - 3600000)
    },
    {
      videoId: 'abc123def',
      title: 'Automation Tools for Business',
      duration: '22:15',
      transcript: 'In this video, we explore the best automation tools...',
      language: 'en',
      downloadedAt: new Date(Date.now() - 7200000)
    }
  ]);

  const extractVideoId = (url: string) => {
    try {
      const u = new URL(url);
      const hostname = u.hostname.toLowerCase();
      if (hostname === 'youtu.be' || hostname.endsWith('.youtu.be')) {
        const parts = u.pathname.split('/').filter(Boolean);
        const id = parts[0];
        if (id && id.length >= 11) return id.slice(0, 11);
        return null;
      }
      if (hostname.includes('youtube.com')) {
        const v = u.searchParams.get('v');
        if (v) return v;
        const parts = u.pathname.split('/').filter(Boolean);
        // handle /embed/VIDEOID or /v/VIDEOID
        for (let i = 0; i < parts.length; i++) {
          if ((parts[i] === 'embed' || parts[i] === 'v' || parts[i] === 'e') && parts[i+1]) {
            return parts[i+1];
          }
        }
      }
    } catch (e) {
      // not a valid URL, fall through to fallback regex
    }
    const m = url.match(/([a-zA-Z0-9_-]{11})/);
    return m ? m[1] : null;
  };

  const downloadTranscript = async () => {
    if (!url) return;
    
    const videoId = extractVideoId(url);
    if (!videoId) {
      alert('Please enter a valid YouTube URL');
      return;
    }

    setIsLoading(true);
    
    // Simulate API call
    setTimeout(() => {
      setTranscript({
        videoId,
        title: 'Sample Video Title - AI and Automation',
        duration: '12:45',
        transcript: `[00:00] Welcome to this comprehensive tutorial on AI automation tools.

[00:15] In today's digital landscape, artificial intelligence has become an essential component for businesses looking to scale their operations efficiently.

[00:30] We'll explore various automation strategies that can help you streamline your workflow, reduce manual tasks, and increase productivity.

[01:00] First, let's discuss the importance of choosing the right AI tools for your specific needs...

[01:30] When implementing automation, it's crucial to start with small, manageable tasks before scaling to more complex operations.

[02:00] The key to successful AI implementation lies in understanding your business processes and identifying areas where automation can provide the most value.

[02:30] Throughout this video, we'll demonstrate practical examples of how these tools can be integrated into your existing systems...`,
        language: 'en',
        downloadedAt: new Date()
      });
      setIsLoading(false);
    }, 2000);
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: true 
    });
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Youtube className="w-5 h-5 text-red-500" />
            YouTube Transcript Downloader
          </CardTitle>
          <p className="text-sm text-gray-600">
            Extract transcripts from YouTube videos for content analysis, research, and AI training
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              placeholder="Paste YouTube URL here..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="flex-1"
            />
            <Button 
              onClick={downloadTranscript}
              disabled={isLoading || !url}
            >
              {isLoading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
              ) : (
                <Download className="w-4 h-4 mr-2" />
              )}
              Download
            </Button>
          </div>

          {transcript && (
            <Card className="bg-gray-50">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div>
                    <h4 className="font-semibold">{transcript.title}</h4>
                    <div className="flex items-center gap-4 mt-1 text-sm text-gray-600">
                      <span className="flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {transcript.duration}
                      </span>
                      <Badge variant="outline">{transcript.language.toUpperCase()}</Badge>
                    </div>
                  </div>
                  <Button size="sm" variant="outline">
                    <FileText className="w-4 h-4 mr-1" />
                    Export
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                <Textarea
                  value={transcript.transcript}
                  readOnly
                  className="min-h-[200px] font-mono text-sm"
                />
              </CardContent>
            </Card>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5" />
            Recent Downloads
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {recentDownloads.map((item) => (
              <div key={item.videoId} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div>
                  <h5 className="font-medium">{item.title}</h5>
                  <div className="flex items-center gap-3 mt-1 text-sm text-gray-600">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" />
                      {item.duration}
                    </span>
                    <span>Downloaded at {formatTime(item.downloadedAt)}</span>
                  </div>
                </div>
                <Button size="sm" variant="outline">
                  View
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default YouTubeTranscriptDownloader;


