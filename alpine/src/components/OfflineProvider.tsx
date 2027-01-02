import { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { loadOffline } from '@/storage/startup';
import type { OfflineState } from '@/storage/recovery';

const OfflineContext = createContext<{ state: OfflineState; retry: () => void } | null>(null);

export function OfflineProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<OfflineState>({ status: 'loading' });
  useEffect(() => {
    if (state.status !== 'loading') return;
    let active = true;
    loadOffline().then(result => {
      if (active) setState(result);
    });
    return () => { active = false; };
  }, [state.status]);

  const retry = () => setState({ status: 'loading' });
  return <OfflineContext.Provider value={{ state, retry }}>{children}</OfflineContext.Provider>;
}

export function useOffline() {
  const value = useContext(OfflineContext);
  if (!value) throw new Error('Missing OfflineProvider');
  return value;
}
