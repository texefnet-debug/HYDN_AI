// HYDN_TAGS: ["component","terminalaccess","hydn"]
import React, { useState, useEffect, useRef } from 'react';
import Terminal from 'lucide-react/dist/esm/icons/terminal.js';
import Play from 'lucide-react/dist/esm/icons/play.js';
import Square from 'lucide-react/dist/esm/icons/square.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Download from 'lucide-react/dist/esm/icons/download.js';
import Upload from 'lucide-react/dist/esm/icons/upload.js';
import Folder from 'lucide-react/dist/esm/icons/folder.js';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

const TerminalAccess: React.FC = () => {
  const [terminals, setTerminals] = useState([
    { id: 1, name: 'HYDN-Terminal-1', status: 'active', output: ['HYDN AI Terminal v2.1.0', 'Connected to HYDN-AI-CORE', '$ '] },
    { id: 2, name: 'HYDN-Terminal-2', status: 'idle', output: ['HYDN AI Terminal v2.1.0', 'Standby mode', '$ '] }
  ]);
  
  const [activeTerminal, setActiveTerminal] = useState(0);
  const [currentCommand, setCurrentCommand] = useState('');
  const [commandHistory, setCommandHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const terminalRef = useRef<HTMLDivElement>(null);

  const commands = {
    help: () => ['Available commands:', 'help - Show this help', 'clear - Clear terminal', 'ls - List files', 'pwd - Current directory', 'whoami - Current user', 'ps - List processes', 'top - System monitor', 'ping - Network test', 'curl - HTTP requests', 'git - Git operations', 'npm - Node package manager', 'python - Python interpreter', 'node - Node.js REPL'],
    clear: () => { 
      const newTerminals = [...terminals];
      newTerminals[activeTerminal].output = ['$ '];
      setTerminals(newTerminals);
      return [];
    },
    ls: () => ['agent_configs/', 'data/', 'logs/', 'scripts/', 'models/', 'requirements.txt', 'main.py', 'config.json'],
    pwd: () => ['/home/hydn/ai-system'],
    whoami: () => ['hydn-ai-user'],
    ps: () => ['PID  COMMAND', '1234 hydn-ai-core', '1235 websocket-server', '1236 api-gateway', '1237 ml-engine'],
    top: () => ['CPU: 34%  MEM: 67%  DISK: 23%', 'HYDN AI System Monitor', 'Processes: 47 running'],
    ping: () => ['PING api.hydn.ai (192.168.1.100)', '64 bytes from api.hydn.ai: icmp_seq=1 time=12ms', 'Connection successful'],
    date: () => [new Date().toString()],
    uptime: () => ['System uptime: 7 days, 14 hours, 32 minutes'],
    version: () => ['HYDN AI Terminal v2.1.0', 'Build: 20240130-1200', 'Platform: Linux x86_64']
  };

  const executeCommand = (cmd: string) => {
    if (!cmd.trim()) return;

    const newTerminals = [...terminals];
    const terminal = newTerminals[activeTerminal];
    
    // Add command to output
    terminal.output.push(`$ ${cmd}`);
    
    // Add to history
    setCommandHistory(prev => [...prev, cmd]);
    setHistoryIndex(-1);
    
    // Execute command
    const commandName = cmd.split(' ')[0].toLowerCase();
    if (commands[commandName as keyof typeof commands]) {
      const result = commands[commandName as keyof typeof commands]();
      if (Array.isArray(result)) {
        terminal.output.push(...result);
      }
    } else {
      terminal.output.push(`Command not found: ${cmd}. Type 'help' for available commands.`);
    }
    
    // Add new prompt
    terminal.output.push('$ ');
    
    setTerminals(newTerminals);
    setCurrentCommand('');
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      executeCommand(currentCommand);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (commandHistory.length > 0) {
        const newIndex = historyIndex === -1 ? commandHistory.length - 1 : Math.max(0, historyIndex - 1);
        setHistoryIndex(newIndex);
        setCurrentCommand(commandHistory[newIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex !== -1) {
        const newIndex = historyIndex + 1;
        if (newIndex >= commandHistory.length) {
          setHistoryIndex(-1);
          setCurrentCommand('');
        } else {
          setHistoryIndex(newIndex);
          setCurrentCommand(commandHistory[newIndex]);
        }
      }
    }
  };

  useEffect(() => {
    if (terminalRef.current) {
      terminalRef.current.scrollTop = terminalRef.current.scrollHeight;
    }
  }, [terminals]);

  const createNewTerminal = () => {
    const newTerminal = {
      id: terminals.length + 1,
      name: `HYDN-Terminal-${terminals.length + 1}`,
      status: 'active',
      output: ['HYDN AI Terminal v2.1.0', 'New session started', '$ ']
    };
    setTerminals([...terminals, newTerminal]);
    setActiveTerminal(terminals.length);
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div className="flex gap-2">
          {terminals.map((terminal, index) => (
            <Button
              key={terminal.id}
              variant={activeTerminal === index ? "default" : "outline"}
              size="sm"
              onClick={() => setActiveTerminal(index)}
              className="bg-black/30 border-white/20"
            >
              <Terminal className="w-4 h-4 mr-2" />
              {terminal.name}
              <Badge className={`ml-2 ${terminal.status === 'active' ? 'bg-green-500/20' : 'bg-gray-500/20'}`}>
                {terminal.status}
              </Badge>
            </Button>
          ))}
          <Button onClick={createNewTerminal} size="sm" className="bg-green-600/30">
            <Play className="w-4 h-4 mr-2" />
            New Terminal
          </Button>
        </div>
        
        <div className="flex gap-2">
          <Button size="sm" variant="outline" className="bg-blue-600/30">
            <Download className="w-4 h-4 mr-2" />
            Export Log
          </Button>
          <Button size="sm" variant="outline" className="bg-purple-600/30">
            <Upload className="w-4 h-4 mr-2" />
            Import Script
          </Button>
        </div>
      </div>

      <Card className="bg-black/30 border-white/20">
        <CardHeader>
          <CardTitle className="text-blue-200 flex items-center gap-2">
            <Terminal className="w-5 h-5" />
            {terminals[activeTerminal]?.name} - Terminal Access
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div 
            ref={terminalRef}
            className="bg-gray-900/90 p-4 h-96 overflow-auto font-mono text-sm"
          >
            {terminals[activeTerminal]?.output.map((line, index) => (
              <div key={index} className={line.startsWith('$') ? 'text-green-400' : 'text-gray-300'}>
                {line}
              </div>
            ))}
            <div className="flex items-center text-green-400">
              <span>$ </span>
              <Input
                value={currentCommand}
                onChange={(e) => setCurrentCommand(e.target.value)}
                onKeyDown={handleKeyDown}
                className="bg-transparent border-none text-gray-300 font-mono text-sm p-0 ml-1 focus:ring-0 focus:outline-none"
                placeholder="Type command..."
                autoFocus
              />
            </div>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 text-sm">Quick Commands</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {['help', 'ls', 'ps', 'top', 'ping api.hydn.ai'].map((cmd) => (
              <Button
                key={cmd}
                variant="ghost"
                size="sm"
                className="w-full justify-start text-gray-300 hover:bg-blue-600/20"
                onClick={() => executeCommand(cmd)}
              >
                {cmd}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card className="bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 text-sm">System Status</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            <div className="flex justify-between">
              <span className="text-gray-400">CPU Usage:</span>
              <span className="text-green-400">34%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Memory:</span>
              <span className="text-yellow-400">67%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Disk Space:</span>
              <span className="text-blue-400">23%</span>
            </div>
            <div className="flex justify-between">
              <span className="text-gray-400">Network:</span>
              <span className="text-green-400">Online</span>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 text-sm">Command History</CardTitle>
          </CardHeader>
          <CardContent className="space-y-1">
            {commandHistory.slice(-5).map((cmd, index) => (
              <div key={index} className="text-xs text-gray-400 font-mono">
                $ {cmd}
              </div>
            ))}
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export { TerminalAccess };
export default TerminalAccess;