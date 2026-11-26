import { useEffect, useState } from 'react';
import { getPlans } from '@/services/esimService';
import type { ESimPlan } from '@/types/esim';

export function useESimPlans(countryCode?: string) {
  const [plans, setPlans] = useState<ESimPlan[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    getPlans(countryCode)
      .then((data) => {
        if (!cancelled) setPlans(data);
      })
      .catch((err: unknown) => {
        if (!cancelled) {
          const msg = err instanceof Error ? err.message : 'Failed to load plans';
          setError(msg);
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [countryCode]);

  return { plans, loading, error };
}
