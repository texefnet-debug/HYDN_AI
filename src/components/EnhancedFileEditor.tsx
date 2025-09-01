// HYDN_TAGS: ["component","enhancedfileeditor","hydn"]
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import SyntaxHighlighter from './SyntaxHighlighter';
import Eye from 'lucide-react/dist/esm/icons/eye.js';
import Edit from 'lucide-react/dist/esm/icons/edit.js';
import Save from 'lucide-react/dist/esm/icons/save.js';
import RotateCcw from 'lucide-react/dist/esm/icons/rotate-ccw.js';
import Search from 'lucide-react/dist/esm/icons/search.js';
import Download from 'lucide-react/dist/esm/icons/download.js';
import Upload from 'lucide-react/dist/esm/icons/upload.js';

interface EnhancedFileEditorProps {
  filePath: string;
  onClose: () => void;
}

const EnhancedFileEditor: React.FC<EnhancedFileEditorProps> = ({ filePath, onClose }) => {
  const [content, setContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState('edit');

  useEffect(() => {
    const loadFile = async () => {
      try {
        const mockContent = `// ${filePath}
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';

interface ComponentProps {
  title: string;
  onAction?: () => void;
}

const Component: React.FC<ComponentProps> = ({ title, onAction }) => {
  const [isActive, setIsActive] = useState(false);
  
  useEffect(() => {
    console.log('Component mounted');
  }, []);

  const handleClick = () => {
    setIsActive(!isActive);
    onAction?.();
  };

  return (
    <div className="p-4 border rounded-lg">
      <h1 className="text-xl font-bold">{title}</h1>
      <Button 
        onClick={handleClick}
        variant={isActive ? "default" : "outline"}
      >
        {isActive ? "Active" : "Inactive"}
      </Button>
    </div>
  );
};

export default Component;`;
        setContent(mockContent);
        setOriginalContent(mockContent);
      } catch (err) {
        setError('Failed to load file content');
      }
    };
    loadFile();
  }, [filePath]);

  const handleContentChange = (newContent: string) => {
    setContent(newContent);
    setHasChanges(newContent !== originalContent);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setOriginalContent(content);
      setHasChanges(false);
      setError('');
    } catch (err) {
      setError('Failed to save file');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    setContent(originalContent);
    setHasChanges(false);
  };

  const highlightSearchTerm = (text: string) => {
    if (!searchTerm) return text;
    const regex = new RegExp(`(${searchTerm})`, 'gi');
    return text.replace(regex, '<mark class="bg-yellow-400 text-black">$1</mark>');
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-7xl max-h-[95vh] bg-gray-900 border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-white flex items-center gap-2">
              <Edit className="w-5 h-5" />
              Enhanced File Editor
            </CardTitle>
            <p className="text-gray-400 text-sm">{filePath}</p>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && <Badge variant="destructive">Unsaved Changes</Badge>}
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4 overflow-hidden">
          {error && (
            <Alert className="border-red-500 bg-red-900/20">
              <AlertDescription className="text-red-400">{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="flex gap-2 flex-wrap">
            <Button 
              onClick={handleSave} 
              disabled={!hasChanges || saving}
              className="bg-green-600 hover:bg-green-700"
            >
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : 'Save'}
            </Button>
            <Button 
              onClick={handleReset} 
              disabled={!hasChanges}
              variant="outline"
              className="border-gray-600"
            >
              <RotateCcw className="w-4 h-4 mr-2" />
              Reset
            </Button>
            <Button variant="outline" className="border-gray-600">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button variant="outline" className="border-gray-600">
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>
          </div>

          <div className="flex items-center gap-2">
            <Search className="w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search in file..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="px-3 py-1 bg-gray-800 border border-gray-600 rounded text-white text-sm flex-1"
            />
          </div>

          <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1">
            <TabsList className="grid w-full grid-cols-2 bg-gray-800">
              <TabsTrigger value="edit" className="data-[state=active]:bg-gray-700">
                <Edit className="w-4 h-4 mr-2" />
                Edit Mode
              </TabsTrigger>
              <TabsTrigger value="preview" className="data-[state=active]:bg-gray-700">
                <Eye className="w-4 h-4 mr-2" />
                Preview
              </TabsTrigger>
            </TabsList>
            
            <TabsContent value="edit" className="mt-4">
              <Textarea
                value={content}
                onChange={(e) => handleContentChange(e.target.value)}
                className="min-h-[500px] font-mono text-sm bg-gray-800 border-gray-600 text-white resize-none"
                placeholder="Edit your file content here..."
              />
            </TabsContent>
            
            <TabsContent value="preview" className="mt-4">
              <div className="max-h-[500px] overflow-auto">
                <SyntaxHighlighter 
                  code={content} 
                  language="typescript"
                  className="min-h-[500px]"
                />
              </div>
            </TabsContent>
          </Tabs>

          <div className="flex justify-between text-xs text-gray-500">
            <span>Lines: {content.split('\n').length}</span>
            <span>Characters: {content.length}</span>
            <span>Words: {content.split(/\s+/).length}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default EnhancedFileEditor;