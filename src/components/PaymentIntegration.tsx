// HYDN_TAGS: ["component","paymentintegration","hydn"]
import React, { useEffect, useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import CreditCard from 'lucide-react/dist/esm/icons/credit-card.js';
import Smartphone from 'lucide-react/dist/esm/icons/smartphone.js';
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign.js';
import Wallet from 'lucide-react/dist/esm/icons/wallet.js';

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactNode;
  status: 'connected' | 'disconnected';
  features?: string[];
}

const PaymentIntegration: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [remoteStatus, setRemoteStatus] = useState<Record<string, unknown> | null>(null)
  const [devKey, setDevKey] = useState('')
  const [saving, setSaving] = useState(false)
  const [providerToSave, setProviderToSave] = useState<'stripe'|'paypal'|'supabase'>('stripe')

  const initialMethods: PaymentMethod[] = [
    { id: 'stripe', name: 'Stripe', icon: <CreditCard className="w-5 h-5" />, status: remoteStatus?.stripe?.connected ? 'connected' : 'disconnected', features: [] },
    { id: 'paypal', name: 'PayPal', icon: <Wallet className="w-5 h-5" />, status: remoteStatus?.paypal?.connected ? 'connected' : 'disconnected', features: [] },
    { id: 'apple', name: 'Apple Pay', icon: <Smartphone className="w-5 h-5" />, status: 'disconnected', features: [] },
    { id: 'cashapp', name: 'Cash App', icon: <DollarSign className="w-5 h-5" />, status: 'disconnected', features: [] },
    { id: 'venmo', name: 'Venmo', icon: <Smartphone className="w-5 h-5" />, status: 'disconnected', features: [] }
  ];

  const [methods, setMethods] = useState<PaymentMethod[]>(initialMethods)
  const [showAddForm, setShowAddForm] = useState(false)
  const [newId, setNewId] = useState('')
  const [newName, setNewName] = useState('')
  const [newType, setNewType] = useState<'credit'|'wallet'|'phone'|'dollar'>('credit')

  useEffect(() => {
    let mounted = true
    fetch('/api/integrations/status').then(r=>r.json()).then(j=>{ if (mounted) setRemoteStatus(j) }).catch(()=>{})
    return () => { mounted = false }
  }, [])

  async function saveProviderKey(provider: string) {
    try {
      setSaving(true)
      const res = await fetch('/api/integrations/save', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ provider, key: devKey }) })
      const j = await res.json()
      // refresh status
      const st = await fetch('/api/integrations/status').then(r=>r.json()).catch(()=>null)
      setRemoteStatus(st)
      setDevKey('')
      return j
    } finally { setSaving(false) }
  }

  const handlePayment = async (methodId: string) => {
    console.log(`Processing payment of $${amount} via ${methodId}`);
    // Payment processing logic here
  };

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <CreditCard className="w-6 h-6" />
          Payment Integration
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-2">Amount</label>
          <Input
            type="number"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className="w-full"
          />
        </div>

        {/* Dev key entry: paste a secret for local verification. The server will not echo it back. */}
        <div className="space-y-2">
          <label className="block text-xs font-medium text-gray-500">Dev: submit provider key for verification (dev-only)</label>
          <div className="flex gap-2">
            <select value={providerToSave} onChange={(e) => setProviderToSave(e.target.value as 'stripe'|'paypal'|'supabase')} className="px-2 py-1 border rounded">
              <option value="stripe">Stripe</option>
              <option value="paypal">PayPal</option>
              <option value="supabase">Supabase</option>
            </select>
            <Input value={devKey} onChange={(e) => setDevKey((e.target as HTMLInputElement).value)} placeholder="paste secret key here" />
            <Button onClick={() => saveProviderKey(providerToSave)} disabled={!devKey || saving}>Save Key</Button>
          </div>
          <div className="flex gap-4 text-xs text-gray-500">
            <div>Stripe: {remoteStatus?.stripe?.connected ? 'connected' : 'not connected'} {remoteStatus?.stripe?.verified ? '(verified)' : ''}</div>
            <div>PayPal: {remoteStatus?.paypal?.connected ? 'connected' : 'not connected'}</div>
            <div>Supabase: {remoteStatus?.supabase?.connected ? 'connected' : 'not connected'}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {methods.map((method, idx) => (
            <div
              key={method.id}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { if (method.status === 'connected') setSelectedMethod(method.id) } }}
              className={`p-4 border rounded-lg cursor-pointer transition-all ${
                selectedMethod === method.id
                  ? 'border-blue-500 bg-blue-50'
                  : 'border-gray-200 hover:border-gray-300'
              }`}
              onClick={() => { if (method.status === 'connected') setSelectedMethod(method.id) }}
            >
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  {method.icon}
                  <span className="font-medium">{method.name}</span>
                </div>
                <Badge
                  variant={method.status === 'connected' ? 'default' : 'secondary'}
                >
                  {method.status}
                </Badge>
              </div>
              <div className="mt-2">
                {/* Features list and Add Feature button */}
                <div className="flex gap-2 items-center mb-2">
                  <div className="text-sm text-gray-600">Features:</div>
                  <div className="flex gap-1">
                    {(method.features || []).map((f, i) => (
                      <span key={i} className="text-xs px-2 py-0.5 bg-gray-100 rounded">{f}</span>
                    ))}
                  </div>
                </div>
                <div className="mb-2">
                  <Button size="sm" onClick={() => {
                    const feature = prompt('Feature name to add (dev)')
                    if (!feature) return
                    const copy = [...methods]
                    const m = { ...copy[idx] }
                    m.features = (m.features || []).concat(feature)
                    copy[idx] = m
                    setMethods(copy)
                  }}>Add Feature</Button>
                </div>

                {selectedMethod === method.id && amount && (
                <Button
                  onClick={() => handlePayment(method.id)}
                  className="w-full mt-2"
                  disabled={method.status === 'disconnected'}
                >
                  Pay ${amount}
                </Button>
                )}
              </div>
            </div>
          ))}
        </div>
        {/* Add Provider control */}
        <div className="mt-4 border-t pt-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-medium">Providers</div>
            <Button onClick={() => setShowAddForm(s => !s)}>{showAddForm ? 'Close' : 'Add Provider'}</Button>
          </div>
          {showAddForm && (
            <div className="mt-3 grid grid-cols-1 md:grid-cols-4 gap-2">
              <Input placeholder="id (e.g. mypay)" value={newId} onChange={(e) => setNewId((e.target as HTMLInputElement).value)} />
              <Input placeholder="Display name" value={newName} onChange={(e) => setNewName((e.target as HTMLInputElement).value)} />
              <select value={newType} onChange={(e) => setNewType(e.target.value as 'credit'|'wallet'|'phone'|'dollar')} className="px-2 py-1 border rounded">
                <option value="credit">Credit Card</option>
                <option value="wallet">Wallet</option>
                <option value="phone">Phone</option>
                <option value="dollar">Dollar</option>
              </select>
              <Button onClick={() => {
                if (!newId || !newName) return alert('id and name required')
                const iconMap = { credit: <CreditCard className="w-5 h-5" />, wallet: <Wallet className="w-5 h-5" />, phone: <Smartphone className="w-5 h-5" />, dollar: <DollarSign className="w-5 h-5" /> }
                const nm: PaymentMethod = { id: newId, name: newName, icon: iconMap[newType], status: 'disconnected', features: [] }
                setMethods(m => [...m, nm])
                setNewId(''); setNewName(''); setShowAddForm(false)
              }}>Create</Button>
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
};

export default PaymentIntegration;
