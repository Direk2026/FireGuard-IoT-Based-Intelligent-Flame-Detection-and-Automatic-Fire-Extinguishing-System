import { useEffect, useRef, useState } from 'react';
import { getStatus } from './api';

const POLL_MS = 1000;
const MAX_MISSES = 3; // consecutive failures before showing "disconnected"

// Polls /api/status. Returns { connected, flame, status }.
export default function useEsp32() {
  const [status, setStatus] = useState(null);
  const [connected, setConnected] = useState(false);
  const misses = useRef(0);

  useEffect(() => {
    let alive = true;
    let timer;

    const tick = async () => {
      try {
        const data = await getStatus();
        if (!alive) return;
        misses.current = 0;
        setStatus(data);
        setConnected(true);
      } catch {
        if (!alive) return;
        misses.current += 1;
        if (misses.current >= MAX_MISSES) setConnected(false);
      }
      if (alive) timer = setTimeout(tick, POLL_MS);
    };

    tick();
    return () => { alive = false; clearTimeout(timer); };
  }, []);

  // Fail-safe: never report "safe" from stale data when the link is down.
  const flame = connected && Number(status?.fire) === 1;
  return { connected, flame, status };
}
