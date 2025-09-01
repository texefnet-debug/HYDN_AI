// HYDN_TAGS: ["component","endpointpowergrid","hydn"]
import React, { useState, lazy, Suspense } from 'react';
import { getSupabase } from '@/lib/supabase';
import { bootup } from '../../services/training_gym';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
// lazy-load heavier panels to reduce initial bundle
const SocialMediaAutomator = lazy(() => import('./SocialMediaAutomator'));
const FacebookGroupCreator = lazy(() => import('./FacebookGroupCreator'));
const AILearningSystem = lazy(() => import('./AILearningSystem'));
const UniversalLearningSystem = lazy(() => import('./UniversalLearningSystem'));
const EnhancedPaymentSystem = lazy(() => import('./EnhancedPaymentSystem'));
import { AgentManager } from './AgentManager';
import { GPTv2k6 } from '../../services/gptv2k6';
import { record, getLogs } from '../../services/golden_logs';
import FeatureButton from './FeatureButton';
import { hooks } from '../../services/expansion_hooks';
import { AgentStatus } from './AgentStatus';
const SuperAdvancedAgentDisplay = lazy(() => import('./SuperAdvancedAgentDisplay'));
const TrainingGym = lazy(() => import('./TrainingGym'));
const RevenueViewer = lazy(() => import('./RevenueViewer'));
const CommandCenter = lazy(() => import('./CommandCenter'));
const APIKeyManager = lazy(() => import('./APIKeyManager'));
const ModelSelector = lazy(() => import('./ModelSelector'));
const AdvancedFeatures = lazy(() => import('./AdvancedFeatures'));
const VirtualMonitorDisplay = lazy(() => import('./VirtualMonitorDisplay'));
const APIStatusChecker = lazy(() => import('./APIStatusChecker'));
const EnhancedToolsHub = lazy(() => import('./EnhancedToolsHub'));
const MLTaskFeeder = lazy(() => import('./MLTaskFeeder').then(m => ({ default: m.MLTaskFeeder })));
const TerminalAccess = lazy(() => import('./TerminalAccess').then(m => ({ default: m.TerminalAccess })));
const MLSystemOptimizer = lazy(() => import('./MLSystemOptimizer').then(m => ({ default: m.MLSystemOptimizer })));
const UniversalLogger = lazy(() => import('./UniversalLogger').then(m => ({ default: m.UniversalLogger })));
const ErrorLogger = lazy(() => import('./ErrorLogger').then(m => ({ default: m.ErrorLogger })));
import Brain from 'lucide-react/dist/esm/icons/brain.js';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import CreditCard from 'lucide-react/dist/esm/icons/credit-card.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Bot from 'lucide-react/dist/esm/icons/bot.js';
import Users from 'lucide-react/dist/esm/icons/users.js';
import Monitor from 'lucide-react/dist/esm/icons/monitor.js';
import Key from 'lucide-react/dist/esm/icons/key.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Cpu from 'lucide-react/dist/esm/icons/cpu.js';
import Wrench from 'lucide-react/dist/esm/icons/wrench.js';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import { Button } from './ui/button';

const EndpointPowerGrid: React.FC = () => {
  const [language] = useState<'en' | 'es'>('en');
  
  const getText = (en: string, es: string) => language === 'en' ? en : es;
  const [customTabs, setCustomTabs] = useState<Array<{id:string,label:string}>>([]);
  const [activeTab, setActiveTab] = useState<string>('agents');

  function addTab() {
    const label = window.prompt('New page name') || `Page ${customTabs.length + 1}`;
    const id = `custom-${Date.now()}`;
    const next = [...customTabs, { id, label }];
    setCustomTabs(next);
    setActiveTab(id);
  }

  function removeTab(id:string){
    const next = customTabs.filter(t=>t.id!==id);
    setCustomTabs(next);
    if(activeTab===id) setActiveTab('agents');
  }

  return (
    <div className="space-y-6">
      {/* Platform & Agent Status */}
      <div className="mb-6">
        <AgentStatus />
      </div>

      {/* Main Interface */}
  <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        {/* Horizontal Scrollable Button Navigation */}
        <TabsList className="mb-6 overflow-x-auto bg-transparent p-0 h-auto">
          <div className="flex gap-3 min-w-max pb-2 px-1">
            <TabsTrigger 
              value="command-center" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Monitor className="w-4 h-4" />
              {getText('Command', 'Comando')}
            </TabsTrigger>
            <TabsTrigger 
              value="ml-tasks" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Brain className="w-4 h-4" />
              {getText('ML Tasks', 'Tareas ML')}
            </TabsTrigger>
            <TabsTrigger 
              value="terminal" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Cpu className="w-4 h-4" />
              {getText('Terminal', 'Terminal')}
            </TabsTrigger>
            <TabsTrigger 
              value="ml-optimizer" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Zap className="w-4 h-4" />
              {getText('ML Optimizer', 'Optimizador ML')}
            </TabsTrigger>
            <TabsTrigger 
              value="system-logs" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Settings className="w-4 h-4" />
              {getText('System Logs', 'Logs Sistema')}
            </TabsTrigger>
            <TabsTrigger 
              value="api-keys" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Key className="w-4 h-4" />
              {getText('API', 'API')}
            </TabsTrigger>
            <TabsTrigger 
              value="models" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Brain className="w-4 h-4" />
              {getText('Models', 'Modelos')}
            </TabsTrigger>
            <TabsTrigger 
              value="agents" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Users className="w-4 h-4" />
              {getText('Agents', 'Agentes')}
            </TabsTrigger>
            <TabsTrigger 
              value="universal" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Globe className="w-4 h-4" />
              {getText('Universal', 'Universal')}
            </TabsTrigger>
            <TabsTrigger 
              value="social" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Zap className="w-4 h-4" />
              {getText('Social', 'Social')}
            </TabsTrigger>
            <TabsTrigger 
              value="learning" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Brain className="w-4 h-4" />
              {getText('Learning', 'Aprendizaje')}
            </TabsTrigger>
            <TabsTrigger 
              value="payments" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <CreditCard className="w-4 h-4" />
              {getText('Payments', 'Pagos')}
            </TabsTrigger>
            <TabsTrigger 
              value="training-gym" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <Bot className="w-4 h-4" />
              {getText('Training Gym', 'Gimnasio')}
            </TabsTrigger>
            <TabsTrigger 
              value="revenue" 
              className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
            >
              <CreditCard className="w-4 h-4" />
              {getText('Revenue', 'Ingresos')}
            </TabsTrigger>
            {customTabs.map(tab => (
              <TabsTrigger
                key={tab.id}
                value={tab.id}
                className="flex items-center gap-2 px-4 py-2 rounded-lg bg-gradient-to-r from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-purple-200 hover:bg-purple-600/20 data-[state=active]:bg-purple-600/30 data-[state=active]:text-white whitespace-nowrap min-w-fit"
              >
                {tab.label}
              </TabsTrigger>
            ))}
          </div>
          <div className="ml-auto flex items-center pr-2">
            <a href="/gym" className="mr-2 px-3 py-1 rounded bg-purple-600 text-white text-sm hover:bg-purple-700">➜ Gym</a>
            <a href="/generators" className="mr-2 px-3 py-1 rounded bg-indigo-600 text-white text-sm hover:bg-indigo-700">⚡ Generators</a>
            <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={addTab}>
              <Plus className="w-4 h-4 mr-1" />
              {getText('Add Page', 'Agregar Página')}
            </Button>
          </div>
        </TabsList>
          <div className="mt-4">
          <Button size="sm" onClick={() => hooks.addHook(async (ctx: unknown) => { (record as unknown as (obj: unknown) => void)({ hook: true, ctx }); })} className="bg-indigo-600">Register Test Hook</Button>
        </div>
        
        
        {/* ML Tasks Tab */}
        <TabsContent value="ml-tasks" className="space-y-6">
          <Card className="bg-gradient-to-br from-purple-900/40 to-pink-900/40 backdrop-blur-md border border-purple-400/30 text-white">
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-6 h-6" />
                {getText('ML Task Feeder', 'Alimentador de Tareas ML')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Train ML" action={() => GPTv2k6.command('ML', 'train', { dataset: 'bootcamp' })} />
                <FeatureButton label="Optimize ML" action={() => GPTv2k6.command('ML', 'optimize', { threads: 32 })} />
                <FeatureButton label="Customize ML" action={() => bootup('ML', 'multi-niche')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading ML Task Feeder…</div>}>
              <MLTaskFeeder />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>


        {/* Terminal Tab */}
        <TabsContent value="terminal" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Cpu className="w-6 h-6" />
                {getText('Terminal Access', 'Acceso Terminal')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Spawn Shell" action={() => GPTv2k6.command('MetaEngineer', 'design', { tool: 'shell' })} />
                <FeatureButton label="Customize Terminal" action={() => bootup('Terminal', 'custom')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading Terminal…</div>}>
              <TerminalAccess />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* ML Optimizer Tab */}
        <TabsContent value="ml-optimizer" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Zap className="w-6 h-6" />
                {getText('ML System Optimizer', 'Optimizador Sistema ML')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Analyze System" action={() => GPTv2k6.command('ML', 'optimize', { scope: 'system' })} />
                <FeatureButton label="Tune Hyper" action={() => GPTv2k6.command('ML', 'optimize', { tune: true })} />
                <FeatureButton label="Customize Optimizer" action={() => bootup('ML-Optimizer', 'tuner')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading ML Optimizer…</div>}>
              <MLSystemOptimizer />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* System Logs Tab */}
        <TabsContent value="system-logs" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
              <CardHeader className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-6 h-6" />
                  {getText('Universal Logger', 'Logger Universal')}
                </CardTitle>
                <div className="flex gap-2">
                  <FeatureButton label="Export Logs" action={() => record({ action: 'export', logs: getLogs() })} />
                  <FeatureButton label="Customize Logs" action={() => bootup('Logs', 'formatting')} />
                </div>
              </CardHeader>
              <CardContent>
                <pre className="text-xs whitespace-pre-wrap max-h-64 overflow-auto bg-black/30 p-2 rounded">
                  {JSON.stringify(getLogs() as unknown, null, 2)}
                </pre>
              </CardContent>
            </Card>
            <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-6 h-6" />
                  {getText('Error Logger', 'Logger de Errores')}
                </CardTitle>
              </CardHeader>
              <CardContent>
                  <Suspense fallback={<div>Loading Error Logger…</div>}>
                <ErrorLogger />
                  </Suspense>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* Command Center Tab */}
        <TabsContent value="command-center" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Monitor className="w-6 h-6" />
                {getText('Virtual Monitor Display', 'Pantallas Virtuales de Monitoreo')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Snapshot" action={() => GPTv2k6.command('MetaEngineer', 'design', { tool: 'snapshot' })} />
                <FeatureButton label="Customize Monitor" action={() => bootup('Monitor', 'display')} />
              </div>
            </CardHeader>
            <CardContent>
          <Suspense fallback={<div>Loading Virtual Monitor…</div>}>
              <VirtualMonitorDisplay />
          </Suspense>
            </CardContent>
          </Card>
        <Suspense fallback={<div>Loading Command Center…</div>}>
          <CommandCenter />
        </Suspense>
        </TabsContent>

        {/* API Keys Tab */}
        <TabsContent value="api-keys" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Key className="w-6 h-6" />
                {getText('API Status & Management', 'Estado y Gestión de API')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Rotate Keys" action={() => GPTv2k6.command('MetaEngineer', 'design', { tool: 'rotate-keys' })} />
                <FeatureButton label="Test API" action={() => GPTv2k6.command('MetaEngineer', 'design', { tool: 'api-test' })} />
                <FeatureButton label="Customize API" action={() => bootup('API', 'security')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading API Status…</div>}>
              <APIStatusChecker />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Models Tab */}
        <TabsContent value="models" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Brain className="w-6 h-6" />
                {getText('AI Model Selection', 'Selección de Modelos IA')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Reload Models" action={() => GPTv2k6.command('ML', 'optimize', { action: 'reload-models' })} />
                <FeatureButton label="Test Model" action={() => GPTv2k6.command('ML', 'analyze', { sample: true })} />
                <FeatureButton label="Customize Model" action={() => bootup('Model', 'tweaks')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading Model Selector…</div>}>
              <ModelSelector onModelSelect={(model) => console.log('Selected model:', model)} />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Agents Tab */}
        <TabsContent value="agents" className="space-y-6">
          <div className="flex justify-end mb-2">
            <div className="flex gap-2">
              <FeatureButton label="Spawn Agent" action={() => GPTv2k6.command('MetaEngineer', 'design', { schema: 'agent' })} />
              <FeatureButton label="Customize Agent" action={() => bootup('Agent', 'special')} />
              <FeatureButton label="Boot Agent" action={() => GPTv2k6.command('ML', 'train', { dataset: 'agent-seed' })} />
            </div>
          </div>
      <Suspense fallback={<div>Loading Agents…</div>}>
          <SuperAdvancedAgentDisplay 
            agents={[
              { id: '1', name: 'Web Scraper Agent', isActive: true, logs: ['System initialized', 'Browser launched', 'Ready for web automation'], avatar: '🕷️' },
              { id: '2', name: 'Social Media Bot', isActive: true, logs: ['Connected to platforms', 'Monitoring feeds', 'Auto-posting enabled'], avatar: '🤖' },
              { id: '3', name: 'Data Analyst AI', isActive: true, logs: ['Processing datasets', 'Running analytics', 'Generating insights'], avatar: '📊' },
              { id: '4', name: 'Content Creator', isActive: true, logs: ['AI writing active', 'Template loaded', 'Content generation ready'], avatar: '✍️' },
              { id: '5', name: 'Email Automator', isActive: false, logs: ['Standby mode', 'Waiting for campaigns'], avatar: '📧' },
              { id: '6', name: 'SEO Optimizer', isActive: true, logs: ['Keyword analysis running', 'Site crawling', 'Optimization suggestions ready'], avatar: '🔍' },
              { id: '7', name: 'Payment Processor', isActive: false, logs: ['Payment gateway connected', 'Standby for transactions'], avatar: '💳' },
              { id: '8', name: 'Customer Support AI', isActive: true, logs: ['Chat system online', 'Knowledge base loaded', 'Ready to assist'], avatar: '🎧' },
              { id: '9', name: 'Video Generator', isActive: false, logs: ['Video engine standby', 'Templates loaded'], avatar: '🎬' },
              { id: '10', name: 'Translation Bot', isActive: true, logs: ['Multi-language support active', 'Translation models loaded'], avatar: '🌍' }
            ]}
            onClose={() => {}}
            onCommand={(command, agentId) => console.log('Command:', command, 'Agent:', agentId)}
          />
      </Suspense>
        </TabsContent>

        {/* Universal Learning Tab */}
        <TabsContent value="universal" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2 text-xl">
                <Globe className="w-6 h-6" />
                {getText('Universal Website Learning', 'Aprendizaje Universal de Sitios Web')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Design Schema" action={() => GPTv2k6.command('MetaEngineer', 'design', { schema: 'new agent' })} />
                <FeatureButton label="Optimize Systems" action={() => GPTv2k6.command('MetaEngineer', 'optimize', { level: 'meta' })} />
                <FeatureButton label="Customize Meta" action={() => bootup('MetaEngineer', 'universal')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading Universal Learning System…</div>}>
              <UniversalLearningSystem />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Social Media Tab */}
        <TabsContent value="social" className="space-y-6">
          <div className="flex justify-between items-center mb-2">
            <div className="text-white">{getText('Social', 'Social')}</div>
            <div className="flex gap-2">
              <FeatureButton label="Auto Post" action={() => GPTv2k6.command('MetaEngineer', 'design', { tool: 'autopost' })} />
              <FeatureButton label="Customize Social" action={() => bootup('Social', 'channels')} />
            </div>
          </div>
          <Tabs defaultValue="automator" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4 bg-black/20 backdrop-blur-md border border-white/20">
              <TabsTrigger value="automator" className="text-white">Social Media Automator</TabsTrigger>
              <TabsTrigger value="facebook-groups" className="text-white">Facebook Groups</TabsTrigger>
            </TabsList>
            
            <TabsContent value="automator">
                <Suspense fallback={<div>Loading Social Media Automator…</div>}>
              <SocialMediaAutomator />
                </Suspense>
            </TabsContent>
            
            <TabsContent value="facebook-groups">
                <Suspense fallback={<div>Loading Facebook Group Creator…</div>}>
              <FacebookGroupCreator />
                </Suspense>
            </TabsContent>
          </Tabs>
        </TabsContent>

        {/* Learning Tab */}
        <TabsContent value="learning" className="space-y-6">
          <div className="flex justify-end mb-2">
            <div className="flex gap-2">
              <FeatureButton label="Run Bootcamp" action={() => bootup('Agent001', 'general')} />
              <FeatureButton label="Customize Learning" action={() => bootup('Learning', 'curriculum')} />
            </div>
          </div>
      <Suspense fallback={<div>Loading AI Learning System…</div>}>
          <AILearningSystem />
      </Suspense>
        </TabsContent>

        {/* Payments Tab */}
        <TabsContent value="payments" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-6 h-6" />
                {getText('Payment Integration', 'Integración de Pagos')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Referral Blast" action={() => GPTv2k6.command('Cash', 'referral', { platform: 'cashapp' })} />
                <FeatureButton label="ClickBank Run" action={() => GPTv2k6.command('Cash', 'affiliate', { platform: 'clickbank' })} />
                <FeatureButton label="Customize Monetization" action={() => bootup('Cash', 'multi-stream')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading Payment System…</div>}>
              <EnhancedPaymentSystem />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Training Gym Tab */}
        <TabsContent value="training-gym" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Bot className="w-6 h-6" />
                {getText('Training Gym', 'Gimnasio')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Open Gym" action={() => bootup('TrainingGym', 'open')} />
                <FeatureButton label="Customize Gym" action={() => bootup('TrainingGym', 'params')} />
              </div>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<div>Loading Training Gym…</div>}>
                <TrainingGym />
              </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Revenue Tab */}
        <TabsContent value="revenue" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-6 h-6" />
                {getText('Revenue Simulator', 'Simulador de Ingresos')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Run Projection" action={() => record({ action: 'revenue_projection' })} />
                <FeatureButton label="Customize Monetization" action={() => bootup('Cash', 'monetization')} />
              </div>
            </CardHeader>
            <CardContent>
              <Suspense fallback={<div>Loading Revenue Viewer…</div>}>
                <RevenueViewer />
              </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Advanced Features Tab */}
        <TabsContent value="advanced" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Cpu className="w-6 h-6" />
                {getText('Advanced AI Features', 'Características IA Avanzadas')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Generate 500 Lines" action={() => GPTv2k6.command('GodOfCode', 'generateCode', { language: 'js', lines: 500 })} />
                <FeatureButton label="Review Repo" action={() => GPTv2k6.command('GodOfCode', 'reviewCode', { repo: 'current' })} />
                <FeatureButton label="Customize Builder" action={() => bootup('GodOfCode', 'meta-engineering')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading Advanced Features…</div>}>
              <AdvancedFeatures />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Tools Tab */}
        <TabsContent value="tools" className="space-y-6">
          <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
            <CardHeader className="flex items-center justify-between">
              <CardTitle className="flex items-center gap-2">
                <Wrench className="w-6 h-6" />
                {getText('Enhanced Tools Hub', 'Centro de Herramientas Mejorado')}
              </CardTitle>
              <div className="flex gap-2">
                <FeatureButton label="Run Tools Audit" action={() => GPTv2k6.command('MetaEngineer', 'design', { tool: 'audit' })} />
                <FeatureButton label="Customize Tools" action={() => bootup('Tools', 'integration')} />
              </div>
            </CardHeader>
            <CardContent>
                <Suspense fallback={<div>Loading Tools Hub…</div>}>
              <EnhancedToolsHub />
                </Suspense>
            </CardContent>
          </Card>
        </TabsContent>
        {customTabs.map(tab => (
          <TabsContent key={tab.id} value={tab.id} className="space-y-6">
            <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-white">
              <CardHeader className="flex items-center justify-between">
                <CardTitle>{tab.label}</CardTitle>
                <div className="flex gap-2">
                  <Button size="sm" onClick={() => removeTab(tab.id)} className="bg-red-600">Remove</Button>
                </div>
              </CardHeader>
              <CardContent>
                <div className="p-2">Custom page: {tab.label}</div>
              </CardContent>
            </Card>
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default EndpointPowerGrid;