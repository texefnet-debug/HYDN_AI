// HYDN_TAGS: ["component","applayout","hydn"]
import React, { useState, useEffect, lazy, Suspense } from 'react';
import { getSupabase } from '@/lib/supabase';
import DeveloperControlPanel from './DeveloperControlPanel';
import EnhancedFileEditor from './EnhancedFileEditor';
import TroubleshootingTools from './TroubleshootingTools';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Code from 'lucide-react/dist/esm/icons/code.js';
import Bug from 'lucide-react/dist/esm/icons/bug.js';
import FileEdit from 'lucide-react/dist/esm/icons/file-edit.js';
import Wrench from 'lucide-react/dist/esm/icons/wrench.js';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Database from 'lucide-react/dist/esm/icons/database.js';
import CreditCard from 'lucide-react/dist/esm/icons/credit-card.js';
import ChevronDown from 'lucide-react/dist/esm/icons/chevron-down.js';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
// Lazy-load large/rarely-used panels to reduce initial bundle size
const AgencyGenerator = lazy(() => import('./AgencyGenerator'));
const HomePage = lazy(() => import('./HomePage'));
const EndpointPowerGrid = lazy(() => import('./EndpointPowerGrid'));
const ImprovedAIChat = lazy(() => import('./ImprovedAIChat'));
const ServicesPage = lazy(() => import('./ServicesPage'));
const CommandCenter = lazy(() => import('./CommandCenter'));
const MLSystemOptimizer = lazy(() => import('./MLSystemOptimizer'));
import LanguageSelector from './LanguageSelector';
import PlatformSelector from './PlatformSelector';
import ServerStatus from './ServerStatus';
import StatusBar from './StatusBar';
import { HAS_SUPABASE } from '@/env';
import ToolbarDevPanel from './ToolbarDevPanel';
const SuperAdvancedAgentDisplay = lazy(() => import('./SuperAdvancedAgentDisplay'));
const FullHDAgentScreen = lazy(() => import('./FullHDAgentScreen'));
const EnhancedToolsHub = lazy(() => import('./EnhancedToolsHub'));
const ControlPanelGrid = lazy(() => import('./ControlPanelGrid'));
const AnimatedBackground = lazy(() => import('./AnimatedBackground'));
const WebSocketTester = lazy(() => import('./WebSocketTester'));
const DatabaseManager = lazy(() => import('./DatabaseManager'));
const CodeEditor = lazy(() => import('./CodeEditor'));
const NetworkManager = lazy(() => import('./NetworkManager'));
const UserManager = lazy(() => import('./UserManager'));
const TerminalAccess = lazy(() => import('./TerminalAccess'));
const Pricing = lazy(() => import('./Pricing'));
// ...existing code... (removed duplicate imports)
const AppLayout: React.FC = () => {
  const [language, setLanguage] = useState<'en' | 'es'>('en');
  const [platform, setPlatform] = useState<'windows' | 'mac'>('windows');
  const [isPowerGridOpen, setIsPowerGridOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('developer');
  const [tasks, setTasks] = useState<unknown[]>([]);
  const [showFileEditor, setShowFileEditor] = useState(false);
  const [editingFile, setEditingFile] = useState('');
  
  const getText = (en: string, es: string) => language === 'en' ? en : es;

  // Load tasks on mount (only when Supabase is configured)
  const loadTasks = React.useCallback(async () => {
    try {
      if (!HAS_SUPABASE) return; // skip noisy network ops when not configured
      const supabase = await getSupabase();
      if (!supabase) return;
      const { data, error } = await supabase.functions.invoke('ai-learning-engine', {
        body: { action: 'get_tasks' }
      });
      if (!error && data) setTasks(data.tasks || []);
    } catch (err) {
      // Downgrade to warn to avoid failing health probes when Supabase is intentionally off
      // eslint-disable-next-line no-console
      console.warn('Failed to load tasks (non-fatal):', err);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const allTabs = [
    { id: 'developer', label: getText('🔧 DEVELOPER CONTROL', '🔧 CONTROL DESARROLLADOR'), icon: FileEdit },
    { id: 'home', label: getText('Home', 'Inicio'), icon: Settings },
    { id: 'command-center', label: getText('Command Center', 'Centro de Comando'), icon: Settings },
    { id: 'ml-optimizer', label: getText('ML System', 'Sistema ML'), icon: Settings },
    { id: 'agency-generator', label: getText('Agency Generator', 'Generador de Agencias'), icon: Settings },
    { id: 'ai-chat', label: getText('AI Chat & Agents', 'Chat IA y Agentes'), icon: Settings },
    { id: 'services', label: getText('Services', 'Servicios'), icon: Settings },
  { id: 'pricing', label: getText('Pricing', 'Precios'), icon: CreditCard },
    { id: 'database', label: getText('Database', 'Base de Datos'), icon: Database },
    { id: 'code-editor', label: getText('Code Editor', 'Editor de Código'), icon: Code },
    { id: 'network', label: getText('Network', 'Red'), icon: Settings },
    { id: 'users', label: getText('Users', 'Usuarios'), icon: Settings },
    { id: 'terminal', label: getText('Terminal', 'Terminal'), icon: Settings },
    { id: 'tools', label: getText('Advanced Tools', 'Herramientas Avanzadas'), icon: Wrench },
    { id: 'bots', label: getText('Bots', 'Bots'), icon: Settings }
  ];

  const activeTabData = allTabs.find(tab => tab.id === activeTab) || allTabs[0];
  return (
    <div 
      className="min-h-screen relative bg-gradient-to-br from-gray-900 via-blue-900 to-black"
    >
      {/* Animated Background with Sparkles and Mouse Effects */}
      <Suspense fallback={<div className="pointer-events-none" aria-hidden />}> 
        <AnimatedBackground />
      </Suspense>
      
      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/30 to-black/40 backdrop-blur-sm" />
      
      {/* Floating Lightning Bolt Power Grid Button */}
  <Dialog open={isPowerGridOpen} onOpenChange={setIsPowerGridOpen}>
        <DialogTrigger asChild>
          <button
            className="fixed top-6 right-6 z-50 p-4 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-400 hover:to-orange-400 rounded-full shadow-2xl hover:shadow-yellow-500/50 transition-all duration-300 hover:scale-110 group"
            aria-label="Open power grid"
          >
            <span className="sr-only">Open power grid</span>
            <Zap className="w-8 h-8 text-white animate-pulse group-hover:animate-bounce" />
            <div className="absolute -inset-2 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-full opacity-20 animate-ping"></div>
          </button>
        </DialogTrigger>
        <DialogContent className="max-w-7xl w-full h-[90vh] bg-gray-900 border-gray-700 p-0 overflow-hidden">
          <div className="h-full">
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading control grid…</div>}>
              <ControlPanelGrid />
            </Suspense>
          </div>
        </DialogContent>
      </Dialog>
      {/* Main Content Container */}
      <div className="relative z-10">
        {/* Header with auto-hide on scroll */}
        <div className="fixed top-0 left-0 right-0 z-40 bg-gradient-to-r from-gray-900/95 via-blue-900/95 to-black/95 backdrop-blur-md border-b border-blue-400/30 transition-transform duration-300 transform translate-y-0">
          <div className="p-6">
            {/* Header Title with Slogan */}
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-3">
                <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-cyan-400 bg-clip-text text-transparent animate-pulse">
                  HYDN AI
                </h1>
                <div className="text-sm text-blue-300/80 font-medium">
                  WHERE HUMANS AND MACHINES, LIVE THE DREAM
                </div>
              </div>
              
              {/* Controls */}
              <div className="flex items-center gap-4">
                {/* Endpoint Health Banner */}
                <ServerStatus />
                <StatusBar />
                {/* Supabase config badge */}
                <div className={`px-2 py-1 rounded-full text-xs font-medium ${HAS_SUPABASE ? 'bg-green-600/20 text-green-200 border border-green-400/30' : 'bg-yellow-700/20 text-yellow-200 border border-yellow-400/20'}`} title={`Supabase: ${HAS_SUPABASE ? 'configured' : 'not configured'}`}>
                  {HAS_SUPABASE ? 'Supabase: configured' : 'Supabase: not configured'}
                </div>
                <PlatformSelector currentPlatform={platform} onPlatformChange={setPlatform} />
                <LanguageSelector language={language} onLanguageChange={setLanguage} />
                <Button size="sm" variant="ghost" className="bg-yellow-600/30 backdrop-blur-md border border-yellow-400/40 text-yellow-200 hover:bg-yellow-600/40">
                  <Settings className="w-4 h-4 mr-2" />
                  Customize
                </Button>
              </div>
            </div>
            {/* Main Navigation with Dropdown */}
            <div className="mb-6 flex items-center gap-4">
              {/* Active Tab Display */}
              <div className="flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-blue-600/30 to-purple-600/30 backdrop-blur-md border border-blue-400">
                <activeTabData.icon className="w-5 h-5 text-blue-200" />
                <span className="text-blue-200 font-medium">{activeTabData.label}</span>
              </div>

              {/* 12 Tabs Dropdown Menu */}
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="outline" className="bg-black/30 backdrop-blur-md border-white/20 text-blue-200 hover:bg-blue-600/20">
                    <Monitor className="w-4 h-4 mr-2" />
                    All Tabs ({allTabs.length})
                    <ChevronDown className="w-4 h-4 ml-2" />
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64 bg-gray-900/95 backdrop-blur-md border-gray-700">
                  {allTabs.map((tab) => (
                    <DropdownMenuItem
                      key={tab.id}
                      onClick={() => setActiveTab(tab.id)}
                      className="flex items-center gap-3 px-4 py-3 text-blue-200 hover:bg-blue-600/20 cursor-pointer"
                    >
                      <tab.icon className="w-4 h-4" />
                      <span className="flex-1">{tab.label}</span>
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* Add Tab Button */}
              <Button 
                className="bg-green-600/30 backdrop-blur-md border border-green-400/40 text-green-200 hover:bg-green-600/40"
                onClick={async () => {
                  try {
                    const supabase = await getSupabase();
                    const { data, error } = await supabase.functions.invoke('api-gateway', {
                      body: { endpoint: '/agents/create', method: 'POST', payload: { name: 'New Agent Tab' } }
                    });
                    if (error) throw error;
                    console.log('New tab created:', data);
                  } catch (error) {
                    console.error('Failed to create tab:', error);
                  }
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Tab
              </Button>
            </div>
          </div>
        </div>

  {/* Content with proper top padding */}
  <main role="main" aria-label="Main application content" className="pt-40 px-6 space-y-6">
          {activeTab === 'developer' && (
            <div className="space-y-6">
              <Card className="bg-gray-900/50 border-gray-700">
                <CardHeader>
                  <CardTitle className="text-white flex items-center gap-2">
                    <Code className="w-5 h-5" />
                    Developer Tools Suite
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="h-20 flex-col bg-blue-600/20 border border-blue-400/40 hover:bg-blue-600/30">
                          <FileEdit className="w-6 h-6 mb-2" />
                          Enhanced File Editor
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-none w-[95vw] h-[95vh] p-0">
                          <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading editor…</div>}>
                            <EnhancedFileEditor 
                              filePath="src/components/AppLayout.tsx" 
                              onClose={() => {}} 
                            />
                          </Suspense>
                        </DialogContent>
                    </Dialog>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="h-20 flex-col bg-red-600/20 border border-red-400/40 hover:bg-red-600/30">
                          <Bug className="w-6 h-6 mb-2" />
                          Troubleshooting Tools
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-6xl w-full max-h-[90vh] p-0 overflow-auto">
                        <div className="p-6">
                          <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading tools…</div>}>
                            <TroubleshootingTools />
                          </Suspense>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Dialog>
                      <DialogTrigger asChild>
                        <Button className="h-20 flex-col bg-emerald-600/20 border border-emerald-400/40 hover:bg-emerald-600/30">
                          <Monitor className="w-6 h-6 mb-2" />
                          How to Run Locally
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-2xl w-full">
                        <DialogHeader>
                          <DialogTitle>How to run locally</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-3 text-sm text-gray-200">
                          <div>
                            <div className="font-semibold">1) Install + Dev</div>
                            <pre className="bg-black/40 rounded p-2 mt-1">npm i
npm run dev</pre>
                          </div>
                          <div>
                            <div className="font-semibold">2) Start services (optional)</div>
                            <pre className="bg-black/40 rounded p-2 mt-1">node tools/dev_servers/start_all.cjs
# stop: node tools/dev_servers/stop_all.cjs</pre>
                          </div>
                          <div>
                            <div className="font-semibold">3) Quick smoke</div>
                            <pre className="bg-black/40 rounded p-2 mt-1">node tools/nanobot_actions/ui_smoke.cjs
node tools/playwright_launch_test.cjs</pre>
                          </div>
                          <div>
                            <div className="font-semibold">Artifacts & Notes</div>
                            <ul className="list-disc list-inside text-gray-300">
                              <li>Traces/screens: tools/observe_artifacts/</li>
                              <li>Services: tools/dev_servers/ (ml, generator, webhook)</li>
                              <li>Vite copies public/ → dist/ (public/vendor/** → dist/vendor/**)</li>
                            </ul>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>

                    <Button 
                      className="h-20 flex-col bg-green-600/20 border border-green-400/40 hover:bg-green-600/30"
                      onClick={() => {
                        setEditingFile('src/components/AppLayout.tsx');
                        setShowFileEditor(true);
                      }}
                    >
                      <Monitor className="w-6 h-6 mb-2" />
                      Control Panel
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              <Suspense fallback={<div className="p-4 text-center text-sm text-gray-400">Loading developer panel…</div>}>
                <DeveloperControlPanel />
              </Suspense>
              {/* Mount the dev toolbar behind a flag so tests and dev can use it. */}
              { (import.meta.env.DEV || import.meta.env.VITE_SHOW_TOOLBAR === '1') && (
                <div className="mt-4">
                  <ToolbarDevPanel />
                </div>
              ) }
              
              {showFileEditor && (
                <EnhancedFileEditor 
                  filePath={editingFile} 
                  onClose={() => setShowFileEditor(false)} 
                />
              )}
            </div>
          )}
          {activeTab === 'home' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading…</div>}>
              <EndpointPowerGrid />
            </Suspense>
          )}
          {activeTab === 'command-center' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading command center…</div>}>
              <CommandCenter />
            </Suspense>
          )}
          {activeTab === 'ml-optimizer' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading optimizer…</div>}>
              <MLSystemOptimizer />
            </Suspense>
          )}
          {activeTab === 'agency-generator' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading agency generator…</div>}>
              <AgencyGenerator />
            </Suspense>
          )}
          {activeTab === 'ai-chat' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading AI chat…</div>}>
              <ImprovedAIChat />
            </Suspense>
          )}
          {activeTab === 'services' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading services…</div>}>
              <ServicesPage />
            </Suspense>
          )}
          {activeTab === 'pricing' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading pricing…</div>}>
              <Pricing />
            </Suspense>
          )}
          {activeTab === 'database' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading database manager…</div>}>
              <DatabaseManager />
            </Suspense>
          )}
          {activeTab === 'code-editor' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading editor…</div>}>
              <CodeEditor />
            </Suspense>
          )}
          {activeTab === 'network' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading network manager…</div>}>
              <NetworkManager />
            </Suspense>
          )}
          {activeTab === 'users' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading users…</div>}>
              <UserManager />
            </Suspense>
          )}
          {activeTab === 'terminal' && (
            <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading terminal…</div>}>
              <TerminalAccess />
            </Suspense>
          )}
          {activeTab === 'tools' && (
            <div className="p-8 bg-black/30 backdrop-blur-md border border-white/20 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Wrench className="w-6 h-6 text-red-400" />
                  <h2 className="text-2xl font-bold text-blue-200">Advanced Tools</h2>
                </div>
                <Button className="bg-green-600/30 border border-green-400/40 text-green-200 hover:bg-green-600/40">
                  <Settings className="w-4 h-4 mr-2" />
                  Add Tool
                </Button>
              </div>
              <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading tools hub…</div>}>
                <EnhancedToolsHub />
              </Suspense>
            </div>
          )}
          {activeTab === 'bots' && (
            <div className="p-8 bg-black/30 backdrop-blur-md border border-white/20 rounded-xl">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <Settings className="w-6 h-6 text-indigo-400" />
                  <h2 className="text-2xl font-bold text-blue-200">Bot Management</h2>
                </div>
                <Button className="bg-green-600/30 border border-green-400/40 text-green-200 hover:bg-green-600/40">
                  <Settings className="w-4 h-4 mr-2" />
                  Add Bot
                </Button>
              </div>
              <Suspense fallback={<div className="p-6 text-center text-sm text-gray-400">Loading agent display…</div>}>
                <SuperAdvancedAgentDisplay />
              </Suspense>
            </div>
          )}

          {/* Floating Developer Quick Access */}
          <div className="fixed bottom-6 left-6 z-50">
            <Button
              onClick={() => setActiveTab('developer')}
              className="p-4 bg-gradient-to-r from-red-600 to-orange-600 hover:from-red-500 hover:to-orange-500 rounded-full shadow-2xl hover:shadow-red-500/50 transition-all duration-300 hover:scale-110"
              aria-label="Open developer panel"
            >
              <span className="sr-only">Open developer panel</span>
              <FileEdit className="w-6 h-6 text-white" />
            </Button>
          </div>
  </main>
      </div>
    </div>
  );
};

export default AppLayout;
