// HYDN_TAGS: ["component","agencygenerator","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Textarea } from './ui/textarea';
import { Badge } from './ui/badge';
import Building2 from 'lucide-react/dist/esm/icons/building-2.js';
import Zap from 'lucide-react/dist/esm/icons/zap.js';
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign.js';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Library from 'lucide-react/dist/esm/icons/library.js';

const AgencyGenerator: React.FC = () => {
  const [formData, setFormData] = useState({
    agencyName: '',
    niche: '',
    targetAudience: '',
    services: '',
    brandColors: '',
    description: ''
  });

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <div className="text-center mb-8">
        <div className="inline-flex items-center gap-2 mb-4">
          <Building2 className="w-8 h-8 text-blue-400" />
          <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            One-Click AI Agency Generator
          </h1>
        </div>
        <p className="text-gray-300 text-lg max-w-2xl mx-auto">
          Create a complete AI agency in seconds. $100 per agency • $100 per integration
        </p>
        <Badge className="mt-4 bg-green-600/20 text-green-400 border-green-400/30">
          White Label Ready
        </Badge>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Agency Generator Form */}
        <Card className="bg-black/40 backdrop-blur-md border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 flex items-center gap-2">
              <Zap className="w-5 h-5" />
              Agency Details
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <Input
              placeholder="Agency Name"
              value={formData.agencyName}
              onChange={(e) => setFormData({...formData, agencyName: e.target.value})}
              className="bg-black/30 border-white/20 text-blue-200"
            />
            <Input
              placeholder="Niche (e.g., Real Estate, E-commerce)"
              value={formData.niche}
              onChange={(e) => setFormData({...formData, niche: e.target.value})}
              className="bg-black/30 border-white/20 text-blue-200"
            />
            <Input
              placeholder="Target Audience"
              value={formData.targetAudience}
              onChange={(e) => setFormData({...formData, targetAudience: e.target.value})}
              className="bg-black/30 border-white/20 text-blue-200"
            />
            <Textarea
              placeholder="Services Offered (detailed)"
              value={formData.services}
              onChange={(e) => setFormData({...formData, services: e.target.value})}
              className="bg-black/30 border-white/20 text-blue-200 h-24"
            />
            <Input
              placeholder="Brand Colors (hex codes)"
              value={formData.brandColors}
              onChange={(e) => setFormData({...formData, brandColors: e.target.value})}
              className="bg-black/30 border-white/20 text-blue-200"
            />
            <Textarea
              placeholder="Agency Description & Vision"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
              className="bg-black/30 border-white/20 text-blue-200 h-32"
            />
            
            <div className="flex gap-2">
              <Button className="flex-1 bg-blue-600 hover:bg-blue-700 text-blue-200">
                <Zap className="w-4 h-4 mr-2" />
                Generate Agency
              </Button>
              <Button variant="outline" className="border-white/20 text-blue-200 hover:bg-white/10">
                <Settings className="w-4 h-4" />
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Pricing & Features */}
        <Card className="bg-black/40 backdrop-blur-md border-white/20">
          <CardHeader>
            <CardTitle className="text-green-400 flex items-center gap-2">
              <DollarSign className="w-5 h-5" />
              Pricing Model
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-green-600/10 rounded-lg border border-green-400/20">
                <div className="text-2xl font-bold text-green-400">$100</div>
                <div className="text-gray-300 text-sm">Per Agency</div>
              </div>
              <div className="text-center p-4 bg-blue-600/10 rounded-lg border border-blue-400/20">
                <div className="text-2xl font-bold text-blue-400">$100</div>
                <div className="text-gray-300 text-sm">Per Integration</div>
              </div>
            </div>
            
            <div className="space-y-3">
              <h4 className="text-blue-200 font-semibold">Included Features:</h4>
              <ul className="space-y-2 text-gray-300 text-sm">
                <li>• Complete AI Agent Setup</li>
                <li>• Custom Branding & Logo</li>
                <li>• One Monitor Dashboard</li>
                <li>• White Label Rights</li>
                <li>• Basic Automation Tools</li>
                <li>• E-book Creation System</li>
                <li>• Course Generation Tools</li>
              </ul>
            </div>

            <Button className="w-full bg-gradient-to-r from-green-600 to-blue-600 hover:from-green-700 hover:to-blue-700 text-blue-200">
              <Library className="w-4 h-4 mr-2" />
              View Agency Library
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
};

export default AgencyGenerator;