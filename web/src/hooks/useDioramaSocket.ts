import { useEffect, useState, useRef, useCallback } from 'react';
import { Tenant, AvatarItem, WSMessage } from '../types';

export function useDioramaSocket() {
  const [tenants, setTenants] = useState<Tenant[]>([]);
  const [avatars, setAvatars] = useState<AvatarItem[]>([]);
  const [connected, setConnected] = useState<boolean>(false);
  const [selectedTenant, setSelectedTenant] = useState<Tenant | null>(null);

  const [loadState, setLoadState] = useState<'loading' | 'ready' | 'error'>('loading');
  const tenantsRequest = useRef<AbortController>();
  const fetchTenants = useCallback(async () => {
    tenantsRequest.current?.abort();
    const request = new AbortController();
    tenantsRequest.current = request;
    try {
      const res = await fetch('/api/v1/tenants', { signal: request.signal, cache: 'no-store' });
      if (!res.ok) throw new Error('Daftar proyek gagal dimuat');
      const data = await res.json();
      if (!request.signal.aborted) {
        setTenants(Array.isArray(data) ? data : []);
        setLoadState('ready');
      }
    } catch {
      if (!request.signal.aborted) setLoadState('error');
    }
  }, []);

  useEffect(() => {
    void fetchTenants();
    return () => tenantsRequest.current?.abort();
  }, [fetchTenants]);

  // Handle incoming websocket messages
  const handleMessage = useCallback((msg: WSMessage) => {
    switch (msg.t) {
      case 'snap': {
        const activeMap = new Map<string, { active: number; status: string }>();
        msg.tenants.forEach((st) => {
          activeMap.set(st.id, { active: st.active, status: st.status });
        });

        setTenants((prev) =>
          prev.map((t) => {
            const match = activeMap.get(t.id);
            if (match) {
              return {
                ...t,
                active: match.active,
                status: match.status as Tenant['status'],
              };
            }
            return t;
          })
        );
        break;
      }

      case 'enter': {
        // Increment tenant active counter
        setTenants((prev) =>
          prev.map((t) => (t.id === msg.tenant ? { ...t, active: t.active + 1 } : t))
        );

        // Cap at 60 active 3D avatars
        setAvatars((prev) => {
          if (prev.length >= 60) {
            return prev;
          }
          return [
            ...prev.filter((a) => a.vid !== msg.vid),
            {
              vid: msg.vid,
              tenantId: msg.tenant,
              spawnTime: performance.now(),
              state: 'walking',
            },
          ];
        });
        break;
      }

      case 'leave': {
        // Decrement tenant active counter
        setTenants((prev) =>
          prev.map((t) =>
            t.id === msg.tenant ? { ...t, active: Math.max(0, t.active - 1) } : t
          )
        );

        // Mark avatar as leaving, then remove after animation
        setAvatars((prev) =>
          prev.map((a) => (a.vid === msg.vid ? { ...a, state: 'leaving' } : a))
        );

        setTimeout(() => {
          setAvatars((prev) => prev.filter((a) => a.vid !== msg.vid));
        }, 800);
        break;
      }

      case 'status': {
        setTenants((prev) =>
          prev.map((t) => (t.id === msg.tenant ? { ...t, status: msg.state } : t))
        );
        break;
      }
    }
  }, []);

  // WebSocket connection management with reconnect
  useEffect(() => {
    let ws: WebSocket | null = null;
    let sse: EventSource | null = null;
    let timer: ReturnType<typeof setTimeout> | null = null;
    let isCancelled = false;

    function connect() {
      if (isCancelled) return;
      const proto = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const wsUrl = `${proto}//${window.location.host}/ws?role=dashboard`;

      try {
        ws = new WebSocket(wsUrl);

        ws.onopen = () => {
          void fetchTenants();
          setConnected(true);
        };

        ws.onmessage = (event) => {
          try {
            const data = JSON.parse(event.data);
            handleMessage(data);
          } catch {
            // Non-JSON ignored
          }
        };

        ws.onclose = () => {
          setConnected(false);
          if (!isCancelled) {
            timer = setTimeout(connect, 3000);
          }
        };

        ws.onerror = () => {
          try {
            ws?.close();
          } catch {
            // Ignore
          }
        };
      } catch {
        // Fallback to Server-Sent Events (/events)
        try {
          sse = new EventSource('/events');
          sse.onopen = () => {
            void fetchTenants();
            setConnected(true);
          };
          sse.onmessage = (e) => {
            try {
              const data = JSON.parse(e.data);
              handleMessage(data);
            } catch {
              // Ignore
            }
          };
          sse.onerror = () => {
            setConnected(false);
            sse?.close();
            if (!isCancelled) timer = setTimeout(connect, 4000);
          };
        } catch {
          if (!isCancelled) timer = setTimeout(connect, 4000);
        }
      }
    }

    connect();

    return () => {
      isCancelled = true;
      if (timer) clearTimeout(timer);
      if (ws) ws.close();
      if (sse) sse.close();
    };
  }, [handleMessage, fetchTenants]);

  return {
    tenants,
    loadState,
    avatars,
    connected,
    selectedTenant,
    setSelectedTenant,
    refetch: fetchTenants,
  };
}
