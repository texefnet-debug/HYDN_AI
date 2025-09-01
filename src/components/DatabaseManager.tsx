// HYDN_TAGS: ["component","databasemanager","hydn"]
import React, { useState, useEffect } from 'react';
import { getSupabase } from '@/lib/supabase';
import Database from 'lucide-react/dist/esm/icons/database.js';
import Plus from 'lucide-react/dist/esm/icons/plus.js';
import Search from 'lucide-react/dist/esm/icons/search.js';
import Edit from 'lucide-react/dist/esm/icons/edit.js';
import Trash2 from 'lucide-react/dist/esm/icons/trash-2.js';
import Play from 'lucide-react/dist/esm/icons/play.js';
import Download from 'lucide-react/dist/esm/icons/download.js';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Badge } from './ui/badge';

const DatabaseManager: React.FC = () => {
  const [tables, setTables] = useState<Array<{ table_name: string }>>([]);
  const [selectedTable, setSelectedTable] = useState<string>('');
  const [queryResult, setQueryResult] = useState<unknown>(null);
  const [sqlQuery, setSqlQuery] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadTables();
  }, []);

  const loadTables = async () => {
    try {
      const supabaseClient = await getSupabase();
      const { data, error } = await supabaseClient
        .from('information_schema.tables')
        .select('table_name')
        .eq('table_schema', 'public');

      if (!error) setTables(data || []);
    } catch (error) {
      console.error('Error loading tables:', error);
    }
  };

  const executeQuery = async () => {
    if (!sqlQuery.trim()) return;
    
    setLoading(true);
    try {
  const supabaseClient = await getSupabase();
  const { data, error } = await supabaseClient.rpc('execute_sql', { query: sqlQuery });
  setQueryResult({ data, error });
    } catch (error) {
      setQueryResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <Card className="bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 flex items-center gap-2">
              <Database className="w-5 h-5" />
              Tables ({tables.length})
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {tables.map((table, index) => (
              <Button
                key={index}
                variant="ghost"
                className="w-full justify-start text-gray-300 hover:bg-blue-600/20"
                onClick={() => setSelectedTable(table.table_name)}
              >
                {table.table_name}
              </Button>
            ))}
          </CardContent>
        </Card>

        <Card className="lg:col-span-2 bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200 flex items-center gap-2">
              <Play className="w-5 h-5" />
              SQL Query Editor
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <textarea
              value={sqlQuery}
              onChange={(e) => setSqlQuery(e.target.value)}
              placeholder="Enter your SQL query here..."
              className="w-full h-32 bg-gray-900/50 border border-gray-600 rounded-lg p-3 text-gray-200 font-mono"
            />
            <div className="flex gap-2">
              <Button onClick={executeQuery} disabled={loading} className="bg-green-600/30">
                <Play className="w-4 h-4 mr-2" />
                Execute
              </Button>
              <Button variant="outline" className="bg-blue-600/30">
                <Download className="w-4 h-4 mr-2" />
                Export
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {queryResult && (
        <Card className="bg-black/30 border-white/20">
          <CardHeader>
            <CardTitle className="text-blue-200">Query Results</CardTitle>
          </CardHeader>
          <CardContent>
            <pre className="bg-gray-900/50 p-4 rounded-lg text-gray-300 text-sm overflow-auto">
              {JSON.stringify(queryResult as unknown, null, 2)}
            </pre>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default DatabaseManager;