import type { LineItem, Voucher } from '@/types';
import { genId } from './format';

export const GST_RATES = [0, 0.1, 0.25, 1, 1.5, 3, 5, 6, 7.5, 12, 18, 28];

/**
 * Calculate GST for intra-state (CGST + SGST each half)
 * For inter-state pass igst = true
 */
export function calcGST(taxableValue: number, gstRate: number, igst = false) {
  const totalTax = (taxableValue * gstRate) / 100;
  if (igst) {
    return { cgst: 0, sgst: 0, igst: totalTax, totalTax };
  }
  const half = totalTax / 2;
  return { cgst: half, sgst: half, igst: 0, totalTax };
}

/**
 * Compute a line item from raw inputs
 */
export function computeLineItem(
  params: {
    itemId: string;
    itemName: string;
    itemCode: string;
    qty: number;
    rate: number;
    discountPct: number;
    gstRate: number;
    isIGST?: boolean;
  },
  existingId?: string
): LineItem {
  const { itemId, itemName, itemCode, qty, rate, discountPct, gstRate, isIGST } = params;
  const grossValue = qty * rate;
  const discountAmt = (grossValue * discountPct) / 100;
  const taxableValue = grossValue - discountAmt;
  const { cgst, sgst, igst: igstAmt, totalTax } = calcGST(taxableValue, gstRate, isIGST);
  const amount = taxableValue + totalTax;

  return {
    id: existingId ?? genId(),
    itemId,
    itemName,
    itemCode,
    qty,
    rate,
    discountPct,
    gstRate,
    taxableValue: Math.round(taxableValue * 100) / 100,
    cgst: Math.round(cgst * 100) / 100,
    sgst: Math.round(sgst * 100) / 100,
    igst: Math.round(igstAmt * 100) / 100,
    amount: Math.round(amount * 100) / 100,
  };
}

/**
 * Compute totals for a voucher from its line items
 */
export function computeVoucherTotals(lines: LineItem[], billSundryNet = 0) {
  let subtotal = 0;
  let totalDiscount = 0;
  let taxableAmount = 0;
  let totalCgst = 0;
  let totalSgst = 0;
  let totalIgst = 0;

  for (const l of lines) {
    subtotal += l.qty * l.rate;
    totalDiscount += (l.qty * l.rate * l.discountPct) / 100;
    taxableAmount += l.taxableValue;
    totalCgst += l.cgst;
    totalSgst += l.sgst;
    totalIgst += l.igst;
  }

  const totalTax = totalCgst + totalSgst + totalIgst;
  const preRound = taxableAmount + totalTax + billSundryNet;
  const roundOff = Math.round(preRound) - preRound;
  const grandTotal = Math.round(preRound);

  return {
    subtotal: Math.round(subtotal * 100) / 100,
    totalDiscount: Math.round(totalDiscount * 100) / 100,
    taxableAmount: Math.round(taxableAmount * 100) / 100,
    totalCgst: Math.round(totalCgst * 100) / 100,
    totalSgst: Math.round(totalSgst * 100) / 100,
    totalIgst: Math.round(totalIgst * 100) / 100,
    totalTax: Math.round(totalTax * 100) / 100,
    roundOff: Math.round(roundOff * 100) / 100,
    grandTotal,
  };
}

/**
 * GSTR-1 B2B summary grouping
 */
export function computeGSTR1(vouchers: Voucher[]) {
  const invoices = vouchers.filter(v => v.type === 'sales-invoice' && v.status === 'active');
  const taxable = invoices.reduce((s, v) => s + v.taxableAmount, 0);
  const cgst = invoices.reduce((s, v) => s + v.totalCgst, 0);
  const sgst = invoices.reduce((s, v) => s + v.totalSgst, 0);
  const igst = invoices.reduce((s, v) => s + v.totalIgst, 0);
  const totalTax = cgst + sgst + igst;
  return { count: invoices.length, taxable, cgst, sgst, igst, totalTax, grandTotal: taxable + totalTax };
}
