import { describe, expect, it } from '@jest/globals';
import {
  CURRENCY_MAP,
  SUPPORTED_CURRENCIES,
  detectDefaultCurrency,
  getCurrency,
} from '../currencies';

describe('currencies (CUR-01)', () => {
  it('contains all 18 supported currencies with valid metadata', () => {
    expect(SUPPORTED_CURRENCIES.length).toBe(18);
    const codes = SUPPORTED_CURRENCIES.map((c) => c.code);
    expect(new Set(codes).size).toBe(18);

    const expectedCodes = [
      'INR',
      'USD',
      'EUR',
      'GBP',
      'JPY',
      'BDT',
      'SGD',
      'AUD',
      'CAD',
      'MYR',
      'LKR',
      'NPR',
      'AED',
      'SAR',
      'QAR',
      'KWD',
      'OMR',
      'CHF',
    ];

    for (const code of expectedCodes) {
      expect(codes).toContain(code);
      const currency = CURRENCY_MAP.get(code);
      expect(currency).toBeDefined();
      expect(currency?.name.trim().length).toBeGreaterThan(0);
      expect(currency?.symbol.trim().length).toBeGreaterThan(0);
    }
  });

  it('defaults to INR if code is unknown, empty, or missing', () => {
    expect(getCurrency(null).code).toBe('INR');
    expect(getCurrency(undefined).code).toBe('INR');
    expect(getCurrency('').code).toBe('INR');
    expect(getCurrency('   ').code).toBe('INR');
    expect(getCurrency('UNKNOWN').code).toBe('INR');
  });

  it('resolves currency codes case-insensitively and ignores outer whitespace', () => {
    expect(getCurrency('usd').code).toBe('USD');
    expect(getCurrency('  eur  ').code).toBe('EUR');
    expect(getCurrency('kwd').symbol).toBe('KWD');
    expect(getCurrency('omr').useSpace).toBe(true);
  });

  it('detects default currency or falls back to INR', () => {
    const detected = detectDefaultCurrency();
    expect(typeof detected).toBe('string');
    expect(detected.length).toBe(3);
    expect(CURRENCY_MAP.has(detected)).toBe(true);
  });
});
