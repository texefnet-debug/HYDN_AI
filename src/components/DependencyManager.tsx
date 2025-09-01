// HYDN_TAGS: ["component","dependencymanager","hydn"]
import React, { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import Settings from 'lucide-react/dist/esm/icons/settings.js';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Package from 'lucide-react/dist/esm/icons/package.js';

interface Dependency {
  name: string;
  version: string;
  status: 'installed' | 'pending' | 'error';
}

export const DependencyManager: React.FC = () => {
  const [dependencies, setDependencies] = useState<Dependency[]>([
    { name: 'react', version: '18.2.0', status: 'installed' },
    { name: 'typescript', version: '5.0.0', status: 'installed' },
    { name: 'tailwindcss', version: '3.3.0', status: 'installed' },
    { name: 'vite', version: '4.4.0', status: 'installed' },
    { name: 'supabase', version: '2.38.0', status: 'installed' },
  ]);
  const [newPackage, setNewPackage] = useState('');
  const [newVersion, setNewVersion] = useState('');

  const addDependency = () => {
    if (newPackage.trim()) {
      const newDep: Dependency = {
        name: newPackage.trim(),
        version: newVersion.trim() || 'latest',
        status: 'pending'
      };
      setDependencies(prev => [...prev, newDep]);
      setNewPackage('');
      setNewVersion('');
      
      // Simulate installation
      setTimeout(() => {
        setDependencies(prev => 
          prev.map(dep => 
            dep.name === newDep.name 
              ? { ...dep, status: Math.random() > 0.1 ? 'installed' : 'error' }
              : dep
          )
        );
      }, 2000);
    }
  };

  const removeDependency = (name: string) => {
    setDependencies(prev => prev.filter(dep => dep.name !== name));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'installed': return 'default';
      case 'pending': return 'secondary';
      case 'error': return 'destructive';
      default: return 'outline';
    }
  };

  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" size="sm">
          <Settings className="h-4 w-4" />
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Package className="h-5 w-5" />
            Dependency Manager
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Add New Package</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-2">
                <Input
                  placeholder="Package name"
                  value={newPackage}
                  onChange={(e) => setNewPackage(e.target.value)}
                  className="flex-1"
                />
                <Input
                  placeholder="Version (optional)"
                  value={newVersion}
                  onChange={(e) => setNewVersion(e.target.value)}
                  className="w-32"
                />
                <Button onClick={addDependency} size="sm">
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm">Installed Packages ({dependencies.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {dependencies.map((dep) => (
                  <div key={dep.name} className="flex items-center justify-between p-2 bg-gray-50 rounded">
                    <div className="flex items-center gap-3">
                      <Package className="h-4 w-4 text-gray-500" />
                      <div>
                        <div className="font-medium text-sm">{dep.name}</div>
                        <div className="text-xs text-gray-500">v{dep.version}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getStatusColor(dep.status)}>
                        {dep.status}
                      </Badge>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => removeDependency(dep.name)}
                        className="h-6 w-6 p-0"
                      >
                        <Trash2 className="h-3 w-3" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </DialogContent>
    </Dialog>
  );
};