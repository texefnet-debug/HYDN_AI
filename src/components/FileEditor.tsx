// HYDN_TAGS: ["component","fileeditor","hydn"]
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Alert, AlertDescription } from '@/components/ui/alert';

interface FileEditorProps {
  filePath: string;
  onClose: () => void;
}

const FileEditor: React.FC<FileEditorProps> = ({ filePath, onClose }) => {
  const [content, setContent] = useState('');
  const [originalContent, setOriginalContent] = useState('');
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    // Simulate loading file content
    const loadFile = async () => {
      try {
        // In a real implementation, this would fetch the actual file content
        const mockContent = `// ${filePath}
import React from 'react';

const Component = () => {
  return (
    <div className="p-4">
      <h1>Edit this file</h1>
      <p>Make your customizations here...</p>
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
      // In a real implementation, this would save to the actual file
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

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <Card className="w-full max-w-6xl max-h-[90vh] bg-gray-900 border-gray-700">
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle className="text-white">File Editor</CardTitle>
            <p className="text-gray-400 text-sm">{filePath}</p>
          </div>
          <div className="flex items-center gap-2">
            {hasChanges && <Badge variant="destructive">Unsaved Changes</Badge>}
            <Button variant="outline" onClick={onClose}>Close</Button>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {error && (
            <Alert className="border-red-500 bg-red-900/20">
              <AlertDescription className="text-red-400">{error}</AlertDescription>
            </Alert>
          )}
          
          <div className="flex gap-2">
            <Button 
              onClick={handleSave} 
              disabled={!hasChanges || saving}
              className="bg-green-600 hover:bg-green-700"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </Button>
            <Button 
              onClick={handleReset} 
              disabled={!hasChanges}
              variant="outline"
              className="border-gray-600"
            >
              Reset
            </Button>
          </div>

          <Separator className="bg-gray-700" />

          <div className="relative">
            <Textarea
              value={content}
              onChange={(e) => handleContentChange(e.target.value)}
              className="min-h-[500px] font-mono text-sm bg-gray-800 border-gray-600 text-white"
              placeholder="Edit your file content here..."
            />
          </div>

          <div className="flex justify-between text-xs text-gray-500">
            <span>Lines: {content.split('\n').length}</span>
            <span>Characters: {content.length}</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default FileEditor;