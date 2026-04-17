import React, { useState } from 'react';
import { X, Plus, Trash2 } from 'lucide-react';
import { Invoice, LineItem, Client } from '../types';
import { format } from 'date-fns';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSave: (invoice: Invoice) => void;
}

export default function CreateInvoiceModal({ isOpen, onClose, onSave }: Props) {
  const [client, setClient] = useState<Client>({ name: '', email: '', address: '', gstNumber: '' });
  const [description, setDescription] = useState('');
  const [items, setItems] = useState<LineItem[]>([
    { id: Math.random().toString(), description: '', quantity: 1, rate: 0 }
  ]);
  const [dueDate, setDueDate] = useState(format(new Date(Date.now() + 14 * 24 * 60 * 60 * 1000), 'yyyy-MM-dd'));

  if (!isOpen) return null;

  const addItem = () => {
    setItems([...items, { id: Math.random().toString(), description: '', quantity: 1, rate: 0 }]);
  };

  const removeItem = (id: string) => {
    setItems(items.filter(item => item.id !== id));
  };

  const updateItem = (id: string, field: keyof LineItem, value: string | number) => {
    setItems(items.map(item => item.id === id ? { ...item, [field]: value } : item));
  };

  const calculateTotal = () => {
    return items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  };

  const handleSave = () => {
    if (!client.name || items.length === 0) return;

    const newInvoice: Invoice = {
      id: `#${Math.floor(1000 + Math.random() * 9000)}`,
      client,
      description,
      issueDate: format(new Date(), 'dd MMM'),
      dueDate: format(new Date(dueDate), 'dd MMM'),
      status: 'Pending',
      items,
      taxRate: 0,
    };

    onSave(newInvoice);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-app-ink/40 backdrop-blur-sm">
      <div className="bg-app-bg border border-app-line w-full max-w-2xl shadow-2xl flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center p-6 border-b border-app-line">
          <h2 className="font-serif italic font-bold text-xl text-app-accent">New Bill / Invoice</h2>
          <button onClick={onClose} className="opacity-50 hover:opacity-100 transition-opacity">
            <X size={20} />
          </button>
        </div>

        <div className="flex-1 overflow-auto p-6 space-y-6">
          {/* Client Details */}
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-bold opacity-50">Customer Name</label>
              <input 
                type="text" 
                className="w-full bg-white border border-app-line p-2 text-sm focus:outline-none focus:border-app-accent"
                value={client.name}
                onChange={e => setClient({...client, name: e.target.value})}
                placeholder="e.g. Rahul Sharma"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-bold opacity-50">Customer Email (Optional)</label>
              <input 
                type="email" 
                className="w-full bg-white border border-app-line p-2 text-sm focus:outline-none focus:border-app-accent"
                value={client.email}
                onChange={e => setClient({...client, email: e.target.value})}
                placeholder="customer@example.com"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-bold opacity-50">GST Number (Optional)</label>
              <input 
                type="text" 
                className="w-full bg-white border border-app-line p-2 text-sm focus:outline-none focus:border-app-accent font-mono"
                value={client.gstNumber}
                onChange={e => setClient({...client, gstNumber: e.target.value})}
                placeholder="27AAAAA0000A1Z5"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider font-bold opacity-50">Customer Address</label>
              <input 
                type="text" 
                className="w-full bg-white border border-app-line p-2 text-sm focus:outline-none focus:border-app-accent"
                value={client.address}
                onChange={e => setClient({...client, address: e.target.value})}
                placeholder="e.g. Bandra West, Mumbai"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider font-bold opacity-50">Billing Description</label>
            <input 
              type="text" 
              className="w-full bg-white border border-app-line p-2 text-sm focus:outline-none focus:border-app-accent"
              value={description}
              onChange={e => setDescription(e.target.value)}
              placeholder="e.g. Monthly Tiffin Service"
            />
          </div>

          {/* Line Items */}
          <div className="space-y-3">
            <div className="flex justify-between items-end">
              <label className="text-[10px] uppercase tracking-wider font-bold opacity-50">Food Items & Meals</label>
              <button 
                onClick={addItem}
                className="text-app-accent text-[11px] font-bold flex items-center gap-1 hover:underline"
              >
                <Plus size={12} /> ADD ITEM
              </button>
            </div>
            
            <div className="border border-app-line bg-white">
              <div className="grid grid-cols-[1fr_80px_100px_40px] gap-2 p-2 border-b border-app-line bg-app-grid-header text-[10px] font-serif italic uppercase opacity-60">
                <span>Item Name</span>
                <span>Qty</span>
                <span>Rate (₹)</span>
                <span></span>
              </div>
              <div className="divide-y divide-app-line">
                {items.map((item) => (
                  <div key={item.id} className="grid grid-cols-[1fr_80px_100px_40px] gap-2 p-2 items-center">
                    <input 
                      className="text-sm focus:outline-none" 
                      placeholder="e.g. Veg Thali..."
                      value={item.description}
                      onChange={e => updateItem(item.id, 'description', e.target.value)}
                    />
                    <input 
                      type="number" 
                      className="text-sm focus:outline-none text-center" 
                      value={item.quantity}
                      onChange={e => updateItem(item.id, 'quantity', parseFloat(e.target.value) || 0)}
                    />
                    <input 
                      type="number" 
                      className="text-sm focus:outline-none text-right pr-2" 
                      value={item.rate}
                      onChange={e => updateItem(item.id, 'rate', parseFloat(e.target.value) || 0)}
                    />
                    <button onClick={() => removeItem(item.id)} className="text-app-destructive opacity-40 hover:opacity-100 flex justify-center">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="p-6 border-t border-app-line flex justify-between items-center bg-white">
          <div className="flex flex-col">
            <span className="text-[10px] uppercase tracking-wider font-bold opacity-50">Total Amount</span>
            <span className="font-mono text-xl font-bold">
              {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(calculateTotal())}
            </span>
          </div>
          <div className="flex gap-3">
            <button onClick={onClose} className="px-5 py-2 text-sm font-medium border border-app-line hover:bg-black/5">
              Discard
            </button>
            <button 
              onClick={handleSave}
              className="bg-app-ink text-app-bg px-5 py-2 text-sm font-bold hover:opacity-90 active:scale-95 transition-all"
            >
              Generate Bill
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
