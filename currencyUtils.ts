
import { Currency } from '../types.ts';

export const formatCurrency = (amount: number, currency: Currency): string => {
  const options: Intl.NumberFormatOptions = {
    style: 'currency',
    currency: currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  };
  
  // Use locales that provide the desired currency symbols (HK$ for HKD, ¥ for RMB)
  const locale = currency === 'HKD' ? 'en-HK' : 'zh-CN';
  
  try {
    return new Intl.NumberFormat(locale, options).format(amount);
  } catch (e) {
    console.error("Currency formatting error:", e);
    return `${amount.toFixed(2)} ${currency}`;
  }
};
