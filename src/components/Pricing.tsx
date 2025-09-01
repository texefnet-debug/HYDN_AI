// HYDN_TAGS: ["component","pricing","hydn"]
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import CreditCard from 'lucide-react/dist/esm/icons/credit-card.js';

const plans = [
  { id: 'pro', name: 'Pro', priceCents: 1499, priceDisplay: '$14.99/mo', features: ['Unlimited agents', 'Priority support', 'API access'] },
  { id: 'starter', name: 'Starter', priceCents: 499, priceDisplay: '$4.99/mo', features: ['3 agents', 'Email support'] }
];

const Pricing: React.FC = () => {
  const [loading, setLoading] = useState(false);

  const startCheckout = async (planId: string) => {
    setLoading(true);
    try {
      // POST to backend to create a Stripe Checkout session
      const res = await fetch('/api/create-checkout-session', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ planId })
      });
      const data = await res.json();
      if (data.sessionUrl) {
        window.location.href = data.sessionUrl;
      } else if (data.error) {
        alert('Checkout failed: ' + data.error);
      } else {
        alert('Unexpected response from server');
      }
    } catch (err) {
      console.error('Checkout error', err);
      alert('Failed to start checkout');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="p-6">
      <h2 className="text-2xl font-bold text-white flex items-center gap-2 mb-4">
        <CreditCard className="w-6 h-6" />
        Pricing
      </h2>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {plans.map((p) => (
          <Card key={p.id} className="bg-gray-900/60 border-gray-700">
            <CardHeader>
              <CardTitle className="text-white flex items-center justify-between">
                <span>{p.name}</span>
                <span className="text-blue-300">{p.priceDisplay}</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="mb-4 text-sm text-gray-300">
                {p.features.map((f) => (
                  <li key={f}>• {f}</li>
                ))}
              </ul>
              <Button onClick={() => startCheckout(p.id)} disabled={loading}>
                {loading ? 'Starting...' : `Buy ${p.name}`}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>
  <p className="text-xs text-gray-400 mt-4">To use Stripe Checkout locally, add a backend endpoint at <code>/api/create-checkout-session</code> which returns JSON like <code>{`{ "sessionUrl": "https://..." }`}</code> from Stripe.</p>
    </div>
  );
};

export default Pricing;
