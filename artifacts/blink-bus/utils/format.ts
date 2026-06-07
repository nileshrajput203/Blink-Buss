/**
 * Format number in Indian currency format (₹1,23,456.78)
 */
export function formatCurrency(amount: number, showSign = false): string {
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : showSign && amount > 0 ? '+' : '';

  const parts = absAmount.toFixed(2).split('.');
  const intPart = parts[0];
  const decPart = parts[1];

  let formatted: string;
  if (intPart.length <= 3) {
    formatted = intPart;
  } else {
    const lastThree = intPart.slice(-3);
    const remaining = intPart.slice(0, -3);
    const withCommas = remaining.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
    formatted = withCommas + ',' + lastThree;
  }

  return `${sign}₹${formatted}.${decPart}`;
}

/**
 * Format number without decimal for display
 */
export function formatCurrencyShort(amount: number): string {
  const absAmount = Math.abs(amount);
  const sign = amount < 0 ? '-' : '';

  if (absAmount >= 10000000) {
    return `${sign}₹${(absAmount / 10000000).toFixed(2)} Cr`;
  } else if (absAmount >= 100000) {
    return `${sign}₹${(absAmount / 100000).toFixed(2)} L`;
  } else if (absAmount >= 1000) {
    return `${sign}₹${(absAmount / 1000).toFixed(1)}K`;
  }
  return formatCurrency(amount);
}

/**
 * Format date as DD/MM/YYYY
 */
export function formatDate(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Format datetime as DD/MM/YYYY HH:mm
 */
export function formatDateTime(dateStr: string): string {
  const d = new Date(dateStr);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  const hours = d.getHours().toString().padStart(2, '0');
  const mins = d.getMinutes().toString().padStart(2, '0');
  return `${day}/${month}/${year} ${hours}:${mins}`;
}

/**
 * Today as YYYY-MM-DD
 */
export function todayISO(): string {
  const d = new Date();
  return d.toISOString().split('T')[0];
}

/**
 * Parse DD/MM/YYYY to YYYY-MM-DD
 */
export function parseDateInput(ddmmyyyy: string): string {
  const parts = ddmmyyyy.split('/');
  if (parts.length === 3) {
    return `${parts[2]}-${parts[1]}-${parts[0]}`;
  }
  return todayISO();
}

/**
 * Convert YYYY-MM-DD to DD/MM/YYYY
 */
export function isoToDisplay(iso: string): string {
  const parts = iso.split('-');
  if (parts.length === 3) {
    return `${parts[2]}/${parts[1]}/${parts[0]}`;
  }
  return iso;
}

/**
 * Get voucher type display name
 */
export function voucherTypeLabel(type: string): string {
  const map: Record<string, string> = {
    'sales-invoice': 'Sales Invoice',
    purchase: 'Purchase',
    receipt: 'Receipt',
    quotation: 'Quotation',
    order: 'Sales Order',
  };
  return map[type] ?? type;
}

/**
 * Get short voucher prefix
 */
export function voucherPrefix(type: string): string {
  const map: Record<string, string> = {
    'sales-invoice': 'INV',
    purchase: 'PV',
    receipt: 'RCV',
    quotation: 'QT',
    order: 'SO',
  };
  return map[type] ?? 'V';
}

/**
 * Generate a simple unique ID
 */
export function genId(): string {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

/**
 * Check if a date string is today (YYYY-MM-DD)
 */
export function isToday(dateStr: string): boolean {
  return dateStr === todayISO();
}

/**
 * Days difference between two ISO dates
 */
export function daysDiff(fromISO: string, toISO: string): number {
  const from = new Date(fromISO);
  const to = new Date(toISO);
  return Math.floor((to.getTime() - from.getTime()) / (1000 * 60 * 60 * 24));
}
