export type InvoiceStatus = 'Paid' | 'Pending' | 'Overdue';

export interface LineItem {
  id: string;
  description: string;
  quantity: number;
  rate: number;
}

export interface Client {
  name: string;
  email: string;
  address?: string;
  gstNumber?: string;
}

export interface Invoice {
  id: string;
  client: Client;
  description: string;
  issueDate: string;
  dueDate: string;
  status: InvoiceStatus;
  items: LineItem[];
  notes?: string;
  taxRate?: number;
}

export interface Stat {
  label: string;
  value: string;
  isDestructive?: boolean;
}
