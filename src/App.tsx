import { useState, useEffect } from 'react';
import { 
  Plus, 
  Search, 
  Download,
  Share2,
  Trash2,
  Eye
} from 'lucide-react';
import { Invoice, Stat } from './types.ts';
import CreateInvoiceModal from './components/CreateInvoiceModal';
import InvoicePDFView from './components/InvoicePDFView';
import { exportToPDF } from './lib/pdfUtils';

// Helper to calculate invoice total
const getInvoiceTotal = (invoice: Invoice) => {
  const subtotal = invoice.items.reduce((sum, item) => sum + (item.quantity * item.rate), 0);
  return subtotal + (subtotal * (invoice.taxRate || 0));
};

export default function App() {
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [activeInvoiceForPDF, setActiveInvoiceForPDF] = useState<Invoice | null>(null);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('manna_invoices');
    if (saved) {
      setInvoices(JSON.parse(saved));
    } else {
      // Initial mock data if empty
      const initial: Invoice[] = [
        { 
          id: '#4021', 
          client: { name: 'AeroMedia Group', email: 'billing@aeromedia.com' }, 
          description: 'Q2 Brand Strategy', 
          issueDate: '24 MAY', 
          dueDate: '07 JUN',
          status: 'Paid',
          items: [{ id: '1', description: 'Brand Identity', quantity: 1, rate: 4500 }]
        },
        { 
          id: '#4022', 
          client: { name: 'Nexus Systems Inc', email: 'nexus@example.com' }, 
          description: 'API Integration Svcs', 
          issueDate: '26 MAY', 
          dueDate: '10 JUN',
          status: 'Pending',
          items: [{ id: '1', description: 'Consulting', quantity: 5, rate: 250 }]
        },
      ];
      setInvoices(initial);
      localStorage.setItem('manna_invoices', JSON.stringify(initial));
    }
  }, []);

  // Sync to localStorage
  const saveInvoices = (newInvoices: Invoice[]) => {
    setInvoices(newInvoices);
    localStorage.setItem('manna_invoices', JSON.stringify(newInvoices));
  };

  const calculateStats = (): Stat[] => {
    const outstanding = invoices.filter(i => i.status !== 'Paid').reduce((sum, i) => sum + getInvoiceTotal(i), 0);
    const overdue = invoices.filter(i => i.status === 'Overdue').reduce((sum, i) => sum + getInvoiceTotal(i), 0);
    const paidLast30 = invoices.filter(i => i.status === 'Paid').reduce((sum, i) => sum + getInvoiceTotal(i), 0);

    return [
      { label: 'Total Outstanding', value: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(outstanding) },
      { label: 'Overdue', value: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(overdue), isDestructive: true },
      { label: 'Paid (Total)', value: new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(paidLast30) },
    ];
  };

  const handleCreateInvoice = (invoice: Invoice) => {
    saveInvoices([invoice, ...invoices]);
  };

  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const handleDownloadPDF = async (invoice: Invoice) => {
    setIsGeneratingPDF(true);
    setActiveInvoiceForPDF(invoice);
    // Increased timeout to ensure React has flushed the component to the DOM
    setTimeout(async () => {
      try {
        await exportToPDF('pdf-capture-element', `Bill-${invoice.id.replace('#', '')}`);
      } finally {
        setActiveInvoiceForPDF(null);
        setIsGeneratingPDF(false);
      }
    }, 600);
  };

  const handleShare = (invoice: Invoice) => {
    const total = getInvoiceTotal(invoice);
    const amountStr = new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(total);
    const message = `Hello ${invoice.client.name}, your bill ${invoice.id} from Manna Home Food is ready. Total Amount: ${amountStr}. Thank you!`;
    
    // Copy to clipboard
    navigator.clipboard.writeText(message).then(() => {
      alert('Bill summary copied to clipboard! You can now paste it into WhatsApp.');
    });
  };

  const filteredInvoices = invoices.filter(i => 
    i.client.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const deleteInvoice = (id: string) => {
    if (window.confirm('Are you sure you want to delete this bill?')) {
      const updated = invoices.filter(i => i.id !== id);
      saveInvoices(updated);
    }
  };

  const [viewingInvoice, setViewingInvoice] = useState<Invoice | null>(null);

  return (
    <div className="min-h-screen bg-app-bg text-app-ink font-sans selection:bg-app-accent selection:text-white">
      {/* Hidden PDF Capture Layer */}
      {activeInvoiceForPDF && (
        <InvoicePDFView invoice={activeInvoiceForPDF} id="pdf-capture-element" />
      )}

      {/* Viewing Modal (Simple Preview) */}
      {viewingInvoice && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-app-ink/60 backdrop-blur-md">
          <div className="bg-white w-full max-w-2xl max-h-[90vh] overflow-auto relative shadow-2xl">
            <button 
              onClick={() => setViewingInvoice(null)}
              className="absolute right-6 top-6 p-2 bg-app-bg rounded-full hover:bg-app-line transition-colors z-10"
            >
              <Plus className="rotate-45" size={20} />
            </button>
            <div className="p-8">
               {/* Reusing PDF View styles for preview but removing absolute position */}
               <div className="text-black">
                 <div className="flex justify-between items-start mb-8">
                   <div className="flex items-center gap-4">
                     <div className="w-16 h-16 bg-app-accent flex items-center justify-center rounded-lg text-white font-serif italic font-bold">M</div>
                     <div>
                       <h2 className="font-serif italic font-bold text-2xl text-app-accent leading-none">Manna Home Food</h2>
                       <p className="text-xs opacity-60 mt-1">Bill Preview</p>
                     </div>
                   </div>
                   <div className="text-right">
                     <p className="text-[10px] uppercase font-bold opacity-40">Bill No.</p>
                     <p className="font-mono text-xl font-bold">{viewingInvoice.id}</p>
                   </div>
                 </div>
                 
                 <div className="grid grid-cols-2 gap-8 mb-8 border-y border-app-line py-6">
                    <div>
                      <h3 className="text-[10px] uppercase opacity-40 font-bold mb-2">Customer</h3>
                      <p className="font-bold">{viewingInvoice.client.name}</p>
                      <p className="text-sm opacity-60">{viewingInvoice.client.address}</p>
                    </div>
                    <div className="text-right">
                      <h3 className="text-[10px] uppercase opacity-40 font-bold mb-2">Issue Date</h3>
                      <p className="text-sm font-mono">{viewingInvoice.issueDate}</p>
                    </div>
                 </div>

                 <table className="w-full mb-8">
                   <thead className="border-b border-app-line text-[10px] uppercase font-bold text-app-accent">
                     <tr>
                       <th className="py-2 text-left">Item</th>
                       <th className="py-2 text-center w-20">Qty</th>
                       <th className="py-2 text-right">Total</th>
                     </tr>
                   </thead>
                   <tbody className="divide-y divide-app-line/5">
                     {viewingInvoice.items.map(item => (
                       <tr key={item.id}>
                         <td className="py-3 text-sm">{item.description}</td>
                         <td className="py-3 text-center font-mono text-xs">{item.quantity}</td>
                         <td className="py-3 text-right font-mono font-bold">₹{item.quantity * item.rate}</td>
                       </tr>
                     ))}
                   </tbody>
                 </table>

                 <div className="flex justify-end pt-4 border-t border-app-line">
                   <div className="text-right">
                     <p className="text-[10px] uppercase font-bold opacity-40">Grand Total</p>
                     <p className="text-2xl font-bold font-mono text-app-accent">
                        {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(getInvoiceTotal(viewingInvoice))}
                     </p>
                   </div>
                 </div>
               </div>
            </div>
            <div className="p-6 bg-app-bg flex justify-end gap-3">
               <button 
                 onClick={() => { handleDownloadPDF(viewingInvoice); setViewingInvoice(null); }}
                 className="flex items-center gap-2 px-4 py-2 bg-app-ink text-app-bg font-bold text-sm"
               >
                 <Download size={14} /> DOWNLOAD PDF
               </button>
            </div>
          </div>
        </div>
      )}

      {isGeneratingPDF && (
        <div className="fixed inset-0 z-[100] bg-black/20 backdrop-blur-[1px] flex items-center justify-center">
          <div className="bg-app-bg border border-app-line p-5 shadow-xl font-serif italic text-sm flex items-center gap-3">
            <div className="w-4 h-4 border-2 border-app-accent border-t-white rounded-full animate-spin"></div>
            Generating PDF Bill...
          </div>
        </div>
      )}

      {/* Main Content Area */}
      <main className="max-w-5xl mx-auto flex flex-col min-h-screen">
        {/* Header Section */}
        <header className="px-8 py-10 flex justify-between items-center bg-app-bg">
          <div>
            <h1 className="font-serif italic font-bold text-3xl tracking-tight text-app-accent">Manna Home Food</h1>
            <p className="text-[12px] opacity-50 uppercase tracking-widest mt-1">Professional Bill Generator</p>
          </div>
          <button 
            onClick={() => setIsModalOpen(true)}
            className="bg-app-ink text-app-bg px-8 py-3 text-[14px] font-bold flex items-center gap-2 hover:opacity-90 active:scale-95 transition-all shadow-lg hover:shadow-app-accent/20"
          >
            <Plus size={18} />
            CREATE NEW BILL
          </button>
        </header>

        {/* Quick Stats Summary */}
        <div className="px-8 mb-8">
          <div className="grid grid-cols-3 gap-6 p-6 border border-app-line bg-white shadow-sm">
            {calculateStats().map((stat) => (
              <div key={stat.label} className="flex flex-col">
                <span className="text-[10px] uppercase tracking-wider opacity-40 mb-1 font-bold">
                  {stat.label}
                </span>
                <span className={`font-mono text-2xl font-bold leading-none ${stat.isDestructive ? 'text-app-destructive' : ''}`}>
                  {stat.value}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Toolbar & Search */}
        <div className="px-8 mb-4 flex justify-between items-center">
          <div className="relative group flex-1 max-w-md">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 opacity-40 group-focus-within:opacity-100 transition-opacity" />
            <input 
              type="text" 
              placeholder="Search previous bills..." 
              className="bg-white border border-app-line py-2 pl-9 pr-3 text-sm w-full focus:outline-none focus:border-app-accent focus:ring-1 focus:ring-app-accent/20 transition-all shadow-sm"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="text-[11px] opacity-40 font-bold uppercase tracking-widest">
            History: {invoices.length} Bills
          </div>
        </div>

        {/* Data Grid Section */}
        <div className="flex-1 bg-white mx-8 mb-12 border border-app-line shadow-sm overflow-hidden">
          {/* Grid Header */}
          <div className="grid grid-cols-[80px_1.5fr_1fr_100px_120px_100px] px-6 py-4 border-b border-app-line bg-app-grid-header sticky top-0 z-10">
            {['No.', 'Customer', 'Details', 'Date', 'Amount', 'Actions'].map((label, idx) => (
              <span key={label || idx} className={`font-serif italic text-[11px] opacity-60 uppercase ${label === 'Actions' ? 'text-right' : ''}`}>
                {label}
              </span>
            ))}
          </div>

          {/* Grid Rows */}
          <div className="flex flex-col text-app-ink h-[500px] overflow-auto">
            {filteredInvoices.map((invoice) => (
              <div 
                key={invoice.id} 
                className="grid grid-cols-[80px_1.5fr_1fr_100px_120px_100px] px-6 py-4 border-b border-app-line hover:bg-app-row-hover transition-colors items-center text-[13px]"
              >
                <span className="font-mono font-semibold">{invoice.id}</span>
                <div className="flex flex-col">
                  <span className="font-semibold">{invoice.client.name}</span>
                  {invoice.client.gstNumber && <span className="text-[10px] opacity-40 font-mono">{invoice.client.gstNumber}</span>}
                </div>
                <span className="opacity-70 truncate pr-4">{invoice.description}</span>
                <span className="font-mono text-xs opacity-60">{invoice.issueDate}</span>
                <span className="font-mono text-right pr-6 font-bold">
                  {new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR' }).format(getInvoiceTotal(invoice))}
                </span>
                <div className="flex justify-end gap-3">
                  <button 
                    onClick={() => setViewingInvoice(invoice)}
                    className="opacity-40 hover:opacity-100 hover:text-app-accent p-1.5 transition-all"
                    title="View Details"
                  >
                    <Eye size={16} />
                  </button>
                  <button 
                    onClick={() => handleDownloadPDF(invoice)}
                    className="opacity-40 hover:opacity-100 hover:text-app-accent p-1.5 transition-all text-app-ink"
                    title="Download Bill"
                  >
                    <Download size={16} />
                  </button>
                  <button 
                    onClick={() => handleShare(invoice)}
                    className="opacity-40 hover:opacity-100 hover:text-app-accent p-1.5 transition-all" 
                    title="Copy for WhatsApp"
                  >
                    <Share2 size={16} />
                  </button>
                  <button 
                    onClick={() => deleteInvoice(invoice.id)}
                    className="opacity-40 hover:opacity-100 hover:text-app-destructive p-1.5 transition-all" 
                    title="Delete Bill"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
            {filteredInvoices.length === 0 && (
              <div className="flex flex-col items-center justify-center py-32 text-center">
                <div className="w-12 h-12 bg-app-bg border border-app-line rounded-full flex items-center justify-center mb-4 opacity-50">
                  <Plus size={24} className="opacity-40" />
                </div>
                <p className="opacity-40 italic text-sm">No bills generated yet.</p>
                <button 
                  onClick={() => setIsModalOpen(true)}
                  className="mt-4 text-app-accent text-xs font-bold hover:underline"
                >
                  Create your first bill now
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Footnote */}
        <div className="px-8 pb-10 flex border-t border-app-line pt-6 justify-between items-center opacity-40 text-[10px] font-bold uppercase tracking-widest">
          <span>Payment handled offline by Manna Home Food</span>
          <span>Automatic local backup enabled</span>
        </div>
      </main>
    </div>
  );
}
