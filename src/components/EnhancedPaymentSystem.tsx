// HYDN_TAGS: ["component","enhancedpaymentsystem","hydn"]
import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from './ui/card';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Badge } from './ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import InvoiceGenerator from './InvoiceGenerator';
import CreditCard from 'lucide-react/dist/esm/icons/credit-card.js';
import Smartphone from 'lucide-react/dist/esm/icons/smartphone.js';
import DollarSign from 'lucide-react/dist/esm/icons/dollar-sign.js';
import Wallet from 'lucide-react/dist/esm/icons/wallet.js';
import FileText from 'lucide-react/dist/esm/icons/file-text.js';
import CheckCircle from 'lucide-react/dist/esm/icons/check-circle.js';
import Clock from 'lucide-react/dist/esm/icons/clock.js';
import AlertCircle from 'lucide-react/dist/esm/icons/alert-circle.js';

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactNode;
  status: 'connected' | 'disconnected' | 'testing';
  testMode: boolean;
}

interface Transaction {
  id: string;
  amount: number;
  method: string;
  status: 'pending' | 'completed' | 'failed';
  timestamp: Date;
  customer: string;
}

const EnhancedPaymentSystem: React.FC = () => {
  const [amount, setAmount] = useState('');
  const [selectedMethod, setSelectedMethod] = useState<string>('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [transactions, setTransactions] = useState<Transaction[]>([
    {
      id: 'TXN001',
      amount: 99.99,
      method: 'Stripe',
      status: 'completed',
      timestamp: new Date(Date.now() - 3600000),
      customer: 'john@example.com'
    },
    {
      id: 'TXN002',
      amount: 149.50,
      method: 'PayPal',
      status: 'pending',
      timestamp: new Date(Date.now() - 1800000),
      customer: 'sarah@example.com'
    }
  ]);

  const paymentMethods: PaymentMethod[] = [
    { id: 'stripe', name: 'Stripe', icon: <CreditCard className="w-5 h-5" />, status: 'testing', testMode: true },
    { id: 'paypal', name: 'PayPal', icon: <Wallet className="w-5 h-5" />, status: 'testing', testMode: true },
    { id: 'apple', name: 'Apple Pay', icon: <Smartphone className="w-5 h-5" />, status: 'testing', testMode: true },
    { id: 'cashapp', name: 'Cash App', icon: <DollarSign className="w-5 h-5" />, status: 'testing', testMode: true }
  ];

  const handleRealTimePayment = async (methodId: string) => {
    if (!amount || !customerEmail) {
      alert('Please enter amount and customer email');
      return;
    }

    setIsProcessing(true);
    
    // Simulate real payment processing
    const newTransaction: Transaction = {
      id: `TXN${Date.now()}`,
      amount: parseFloat(amount),
      method: paymentMethods.find(m => m.id === methodId)?.name || methodId,
      status: 'pending',
      timestamp: new Date(),
      customer: customerEmail
    };

    setTransactions(prev => [newTransaction, ...prev]);

    // Simulate processing time
    setTimeout(() => {
      // Randomly succeed or fail for testing
      const success = Math.random() > 0.2; // 80% success rate
      
      setTransactions(prev => 
        prev.map(t => 
          t.id === newTransaction.id 
            ? { ...t, status: success ? 'completed' : 'failed' }
            : t
        )
      );
      
      setIsProcessing(false);
      
      if (success) {
        alert(`✅ Payment of $${amount} processed successfully via ${newTransaction.method}!`);
      } else {
        alert(`❌ Payment failed. Please try again or use a different payment method.`);
      }
    }, 3000);
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      case 'pending': return <Clock className="w-4 h-4 text-yellow-500" />;
      case 'failed': return <AlertCircle className="w-4 h-4 text-red-500" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-6">
      <Tabs defaultValue="payments" className="w-full">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="payments">Real-Time Payments</TabsTrigger>
          <TabsTrigger value="invoices">Invoice Generator</TabsTrigger>
          <TabsTrigger value="transactions">Transaction History</TabsTrigger>
        </TabsList>

        <TabsContent value="payments" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-6 h-6" />
                Live Payment Processing
                <Badge variant="secondary">TEST MODE</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">Amount ($)</label>
                  <Input
                    type="number"
                    step="0.01"
                    placeholder="0.00"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">Customer Email</label>
                  <Input
                    type="email"
                    placeholder="customer@example.com"
                    value={customerEmail}
                    onChange={(e) => setCustomerEmail(e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {paymentMethods.map((method) => (
                  <div
                    key={method.id}
                    className={`p-4 border rounded-lg cursor-pointer transition-all ${
                      selectedMethod === method.id
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => setSelectedMethod(method.id)}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <div className="flex items-center gap-2">
                        {method.icon}
                        <span className="font-medium">{method.name}</span>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="outline">TEST</Badge>
                        <Badge variant={method.status === 'testing' ? 'default' : 'secondary'}>
                          {method.status}
                        </Badge>
                      </div>
                    </div>
                    {selectedMethod === method.id && amount && customerEmail && (
                      <Button
                        onClick={() => handleRealTimePayment(method.id)}
                        className="w-full mt-2"
                        disabled={isProcessing}
                      >
                        {isProcessing ? 'Processing...' : `Pay $${amount} via ${method.name}`}
                      </Button>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="invoices">
          <InvoiceGenerator />
        </TabsContent>

        <TabsContent value="transactions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Recent Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {transactions.map((transaction) => (
                  <div key={transaction.id} className="flex items-center justify-between p-3 border rounded-lg">
                    <div className="flex items-center gap-3">
                      {getStatusIcon(transaction.status)}
                      <div>
                        <div className="font-medium">{transaction.id}</div>
                        <div className="text-sm text-gray-500">{transaction.customer}</div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="font-medium">${transaction.amount.toFixed(2)}</div>
                      <div className="text-sm text-gray-500">{transaction.method}</div>
                    </div>
                    <Badge variant={
                      transaction.status === 'completed' ? 'default' : 
                      transaction.status === 'pending' ? 'secondary' : 'destructive'
                    }>
                      {transaction.status}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
};

export default EnhancedPaymentSystem;