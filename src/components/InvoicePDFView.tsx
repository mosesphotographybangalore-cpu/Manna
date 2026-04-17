import React from 'react';
import { Invoice } from '../types';

interface Props {
  invoice: Invoice;
  id: string;
}

export default function InvoicePDFView({ invoice, id }: Props) {
  const subtotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  const tax = subtotal * (invoice.taxRate || 0);
  const total = subtotal + tax;

  return (
    <div 
      id={id} 
      className="bg-white p-12 text-black w-[800px] font-sans"
      style={{ 
        position: 'absolute', 
        left: '-10000px', 
        top: '0', 
        zIndex: -1,
        visibility: 'visible',
        background: 'white'
      }}
    >
      <div className="flex justify-between items-start mb-12">
        <div className="flex items-center gap-6">
          <div className="w-20 h-20 bg-app-accent flex items-center justify-center rounded-xl text-white font-serif italic font-bold text-3xl shadow-sm">M</div>
          <div>
            <h1 className="font-serif italic font-bold text-4xl mb-1 text-app-accent leading-none">Manna Home Food</h1>
            <p className="text-sm opacity-60">Handcrafted Home Meals & Tiffin Services</p>
            <p className="text-sm opacity-60 font-semibold mt-1">GSTIN: 27BKRPP0000P1Z1 (Example)</p>
            <p className="text-sm opacity-60">Mumbai, India</p>
          </div>
        </div>
        <div className="text-right">
          <h2 className="text-[10px] uppercase tracking-[0.2em] font-bold opacity-40 mb-2 font-serif">Invoice / Tax Bill</h2>
          <p className="font-mono text-2xl font-bold">{invoice.id}</p>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-12 mb-12">
        <div className="space-y-2">
          <h3 className="text-[10px] uppercase tracking-wider font-bold opacity-40 border-b border-[#E5E5E5] pb-1">Customer Details</h3>
          <p className="font-bold text-lg leading-none">{invoice.client.name}</p>
          {invoice.client.gstNumber && (
            <p className="text-xs font-mono bg-[#F3F4F6] inline-block px-1.5 py-0.5 rounded">
              GSTIN: {invoice.client.gstNumber}
            </p>
          )}
          <p className="text-sm opacity-70">{invoice.client.email}</p>
          {invoice.client.address && <p className="text-sm opacity-70 whitespace-pre-wrap max-w-[300px]">{invoice.client.address}</p>}
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <h3 className="text-[10px] uppercase tracking-wider font-bold opacity-40 mb-1">Billing Date</h3>
            <p className="text-sm font-mono">{invoice.issueDate}</p>
          </div>
          <div>
            <h3 className="text-[10px] uppercase tracking-wider font-bold opacity-40 mb-1">Due Date</h3>
            <p className="text-sm font-mono">{invoice.dueDate}</p>
          </div>
        </div>
      </div>

      <table className="w-full mb-16">
        <thead>
          <tr className="border-b-2 border-black text-[10px] uppercase tracking-wider font-bold font-serif italic">
            <th className="py-4 text-left">Food Item / Service</th>
            <th className="py-4 text-center w-24">Qty</th>
            <th className="py-4 text-right w-32">Rate</th>
            <th className="py-4 text-right w-32">Total</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-[#F3F4F6]">
          {invoice.items.map((item) => (
            <tr key={item.id}>
              <td className="py-4 font-medium">{item.description}</td>
              <td className="py-4 text-center font-mono opacity-80">{item.quantity}</td>
              <td className="py-4 text-right font-mono opacity-80">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.rate)}</td>
              <td className="py-4 text-right font-mono font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(item.quantity * item.rate)}</td>
            </tr>
          ))}
        </tbody>
      </table>

      <div className="flex justify-end">
        <div className="w-64 space-y-3">
          <div className="flex justify-between text-sm">
            <span className="opacity-50 uppercase tracking-wider font-bold text-[10px]">Subtotal</span>
            <span className="font-mono">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(subtotal)}</span>
          </div>
          {tax > 0 && (
            <div className="flex justify-between text-sm">
              <span className="opacity-50 uppercase tracking-wider font-bold text-[10px]">Tax / GST ({(invoice.taxRate || 0) * 100}%)</span>
              <span className="font-mono">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(tax)}</span>
            </div>
          )}
          <div className="flex justify-between pt-4 border-t-2 border-black">
            <span className="uppercase tracking-widest font-bold text-sm">Grand Total</span>
            <span className="font-mono text-xl font-bold">{new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(total)}</span>
          </div>
        </div>
      </div>

      <div className="mt-32 p-8 border-t border-[#F3F4F6]">
        <h4 className="text-[10px] uppercase opacity-40 font-bold tracking-widest mb-4 font-serif">Important Notes</h4>
        <p className="text-sm opacity-60 leading-relaxed italic">
          {invoice.notes || "Thank you for choosing Manna Home Food. We appreciate your preference for home-cooked meals. Please pay by the due date."}
        </p>
      </div>
    </div>
  );
}
