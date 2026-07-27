import React, { createContext, useContext, useState, ReactNode } from 'react';

type CurrencyCode = 'USD' | 'EUR' | 'INR' | 'GBP' | 'JPY' | 'AUD' | 'CAD';

interface CurrencyRates {
  [key: string]: { rate: number; symbol: string };
}

const rates: CurrencyRates = {
  USD: { rate: 1, symbol: '$' },
  EUR: { rate: 0.92, symbol: '€' },
  INR: { rate: 83.2, symbol: '₹' },
  GBP: { rate: 0.79, symbol: '£' },
  JPY: { rate: 151.4, symbol: '¥' },
  AUD: { rate: 1.53, symbol: 'A$' },
  CAD: { rate: 1.36, symbol: 'C$' },
};

interface CurrencyContextType {
  currency: CurrencyCode;
  setCurrency: (currency: CurrencyCode) => void;
  formatCurrency: (amount: number) => string;
}

const CurrencyContext = createContext<CurrencyContextType | undefined>(undefined);

export function CurrencyProvider({ children }: { children: ReactNode }) {
  const [currency, setCurrency] = useState<CurrencyCode>('USD');

  const formatCurrency = (amount: number) => {
    const { rate, symbol } = rates[currency];
    const converted = amount * rate;
    
    // For INR, it's customary to use Indian numbering system, but keeping it standard for simplicity
    return `${symbol}${converted.toFixed(2)}`;
  };

  return (
    <CurrencyContext.Provider value={{ currency, setCurrency, formatCurrency }}>
      {children}
    </CurrencyContext.Provider>
  );
}

export const useCurrency = () => {
  const context = useContext(CurrencyContext);
  if (context === undefined) {
    throw new Error('useCurrency must be used within a CurrencyProvider');
  }
  return context;
};
