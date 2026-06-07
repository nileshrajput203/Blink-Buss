import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import type { Item, Party, Salesman, Voucher, VoucherType } from '@/types';
import { DEMO_ITEMS, DEMO_PARTIES, DEMO_SALESMEN, DEMO_VOUCHERS } from '@/utils/demo-data';
import { genId, todayISO, voucherPrefix } from '@/utils/format';

interface AppDataState {
  parties: Party[];
  items: Item[];
  vouchers: Voucher[];
  salesmen: Salesman[];
  isLoaded: boolean;
}

interface AppDataActions {
  addParty: (party: Omit<Party, 'id'>) => Promise<Party>;
  updateParty: (party: Party) => Promise<void>;
  addItem: (item: Omit<Item, 'id'>) => Promise<Item>;
  updateItem: (item: Item) => Promise<void>;
  addVoucher: (voucher: Omit<Voucher, 'id' | 'number' | 'createdAt' | 'updatedAt'>) => Promise<Voucher>;
  cancelVoucher: (id: string) => Promise<void>;
  nextVoucherNumber: (type: VoucherType) => string;
  loadDemoData: () => Promise<void>;
  clearData: () => Promise<void>;
}

type AppDataContextValue = AppDataState & AppDataActions;

const AppDataContext = createContext<AppDataContextValue | null>(null);

const PARTIES_KEY = '@bb_parties';
const ITEMS_KEY = '@bb_items';
const VOUCHERS_KEY = '@bb_vouchers';
const SALESMEN_KEY = '@bb_salesmen';

export function AppDataProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppDataState>({
    parties: [],
    items: [],
    vouchers: [],
    salesmen: [],
    isLoaded: false,
  });

  useEffect(() => {
    Promise.all([
      AsyncStorage.getItem(PARTIES_KEY),
      AsyncStorage.getItem(ITEMS_KEY),
      AsyncStorage.getItem(VOUCHERS_KEY),
      AsyncStorage.getItem(SALESMEN_KEY),
    ]).then(([p, i, v, s]) => {
      const parties: Party[] = p ? JSON.parse(p) : [];
      const items: Item[] = i ? JSON.parse(i) : [];
      const vouchers: Voucher[] = v ? JSON.parse(v) : [];
      const salesmen: Salesman[] = s ? JSON.parse(s) : [];

      if (parties.length === 0 && items.length === 0 && vouchers.length === 0) {
        // First launch — load demo data
        setState({ parties: DEMO_PARTIES, items: DEMO_ITEMS, vouchers: DEMO_VOUCHERS, salesmen: DEMO_SALESMEN, isLoaded: true });
        AsyncStorage.setItem(PARTIES_KEY, JSON.stringify(DEMO_PARTIES));
        AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(DEMO_ITEMS));
        AsyncStorage.setItem(VOUCHERS_KEY, JSON.stringify(DEMO_VOUCHERS));
        AsyncStorage.setItem(SALESMEN_KEY, JSON.stringify(DEMO_SALESMEN));
      } else {
        setState({ parties, items, vouchers, salesmen, isLoaded: true });
      }
    });
  }, []);

  const saveParties = (parties: Party[]) => {
    AsyncStorage.setItem(PARTIES_KEY, JSON.stringify(parties));
  };
  const saveItems = (items: Item[]) => {
    AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(items));
  };
  const saveVouchers = (vouchers: Voucher[]) => {
    AsyncStorage.setItem(VOUCHERS_KEY, JSON.stringify(vouchers));
  };

  const addParty = useCallback(async (party: Omit<Party, 'id'>): Promise<Party> => {
    const newParty: Party = { ...party, id: genId() };
    setState(prev => {
      const next = [...prev.parties, newParty];
      saveParties(next);
      return { ...prev, parties: next };
    });
    return newParty;
  }, []);

  const updateParty = useCallback(async (party: Party) => {
    setState(prev => {
      const next = prev.parties.map(p => (p.id === party.id ? party : p));
      saveParties(next);
      return { ...prev, parties: next };
    });
  }, []);

  const addItem = useCallback(async (item: Omit<Item, 'id'>): Promise<Item> => {
    const newItem: Item = { ...item, id: genId() };
    setState(prev => {
      const next = [...prev.items, newItem];
      saveItems(next);
      return { ...prev, items: next };
    });
    return newItem;
  }, []);

  const updateItem = useCallback(async (item: Item) => {
    setState(prev => {
      const next = prev.items.map(i => (i.id === item.id ? item : i));
      saveItems(next);
      return { ...prev, items: next };
    });
  }, []);

  const nextVoucherNumber = useCallback((type: VoucherType): string => {
    const prefix = voucherPrefix(type);
    const year = new Date().getFullYear();
    const existing = state.vouchers.filter(v => v.type === type);
    const num = (existing.length + 1).toString().padStart(3, '0');
    return `${prefix}-${year}-${num}`;
  }, [state.vouchers]);

  const addVoucher = useCallback(async (voucherData: Omit<Voucher, 'id' | 'number' | 'createdAt' | 'updatedAt'>): Promise<Voucher> => {
    const now = new Date().toISOString();
    const number = voucherPrefix(voucherData.type) + '-' + new Date().getFullYear() + '-' +
      (state.vouchers.filter(v => v.type === voucherData.type).length + 1).toString().padStart(3, '0');
    const newVoucher: Voucher = {
      ...voucherData,
      id: genId(),
      number,
      createdAt: now,
      updatedAt: now,
    };
    setState(prev => {
      const next = [newVoucher, ...prev.vouchers];
      saveVouchers(next);
      return { ...prev, vouchers: next };
    });
    return newVoucher;
  }, [state.vouchers]);

  const cancelVoucher = useCallback(async (id: string) => {
    setState(prev => {
      const next = prev.vouchers.map(v => v.id === id ? { ...v, status: 'cancelled' as const, updatedAt: new Date().toISOString() } : v);
      saveVouchers(next);
      return { ...prev, vouchers: next };
    });
  }, []);

  const loadDemoData = useCallback(async () => {
    setState({ parties: DEMO_PARTIES, items: DEMO_ITEMS, vouchers: DEMO_VOUCHERS, salesmen: DEMO_SALESMEN, isLoaded: true });
    await AsyncStorage.setItem(PARTIES_KEY, JSON.stringify(DEMO_PARTIES));
    await AsyncStorage.setItem(ITEMS_KEY, JSON.stringify(DEMO_ITEMS));
    await AsyncStorage.setItem(VOUCHERS_KEY, JSON.stringify(DEMO_VOUCHERS));
    await AsyncStorage.setItem(SALESMEN_KEY, JSON.stringify(DEMO_SALESMEN));
  }, []);

  const clearData = useCallback(async () => {
    setState({ parties: [], items: [], vouchers: [], salesmen: [], isLoaded: true });
    await AsyncStorage.multiRemove([PARTIES_KEY, ITEMS_KEY, VOUCHERS_KEY, SALESMEN_KEY]);
  }, []);

  return (
    <AppDataContext.Provider value={{ ...state, addParty, updateParty, addItem, updateItem, addVoucher, cancelVoucher, nextVoucherNumber, loadDemoData, clearData }}>
      {children}
    </AppDataContext.Provider>
  );
}

export function useAppData(): AppDataContextValue {
  const ctx = useContext(AppDataContext);
  if (!ctx) throw new Error('useAppData must be used within AppDataProvider');
  return ctx;
}
