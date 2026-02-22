import { useState, useEffect, useRef } from 'react';
import { Session } from '../types';
import { ApiService } from '../services/api';

export function useSession(osType: string | null) {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const sessionRef = useRef<Session | null>(null);

  useEffect(() => {
    if (!osType) return;

    let mounted = true;

    const createSession = async () => {
      setLoading(true);
      setError(null);

      try {
        const newSession = await ApiService.createSession(osType);
        if (mounted) {
          setSession(newSession);
          sessionRef.current = newSession;
        }
      } catch (err) {
        if (mounted) {
          setError(err instanceof Error ? err.message : 'Failed to create session');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    createSession();

    return () => {
      mounted = false;
      if (sessionRef.current) {
        ApiService.deleteSession(sessionRef.current.sessionId).catch(console.error);
        sessionRef.current = null;
      }
    };
  }, [osType]);

  const reset = async () => {
    if (session) {
      try {
        await ApiService.deleteSession(session.sessionId);
      } catch (err) {
        console.error('Failed to delete session:', err);
      }
    }
    sessionRef.current = null;
    setSession(null);
    setError(null);
  };

  return {
    session,
    loading,
    error,
    reset,
  };
}
