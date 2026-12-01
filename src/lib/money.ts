import { getCurrency } from '../constants/currencies';

/**
 * Pasting into amount fields (G-MON-05):
 * 1. Remove these, in any case and whether before or after the number:
 *    ₹, Rs., Rs, INR, and the selected currency's symbol or code.
 * 2. Remove a trailing "/-".
 * 3. Remove spaces and commas.
 * 4. If the result is a valid amount, return it as string. Otherwise return null.
 *
 * Examples from PRD:
 * "₹1,20,000.50" -> 120000.50
 * "Rs. 1,200/-" -> 1200.00
 * "1200 Rs" -> 1200.00
 */
export function cleanPastedAmount(input: string, currencyCode = 'INR'): string | null {
  if (!input || typeof input !== 'string') return null;

  let str = input.trim();

  // 1. Remove trailing "/-" (or "/="), allowing optional whitespace
  str = str.replace(/\s*\/[-=]\s*$/, '');

  // 2. Remove known symbols and codes
  const curr = getCurrency(currencyCode);
  const rawSymbols = ['₹', 'Rs.', 'Rs', 'INR', curr.code, curr.symbol];
  for (const sym of rawSymbols) {
    if (!sym) continue;
    const escaped = sym.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'gi');
    str = str.replace(regex, '');
  }

  // 3. Remove spaces and commas
  str = str.replace(/[\s,]/g, '');

  // 4. Normalize leading zeros ("0050" -> "50", "00.50" -> "0.50")
  str = str.replace(/^0+(?=\d)/, '');

  // 5. Handle leading dot e.g. ".50" -> "0.50"
  if (str.startsWith('.')) {
    str = '0' + str;
  }

  // Validate format (digits with optional 1 or 2 decimal places)
  if (!/^\d+(\.\d{1,2})?$/.test(str)) {
    return null;
  }

  const num = parseFloat(str);
  if (!Number.isFinite(num) || num <= 0 || num > 999999999.99) {
    return null;
  }

  return str;
}

/**
 * Format Indian number grouping:
 * e.g. 100000 -> "1,00,000"
 */
function formatIndianGrouping(intStr: string): string {
  if (intStr.length <= 3) return intStr;
  const lastThree = intStr.slice(-3);
  const rest = intStr.slice(0, -3);
  const pairs = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return pairs + ',' + lastThree;
}

/**
 * Format standard number grouping (thousands):
 * e.g. 1000000 -> "1,000,000"
 */
function formatStandardGrouping(intStr: string): string {
  return intStr.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Display format for amounts (G-MON-06, G-MON-07):
 * INR: Indian grouping with symbol, e.g. ₹1,00,000.00
 * - hideZeroPaise: if true and whole amount, hide ".00" (e.g. ₹1,200). Always show paise when present (₹1,200.50).
 */
export function formatAmount(
  amount: number,
  currencyCode = 'INR',
  options: { hideZeroPaise?: boolean } = {},
): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const absAmount = Math.abs(safeAmount);
  const fixed = absAmount.toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const isNegative = safeAmount < 0 && (Number(intPart) > 0 || Number(decPart) > 0);

  const curr = getCurrency(currencyCode);
  const isINR = curr.code === 'INR';
  const groupedInt = isINR ? formatIndianGrouping(intPart) : formatStandardGrouping(intPart);

  let formattedNumber = groupedInt;
  if (options.hideZeroPaise && decPart === '00') {
    formattedNumber = groupedInt;
  } else {
    formattedNumber = `${groupedInt}.${decPart}`;
  }

  const sign = isNegative ? '−' : '';
  const space = curr.useSpace ? ' ' : '';

  if (curr.prefix) {
    return `${sign}${curr.symbol}${space}${formattedNumber}`;
  }
  return `${sign}${formattedNumber}${space}${curr.symbol}`;
}

/**
 * Short format (G-MON-08):
 * Chart labels and small tiles only, always with one decimal:
 * - Below 1,000: full amount (₹950)
 * - From 1,000: K (₹12.5K)
 * - INR from 1,00,000: L (₹3.4L). INR from 1,00,00,000: Cr (₹2.1Cr)
 * - Other currencies: M from 1,000,000 and B from 1,000,000,000
 */
export function formatShortAmount(amount: number, currencyCode = 'INR'): string {
  const safeAmount = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safeAmount);
  const curr = getCurrency(currencyCode);
  const isINR = curr.code === 'INR';
  const space = curr.useSpace ? ' ' : '';

  let valueStr = '';
  let suffix = '';

  if (isINR) {
    if (abs >= 10000000) {
      // 1 Cr = 1,00,00,000
      valueStr = (abs / 10000000).toFixed(1);
      suffix = 'Cr';
    } else if (abs >= 100000) {
      // 1 L = 1,00,000
      valueStr = (abs / 100000).toFixed(1);
      suffix = 'L';
    } else if (abs >= 1000) {
      // 1 K = 1,000
      valueStr = (abs / 1000).toFixed(1);
      suffix = 'K';
    } else {
      valueStr = Math.round(abs).toString();
    }
  } else {
    if (abs >= 1000000000) {
      valueStr = (abs / 1000000000).toFixed(1);
      suffix = 'B';
    } else if (abs >= 1000000) {
      valueStr = (abs / 1000000).toFixed(1);
      suffix = 'M';
    } else if (abs >= 1000) {
      valueStr = (abs / 1000).toFixed(1);
      suffix = 'K';
    } else {
      valueStr = Math.round(abs).toString();
    }
  }

  const isNegative = safeAmount < 0 && (valueStr !== '0' || suffix !== '');
  const sign = isNegative ? '−' : '';

  if (curr.prefix) {
    return `${sign}${curr.symbol}${space}${valueStr}${suffix}`;
  }
  return `${sign}${valueStr}${suffix}${space}${curr.symbol}`;
}

/** Largest amount a user may type (G-MON-02): 99,99,99,999.99 */
export const MAX_AMOUNT_TEXT_DIGITS = 9;

/**
 * Keypad rule (G-MON-03, G-MON-04): runs on every key press.
 */
export function sanitizeAmountInput(next: string, previous = ''): string {
  const fallback = typeof previous === 'string' ? previous : '';
  if (typeof next !== 'string') return fallback;

  // only digits and one dot
  if (!/^[0-9]*\.?[0-9]*$/.test(next)) return fallback;

  // "." on its own becomes "0."
  let text = next.startsWith('.') ? '0' + next : next;

  // remove leading zeros ("0050" -> "50", "00." -> "0.")
  text = text.replace(/^0+(?=\d)/, '').replace(/^0+\./, '0.');

  const [whole, decimals] = text.split('.');

  // block a third decimal digit
  if (decimals !== undefined && decimals.length > 2) return fallback;

  // block any digit past 99,99,99,999.99
  if (whole.length > MAX_AMOUNT_TEXT_DIGITS) return fallback;

  return text;
}

/** When the field is left: "50." -> "50.00", "7.5" -> "7.50" */
export function finishAmountInput(text: string): string {
  if (typeof text !== 'string') return '';

  const trimmed = text.trim();
  if (trimmed === '') return '';
  if (!/^\d*\.?\d*$/.test(trimmed)) return '';
  if (trimmed === '0.' || trimmed === '.') return '0.00';

  const [whole, decimals = ''] = trimmed.split('.');
  return `${whole || '0'}.${(decimals + '00').slice(0, 2)}`;
}
