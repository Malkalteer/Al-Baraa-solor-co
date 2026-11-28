import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { api } from '../lib/api';
import type { SiteData } from '../types';

interface SiteCtx {
  data: SiteData | null;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
}

const Ctx = createContext<SiteCtx>({ data: null, loading: true, error: null, reload: async () => {} });

export const SiteProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [data, setData] = useState<SiteData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    try {
      const d = await api.get<SiteData>('/api/public/site');
      setData(d);
      setError(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    reload();
  }, [reload]);

  return <Ctx.Provider value={{ data, loading, error, reload }}>{children}</Ctx.Provider>;
};

export const useSite = () => useContext(Ctx);

/** Convenience accessor used by most public components. */
export const useSettings = () => useContext(Ctx).data?.settings;
