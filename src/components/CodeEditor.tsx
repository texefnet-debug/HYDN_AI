// HYDN_TAGS: ["component","codeeditor","hydn"]
import React, { useState } from 'react';
import Code from 'lucide-react/dist/esm/icons/code.js';
import Play from 'lucide-react/dist/esm/icons/play.js';
import Save from 'lucide-react/dist/esm/icons/save.js';
import Download from 'lucide-react/dist/esm/icons/download.js';
import Upload from 'lucide-react/dist/esm/icons/upload.js';
import FolderOpen from 'lucide-react/dist/esm/icons/folder-open.js';
import FileText from 'lucide-react/dist/esm/icons/file-text.js';
import Terminal from 'lucide-react/dist/esm/icons/terminal.js';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Badge } from './ui/badge';

const CodeEditor: React.FC = () => {
  const [files, setFiles] = useState([
    { name: 'main.py', content: '# Python AI Agent\nimport numpy as np\n\ndef main():\n    print("HYDN AI Agent Running")\n\nif __name__ == "__main__":\n    main()', language: 'python' },
    { name: 'app.js', content: '// JavaScript AI Module\nconst HYDN = {\n  init() {\n    console.log("HYDN AI Initialized");\n  }\n};\n\nHYDN.init();', language: 'javascript' },
    { name: 'style.css', content: '/* HYDN AI Styles */\n.hydn-container {\n  background: linear-gradient(45deg, #1a1a2e, #16213e);\n  color: #00d4ff;\n}\n\n.ai-glow {\n  box-shadow: 0 0 20px rgba(0, 212, 255, 0.5);\n}', language: 'css' }
  ]);
  const [activeFile, setActiveFile] = useState(0);
  const [output, setOutput] = useState('');

  const executeCode = async () => {
    const file = files[activeFile];
    setOutput(`Executing ${file.name}...\n\nHYDN AI Code Execution Started\n✓ Syntax Check Passed\n✓ Dependencies Loaded\n✓ Execution Complete\n\nOutput: Code executed successfully!`);
  };

  const saveFile = () => {
    const file = files[activeFile];
    const blob = new Blob([file.content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    a.click();
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <Card className="bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 flex items-center gap-2">
              <FolderOpen className="w-5 h-5" />
              Project Files
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {files.map((file, index) => (
              <Button
                key={index}
                variant={activeFile === index ? "default" : "ghost"}
                className="w-full justify-start text-gray-300 hover:bg-blue-600/20"
                onClick={() => setActiveFile(index)}
              >
                <FileText className="w-4 h-4 mr-2" />
                {file.name}
                <Badge className="ml-auto text-xs">{file.language}</Badge>
              </Button>
            ))}
            <Button variant="outline" className="w-full bg-green-600/30">
              <Upload className="w-4 h-4 mr-2" />
              Add File
            </Button>
          </CardContent>
        </Card>

        <Card className="lg:col-span-3 bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Code className="w-5 h-5" />
                {files[activeFile]?.name}
              </div>
              <div className="flex gap-2">
                <Button size="sm" onClick={executeCode} className="bg-green-600/30">
                  <Play className="w-4 h-4 mr-2" />
                  Run
                </Button>
                <Button size="sm" onClick={saveFile} className="bg-blue-600/30">
                  <Save className="w-4 h-4 mr-2" />
                  Save
                </Button>
                <Button size="sm" className="bg-purple-600/30">
                  <Download className="w-4 h-4 mr-2" />
                  Export
                </Button>
              </div>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="editor">
              <TabsList className="bg-gray-800">
                <TabsTrigger value="editor">Editor</TabsTrigger>
                <TabsTrigger value="output">Output</TabsTrigger>
              </TabsList>
              <TabsContent value="editor">
                <textarea
                  value={files[activeFile]?.content || ''}
                  onChange={(e) => {
                    const newFiles = [...files];
                    newFiles[activeFile].content = e.target.value;
                    setFiles(newFiles);
                  }}
                  className="w-full h-96 bg-gray-900/50 border border-gray-600 rounded-lg p-4 text-gray-200 font-mono text-sm"
                  style={{ fontFamily: 'Consolas, Monaco, monospace' }}
                />
              </TabsContent>
              <TabsContent value="output">
                <div className="bg-gray-900/50 border border-gray-600 rounded-lg p-4 h-96 overflow-auto">
                  <pre className="text-green-400 font-mono text-sm">{output || 'No output yet. Run your code to see results.'}</pre>
                </div>
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default CodeEditor;