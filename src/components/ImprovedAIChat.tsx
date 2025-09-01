// HYDN_TAGS: ["component","improvedaichat","hydn"]
import React, { useState, useEffect, useRef } from 'react';
import ChatArea from './ChatArea';
import PlaywrightLauncher from './PlaywrightLauncher';
import { Card, CardContent } from './ui/card';
import { Button } from './ui/button';
import { Badge } from './ui/badge';
import Brain from 'lucide-react/dist/esm/icons/brain.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import Code from 'lucide-react/dist/esm/icons/code.js';
import MessageSquare from 'lucide-react/dist/esm/icons/message-square.js';
import Lightbulb from 'lucide-react/dist/esm/icons/lightbulb.js';

interface Message {
  id: string;
  content: string;
  sender: string;
  avatar: string;
  timestamp: string;
  isAI?: boolean;
  isOwn?: boolean;
  type?: 'text' | 'code' | 'suggestion';
}

const ImprovedAIChat: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      content: '💰 **Alpha AI Cash System Online!** 💰\n\nWelcome to the most advanced AI cash generation system! I can help you:\n\n🚀 **Generate Revenue Streams**\n💳 **Process Payments & Invoices** \n🤖 **Automate Money-Making Tasks**\n📈 **Scale Your Business Operations**\n⚡ **Lightning-Fast Transactions**\n\nI understand context, learn from interactions, and can help you build profitable automation systems. Ready to make some Alpha AI Cash? What\'s your first money-making goal?',
      sender: 'Alpha AI Cash Assistant',
      avatar: 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756451955886_b4d91159.webp',
      timestamp: new Date().toLocaleTimeString(),
      isAI: true,
      type: 'text'
    }
  ]);

  const [playwrightStatus, setPlaywrightStatus] = useState<'idle' | 'launching' | 'running' | 'error'>('idle');
  const [isPlaywrightLaunched, setIsPlaywrightLaunched] = useState(false);
  const [isTyping, setIsTyping] = useState(false);
  const conversationContext = useRef<string[]>([]);

  const addMessage = (content: string, isOwn: boolean = false, type: 'text' | 'code' | 'suggestion' = 'text') => {
    const newMessage: Message = {
      id: Date.now().toString(),
      content,
      sender: isOwn ? 'You' : 'AI Assistant',
      avatar: isOwn 
        ? 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756451957618_f743b3a9.webp'
        : 'https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756451955886_b4d91159.webp',
      timestamp: new Date().toLocaleTimeString(),
      isAI: !isOwn,
      isOwn,
      type
    };
    setMessages(prev => [...prev, newMessage]);
  };

  const getIntelligentResponse = (message: string, context: string[]): { response: string; type: 'text' | 'code' | 'suggestion' } => {
    const lowerMessage = message.toLowerCase();
    
    // Money/cash related queries - Alpha AI Cash focus
    if (lowerMessage.includes('money') || lowerMessage.includes('cash') || lowerMessage.includes('revenue') || lowerMessage.includes('profit')) {
      return {
        response: `💰 **Alpha AI Cash Generation Activated!** 💰\n\nI can help you make money through:\n\n🚀 **Automated Revenue Streams**\n• Social media automation for affiliate marketing\n• Web scraping for lead generation\n• E-commerce automation and dropshipping\n• Content creation and monetization\n\n💳 **Payment Processing & Invoicing**\n• Stripe, PayPal, Apple Pay integration\n• Automated invoice generation\n• Subscription billing systems\n• Transaction tracking and analytics\n\n📈 **Business Scaling**\n• Customer acquisition automation\n• Sales funnel optimization\n• Email marketing campaigns\n• Performance analytics\n\nWhat's your target monthly income goal? Let's build a system to achieve it!`,
        type: 'text'
      };
    }

    // Payment related queries
    if (lowerMessage.includes('payment') || lowerMessage.includes('invoice') || lowerMessage.includes('checkout')) {
      return {
        response: `💳 **Alpha AI Payment System Ready!**\n\nOur advanced payment processing includes:\n\n• **Multi-Gateway Support**: Stripe, PayPal, Apple Pay, Cash App\n• **Smart Invoicing**: Automated calculations, tax handling, recurring billing\n• **Real-Time Processing**: Instant payment confirmation and tracking\n• **Revenue Analytics**: Detailed transaction reports and insights\n• **Test Mode**: Safe development environment\n\nReady to start processing payments and generating cash? What type of payment system do you need?`,
        type: 'text'
      };
    }
    
    // Automation queries
    if (lowerMessage.includes('automate') || lowerMessage.includes('script') || lowerMessage.includes('bot')) {
      return {
        response: `🤖 **Alpha AI Automation Engine Online!**\n\nI can build money-making automation for:\n\n• **Social Media**: Auto-posting, engagement, follower growth\n• **E-commerce**: Product listing, order processing, inventory management\n• **Lead Generation**: Web scraping, contact extraction, email campaigns\n• **Content Creation**: Blog posts, social content, video descriptions\n• **Trading/Crypto**: Market analysis, automated trading signals\n\nEach automation is designed to generate revenue. What business process should we automate first?`,
        type: 'text'
      };
    }
    
    // Business/scaling queries
    if (lowerMessage.includes('business') || lowerMessage.includes('scale') || lowerMessage.includes('grow')) {
      return {
        response: `📈 **Alpha AI Business Growth System!**\n\nLet's scale your business with AI:\n\n🎯 **Customer Acquisition**\n• Automated lead generation and nurturing\n• Social media marketing campaigns\n• SEO optimization and content marketing\n\n💼 **Operations Automation**\n• Customer service chatbots\n• Order processing and fulfillment\n• Inventory management systems\n\n📊 **Analytics & Optimization**\n• Performance tracking dashboards\n• A/B testing automation\n• Revenue optimization strategies\n\nWhat's your current monthly revenue? Let's 10x it with AI automation!`,
        type: 'text'
      };
    }
    
    // Coding help with cash focus
    if (lowerMessage.includes('code') || lowerMessage.includes('programming') || lowerMessage.includes('debug')) {
      return {
        response: `💻 **Alpha AI Coding for Cash!**\n\nHere's a money-making code example:\n\n\`\`\`javascript\n// Alpha AI Revenue Generator\nconst generateRevenue = async (strategy) => {\n  const strategies = {\n    affiliate: await affiliateMarketing(),\n    ecommerce: await dropshippingBot(),\n    saas: await subscriptionSystem(),\n    crypto: await tradingSignals()\n  };\n  \n  const revenue = await strategies[strategy].execute();\n  return {\n    dailyEarnings: revenue.daily,\n    monthlyProjection: revenue.daily * 30,\n    scalingPotential: revenue.daily * 100\n  };\n};\n\`\`\`\n\nWhat type of revenue-generating code should we build?`,
        type: 'code'
      };
    }
    
    // Default Alpha AI Cash responses
    const cashResponses = [
      "💰 **Alpha AI Cash Opportunity Detected!** I can help you turn this into a money-making system. What's your revenue target?",
      "🚀 **Revenue Generation Mode!** Based on our conversation, I see multiple ways to monetize this. Let's build something profitable!",
      "💎 **Alpha AI Wealth Builder!** Every problem is a business opportunity. How can we turn this into recurring income?",
      "⚡ **Cash Flow Accelerator!** I'm analyzing the best profit strategies for your situation. Ready to scale up?"
    ];
    
    return {
      response: cashResponses[Math.floor(Math.random() * cashResponses.length)],
      type: 'suggestion'
    };
  };

  const handleSendMessage = (message: string) => {
    addMessage(message, true);
    conversationContext.current.push(message);
    
    setIsTyping(true);
    
    // Simulate more realistic AI thinking time
    setTimeout(() => {
      const { response, type } = getIntelligentResponse(message, conversationContext.current);
      setIsTyping(false);
      addMessage(response, false, type);
      conversationContext.current.push(response);
    }, 1500 + Math.random() * 1000); // 1.5-2.5 seconds for more realistic timing
  };

  type LaunchConfig = { browser: string; headless: boolean; viewport: { width: number; height: number } };
  const handlePlaywrightLaunch = (config: LaunchConfig) => {
    setPlaywrightStatus('launching');
    addMessage('🚀 Launching browser with your configuration... This may take a moment.', false);
    
    setTimeout(() => {
      setPlaywrightStatus('running');
      setIsPlaywrightLaunched(true);
      addMessage('✅ Perfect! Your browser is now running and ready for automation. I can now:\n\n• Navigate to any website\n• Fill forms and click buttons\n• Extract data and take screenshots\n• Learn from your interactions\n\nWhere would you like to go first? Just tell me a website URL or what you want to accomplish!', false);
    }, 3000);
  };

  const quickActions = [
    { icon: <Globe className="w-4 h-4" />, label: 'Make Money Online', action: () => handleSendMessage('Show me how to make money online') },
    { icon: <MessageSquare className="w-4 h-4" />, label: 'Alpha AI Cash', action: () => handleSendMessage('Generate cash with AI automation') },
    { icon: <Code className="w-4 h-4" />, label: 'Revenue Code', action: () => handleSendMessage('Write code to generate revenue') },
    { icon: <Zap className="w-4 h-4" />, label: 'Profit Automation', action: () => handleSendMessage('Automate my business for profit') }
  ];

  return (
    <div className="flex h-screen bg-gray-900">
      <div className="flex-1 flex">
        <ChatArea
          chatId="improved-ai-assistant"
          chatName="Advanced AI Assistant"
          chatAvatar="https://d64gsuwffb70l.cloudfront.net/68b1516a9704455b4c55c0dd_1756451955886_b4d91159.webp"
          isAI={true}
          messages={messages}
          onSendMessage={handleSendMessage}
        />
      </div>
      
      <div className="w-80 bg-gray-800 border-l border-gray-700 p-4 space-y-4">
        <PlaywrightLauncher
          onLaunch={handlePlaywrightLaunch}
          isLaunched={isPlaywrightLaunched}
          status={playwrightStatus}
        />
        
        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Brain className="w-5 h-5 text-blue-400" />
              <h3 className="text-white font-semibold">AI Status</h3>
              <Badge variant="secondary" className="bg-green-600 text-white">Online</Badge>
            </div>
            {isTyping && (
              <div className="text-sm text-blue-400 mb-2 flex items-center gap-2">
                <div className="animate-pulse">●</div>
                AI is thinking...
              </div>
            )}
            <div className="text-sm text-gray-300">
              Context-aware responses • Real-time learning • Multi-task capable
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gray-800 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-3">
              <Lightbulb className="w-5 h-5 text-yellow-400" />
              <h3 className="text-white font-semibold">Quick Actions</h3>
            </div>
            <div className="space-y-2">
              {quickActions.map((action, index) => (
                <Button
                  key={index}
                  variant="ghost"
                  size="sm"
                  className="w-full justify-start text-gray-300 hover:text-white hover:bg-gray-700"
                  onClick={action.action}
                >
                  {action.icon}
                  <span className="ml-2">{action.label}</span>
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ImprovedAIChat;