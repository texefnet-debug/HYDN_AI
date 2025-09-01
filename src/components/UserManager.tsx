// HYDN_TAGS: ["component","usermanager","hydn"]
import React, { useState, useEffect } from 'react';
import Users from 'lucide-react/dist/esm/icons/users.js';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import Search from 'lucide-react/dist/esm/icons/search.js';
import Edit from 'lucide-react/dist/esm/icons/edit.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Shield from 'lucide-react/dist/esm/icons/shield.js';
import Crown from 'lucide-react/dist/esm/icons/crown.js';
import User from 'lucide-react/dist/esm/icons/user.js';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';

const UserManager: React.FC = () => {
  const [users, setUsers] = useState([
    { id: 1, name: 'Alex Chen', email: 'alex@hydn.ai', role: 'admin', status: 'active', lastActive: '2 min ago', avatar: 'AC' },
    { id: 2, name: 'Sarah Johnson', email: 'sarah@hydn.ai', role: 'moderator', status: 'active', lastActive: '5 min ago', avatar: 'SJ' },
    { id: 3, name: 'Mike Rodriguez', email: 'mike@hydn.ai', role: 'user', status: 'inactive', lastActive: '2 hours ago', avatar: 'MR' },
    { id: 4, name: 'Emma Wilson', email: 'emma@hydn.ai', role: 'user', status: 'active', lastActive: '1 min ago', avatar: 'EW' },
    { id: 5, name: 'David Kim', email: 'david@hydn.ai', role: 'developer', status: 'active', lastActive: '30 sec ago', avatar: 'DK' },
    { id: 6, name: 'Lisa Zhang', email: 'lisa@hydn.ai', role: 'analyst', status: 'away', lastActive: '15 min ago', avatar: 'LZ' }
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedRole, setSelectedRole] = useState('all');

  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesRole = selectedRole === 'all' || user.role === selectedRole;
    return matchesSearch && matchesRole;
  });

  const getRoleIcon = (role: string) => {
    switch (role) {
      case 'admin': return <Crown className="w-4 h-4" />;
      case 'moderator': return <Shield className="w-4 h-4" />;
      case 'developer': return <Edit className="w-4 h-4" />;
      default: return <User className="w-4 h-4" />;
    }
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case 'admin': return 'bg-red-500/20 text-red-300';
      case 'moderator': return 'bg-blue-500/20 text-blue-300';
      case 'developer': return 'bg-green-500/20 text-green-300';
      case 'analyst': return 'bg-purple-500/20 text-purple-300';
      default: return 'bg-gray-500/20 text-gray-300';
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return 'bg-green-500';
      case 'away': return 'bg-yellow-500';
      case 'inactive': return 'bg-gray-500';
      default: return 'bg-gray-500';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 justify-between">
        <div className="flex gap-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-gray-800/50 border-gray-600 text-gray-200"
            />
          </div>
          <select
            value={selectedRole}
            onChange={(e) => setSelectedRole(e.target.value)}
            className="bg-gray-800/50 border border-gray-600 text-gray-200 rounded-md px-3 py-2"
          >
            <option value="all">All Roles</option>
            <option value="admin">Admin</option>
            <option value="moderator">Moderator</option>
            <option value="developer">Developer</option>
            <option value="analyst">Analyst</option>
            <option value="user">User</option>
          </select>
        </div>
        <Button className="bg-green-600/30 border border-green-400/40 text-green-200 hover:bg-green-600/40">
          <Plus className="w-4 h-4 mr-2" />
          Add User
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredUsers.map((user) => (
          <Card key={user.id} className="bg-black/30 border-white/20 hover:bg-black/40 transition-colors">
            <CardContent className="p-4">
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <Avatar className="w-10 h-10">
                      <AvatarFallback className="bg-blue-600/30 text-blue-200">
                        {user.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-gray-800 ${getStatusColor(user.status)}`} />
                  </div>
                  <div>
                    <h3 className="text-white font-medium">{user.name}</h3>
                    <p className="text-sm text-gray-400">{user.email}</p>
                  </div>
                </div>
                <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white">
                  <Edit className="w-4 h-4" />
                </Button>
              </div>

              <div className="flex items-center justify-between mb-3">
                <Badge className={`${getRoleColor(user.role)} flex items-center gap-1`}>
                  {getRoleIcon(user.role)}
                  {user.role}
                </Badge>
                <span className="text-xs text-gray-400">Last active: {user.lastActive}</span>
              </div>

              <div className="flex gap-2">
                <Button size="sm" variant="outline" className="flex-1 bg-blue-600/20 border-blue-400/40 text-blue-200">
                  Message
                </Button>
                <Button size="sm" variant="outline" className="bg-red-600/20 border-red-400/40 text-red-200">
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card className="bg-black/30 border-white/20">
        <CardHeader>
          <CardTitle className="text-blue-200 flex items-center gap-2">
            <Users className="w-5 h-5" />
            User Statistics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="text-center">
              <p className="text-2xl font-bold text-green-400">{users.filter(u => u.status === 'active').length}</p>
              <p className="text-sm text-gray-400">Active Users</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-blue-400">{users.length}</p>
              <p className="text-sm text-gray-400">Total Users</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-purple-400">{users.filter(u => u.role === 'admin').length}</p>
              <p className="text-sm text-gray-400">Administrators</p>
            </div>
            <div className="text-center">
              <p className="text-2xl font-bold text-yellow-400">{users.filter(u => u.status === 'away').length}</p>
              <p className="text-sm text-gray-400">Away</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default UserManager;