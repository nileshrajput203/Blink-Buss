export interface Party {
  id: string;
  name: string;
  type: 'customer' | 'supplier' | 'both';
  gstin?: string;
  pan?: string;
  phone?: string;
  email?: string;
  address?: string;
  state?: string;
  creditLimit?: number;
  notes?: string;
}

export interface Item {
  id: string;
  name: string;
  code: string;
  hsn?: string;
  unit: string;
  gstRate: number;
  salePrice: number;
  purchasePrice: number;
  mrp?: number;
  barcode?: string;
}

export interface LineItem {
  id: string;
  itemId: string;
  itemName: string;
  itemCode: string;
  qty: number;
  rate: number;
  discountPct: number;
  gstRate: number;
  taxableValue: number;
  cgst: number;
  sgst: number;
  igst: number;
  amount: number;
}

export type VoucherType = 'sales-invoice' | 'purchase' | 'receipt' | 'quotation' | 'order';
export type VoucherStatus = 'draft' | 'active' | 'cancelled';

export interface BillSundry {
  id: string;
  name: string;
  amount: number;
  type: 'addition' | 'deduction';
}

export interface Allocation {
  voucherId: string;
  voucherNumber: string;
  amount: number;
}

export interface Voucher {
  id: string;
  type: VoucherType;
  number: string;
  date: string;
  partyId: string;
  partyName: string;
  lines: LineItem[];
  billSundries: BillSundry[];
  subtotal: number;
  totalDiscount: number;
  taxableAmount: number;
  totalCgst: number;
  totalSgst: number;
  totalIgst: number;
  totalTax: number;
  roundOff: number;
  grandTotal: number;
  narration?: string;
  status: VoucherStatus;
  reference?: string;
  paymentMode?: 'cash' | 'bank' | 'upi' | 'card' | 'cheque';
  chequeNo?: string;
  bankName?: string;
  salesmanId?: string;
  salesmanName?: string;
  allocations?: Allocation[];
  createdAt: string;
  updatedAt: string;
}

export interface Salesman {
  id: string;
  name: string;
  code: string;
  phone?: string;
}

export interface Company {
  id: string;
  name: string;
  gstin?: string;
  address?: string;
  city?: string;
  state: string;
  phone?: string;
  email?: string;
  financialYearStart: string;
  financialYearEnd: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'accountant' | 'salesperson';
  companyId: string;
}

export interface AgeingBucket {
  label: string;
  days: number;
}

export interface AgeingRow {
  partyId: string;
  partyName: string;
  total: number;
  current: number;
  b1: number;
  b2: number;
  b3: number;
  overdue: number;
}
