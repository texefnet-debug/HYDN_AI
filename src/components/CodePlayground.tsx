// HYDN_TAGS: ["component","codeplayground","hydn"]
import React, { useState } from 'react';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import Play from 'lucide-react/dist/esm/icons/play.js';
import Save from 'lucide-react/dist/esm/icons/save.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Code from 'lucide-react/dist/esm/icons/code.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import { Button } from './ui/button';
import { Textarea } from './ui/textarea';
import { Input } from './ui/input';

interface CodeBlock {
  id: string;
  title: string;
  code: string;
  language: string;
}

const CodePlayground: React.FC = () => {
  const [codeBlocks, setCodeBlocks] = useState<CodeBlock[]>([]);
  const [expandedBox, setExpandedBox] = useState<number | null>(null);

  const runAll = () => {
    codeBlocks.forEach((_, idx) => runCode(idx));
  };

  const saveProject = () => {
    try {
      localStorage.setItem('codePlayground.project', JSON.stringify(codeBlocks));
      console.log('CodePlayground: project saved');
    } catch (err) {
      console.warn('Failed to save project', err);
    }
  };

  const clearAll = () => {
    setCodeBlocks([]);
    setExpandedBox(null);
    console.log('CodePlayground: cleared all blocks');
  };

  const addCodeBlock = (index: number) => {
    const newBlock: CodeBlock = {
      id: `code-${Date.now()}-${index}`,
      title: `Code Block ${index + 1}`,
      code: '// Write your code here...',
      language: 'javascript'
    };
    
    const newBlocks = [...codeBlocks];
    newBlocks[index] = newBlock;
    setCodeBlocks(newBlocks);
    setExpandedBox(index);
  };

  const updateCode = (index: number, field: keyof CodeBlock, value: string) => {
    const newBlocks = [...codeBlocks];
    if (newBlocks[index]) {
      newBlocks[index] = { ...newBlocks[index], [field]: value };
      setCodeBlocks(newBlocks);
    }
  };

  const deleteBlock = (index: number) => {
    const newBlocks = [...codeBlocks];
    delete newBlocks[index];
    setCodeBlocks(newBlocks);
    setExpandedBox(null);
  };

  const runCode = (index: number) => {
    const block = codeBlocks[index];
    if (block) {
      console.log(`Running ${block.title}:`, block.code);
      // Add actual code execution logic here
    }
  };

  return (
    <div className="p-6 bg-black/20 backdrop-blur-md rounded-2xl border border-white/10">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-2xl font-bold text-white">Code Playground</h2>
        <div className="flex gap-2">
          <Button className="bg-green-600 hover:bg-green-700" onClick={runAll}>
            <Play className="w-4 h-4 mr-2" />
            Run All
          </Button>
          <Button variant="outline" className="border-white/20 text-white" onClick={saveProject}>
            <Save className="w-4 h-4 mr-2" />
            Save Project
          </Button>
          <Button variant="outline" className="border-red-500 text-red-400 hover:bg-red-500/20" onClick={clearAll}>
            <Trash2 className="w-4 h-4 mr-2" />
            Clear All
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-4">
        {Array.from({ length: 16 }, (_, index) => (
          <div key={index} className="relative">
            {!codeBlocks[index] ? (
              <button
                onClick={() => addCodeBlock(index)}
                className="w-full h-32 bg-gradient-to-br from-blue-600/20 to-purple-600/20 border-2 border-dashed border-white/30 rounded-xl hover:border-white/50 hover:bg-gradient-to-br hover:from-blue-600/30 hover:to-purple-600/30 transition-all duration-300 flex items-center justify-center group"
              >
                <Plus className="w-12 h-12 text-white/60 group-hover:text-white/80 group-hover:scale-110 transition-all" />
              </button>
            ) : expandedBox === index ? (
              <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
                <div className="bg-gray-900 rounded-2xl border border-gray-700 w-full max-w-4xl max-h-[90vh] overflow-hidden">
                  <div className="p-4 border-b border-gray-700 flex items-center justify-between">
                    <Input
                      value={codeBlocks[index].title}
                      onChange={(e) => updateCode(index, 'title', e.target.value)}
                      className="text-lg font-semibold bg-transparent border-none text-white"
                    />
                    <div className="flex gap-2">
                      <Button size="sm" onClick={() => runCode(index)} className="bg-green-600 hover:bg-green-700">
                        <Play className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" className="border-gray-600" onClick={saveProject}>
                        <Save className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => deleteBlock(index)} className="border-red-500 text-red-400">
                        <Trash2 className="w-4 h-4" />
                      </Button>
                      <Button size="sm" variant="outline" onClick={() => setExpandedBox(null)} className="border-gray-600">
                        ×
                      </Button>
                    </div>
                  </div>
                  <Textarea
                    value={codeBlocks[index].code}
                    onChange={(e) => updateCode(index, 'code', e.target.value)}
                    className="w-full h-96 bg-gray-800 border-none text-green-400 font-mono resize-none"
                    placeholder="Write your code here..."
                  />
                </div>
              </div>
            ) : (
              <div
                onClick={() => setExpandedBox(index)}
                className="w-full h-32 bg-gradient-to-br from-green-600/20 to-blue-600/20 border border-white/20 rounded-xl p-3 cursor-pointer hover:border-white/40 transition-all duration-300 flex flex-col"
              >
                <div className="flex items-center justify-between mb-2">
                  <Code className="w-4 h-4 text-green-400" />
                  <div className="flex gap-1">
                    <button onClick={(e) => { e.stopPropagation(); runCode(index); }} className="p-1 hover:bg-white/10 rounded">
                      <Play className="w-3 h-3 text-green-400" />
                    </button>
                    <button onClick={(e) => { e.stopPropagation(); deleteBlock(index); }} className="p-1 hover:bg-white/10 rounded">
                      <Trash2 className="w-3 h-3 text-red-400" />
                    </button>
                  </div>
                </div>
                <h3 className="text-sm font-medium text-white truncate">{codeBlocks[index].title}</h3>
                <p className="text-xs text-gray-400 mt-1 line-clamp-2">{codeBlocks[index].code}</p>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default CodePlayground;