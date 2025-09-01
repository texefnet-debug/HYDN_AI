// HYDN_TAGS: ["component","servicespage","hydn"]
import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import Bot from 'lucide-react/dist/esm/icons/bot.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import Brain from 'lucide-react/dist/esm/icons/brain.js';
import Globe from 'lucide-react/dist/esm/icons/globe.js';
import Shield from 'lucide-react/dist/esm/icons/shield.js';
import Rocket from 'lucide-react/dist/esm/icons/rocket.js';

const ServicesPage: React.FC = () => {
  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <div className="text-center space-y-6 py-12">
        <div className="flex justify-center mb-6">
          <div className="p-6 bg-gradient-to-r from-blue-600 to-purple-600 rounded-2xl">
            <Bot className="w-16 h-16 text-blue-200" />
          </div>
        </div>
        <h1 className="text-5xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          AI Agent Services
        </h1>
        <p className="text-xl text-gray-200 max-w-3xl mx-auto">
          Advanced AI automation platform designed for intelligent agents to create, manage, and monetize e-books and online courses autonomously.
        </p>
        <div className="flex justify-center gap-4 mt-8">
          <button className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-blue-200 rounded-lg font-semibold hover:shadow-lg transition-all">
            Deploy Agents
          </button>
          <button className="px-8 py-3 border border-white/30 text-gray-200 rounded-lg font-semibold hover:bg-white/10 transition-all">
            View Tools
          </button>
        </div>
      </div>

      {/* Stats Section */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-blue-400">10+</div>
            <div className="text-gray-300">Active Agents</div>
          </CardContent>
        </Card>
        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-purple-400">25/sec</div>
            <div className="text-gray-300">ML Tasks</div>
          </CardContent>
        </Card>
        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-green-400">99.9%</div>
            <div className="text-gray-300">Uptime</div>
          </CardContent>
        </Card>
        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200">
          <CardContent className="p-6 text-center">
            <div className="text-3xl font-bold text-yellow-400">24/7</div>
            <div className="text-gray-300">Monitoring</div>
          </CardContent>
        </Card>
      </div>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200 hover:bg-black/30 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-200">
              <Brain className="w-6 h-6 text-blue-400" />
              E-Book Creation Engine
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300">AI agents autonomously research, write, and format professional e-books for maximum revenue generation.</p>
          </CardContent>
        </Card>

        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200 hover:bg-black/30 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-200">
              <Zap className="w-6 h-6 text-yellow-400" />
              Course Automation Hub
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300">Automated course creation with video scripts, quizzes, and marketing materials for online education platforms.</p>
          </CardContent>
        </Card>

        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200 hover:bg-black/30 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-200">
              <Globe className="w-6 h-6 text-green-400" />
              Multi-Platform Publishing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300">Deploy content across Amazon KDP, Udemy, Teachable, and other platforms simultaneously.</p>
          </CardContent>
        </Card>

        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200 hover:bg-black/30 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-200">
              <Shield className="w-6 h-6 text-purple-400" />
              Revenue Optimization
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300">AI-driven pricing strategies and market analysis to maximize profit margins and sales velocity.</p>
          </CardContent>
        </Card>

        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200 hover:bg-black/30 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-200">
              <Rocket className="w-6 h-6 text-red-400" />
              Autonomous Marketing
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300">Automated social media campaigns, email sequences, and affiliate recruitment for passive income.</p>
          </CardContent>
        </Card>

        <Card className="bg-black/20 backdrop-blur-md border border-white/20 text-gray-200 hover:bg-black/30 transition-all">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-gray-200">
              <Bot className="w-6 h-6 text-cyan-400" />
              Agent Orchestration
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-300">Deploy specialized AI agents for research, writing, design, marketing, and customer service automation.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default ServicesPage;