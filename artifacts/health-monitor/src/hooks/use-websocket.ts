import { useState, useEffect, useRef } from 'react';
import type { HealthMetrics } from '@workspace/api-client-react';
import { useDeviceStore, useAuthStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export function useSensorWebSocket() {
  const [data, setData] = useState<HealthMetrics | null>(null);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const { connected, demoMode, setDevice } = useDeviceStore();
  const token = useAuthStore((s) => s.token);
  const { toast } = useToast();
  const reconnectTimerRef = useRef<number | null>(null);
  const isMountedRef = useRef(true);

  // Auto-enable demo mode if not connected
  useEffect(() => {
    if (!connected) {
      setDevice(true, 'Demo Watch (Auto)', true);
    }
  }, []);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    if (!connected) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setStatus('disconnected');
      return;
    }

    const connect = () => {
      if (!isMountedRef.current) return;
      if (wsRef.current && (wsRef.current.readyState === WebSocket.OPEN || wsRef.current.readyState === WebSocket.CONNECTING)) {
        return;
      }

      setStatus('connecting');

      try {
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const tokenParam = token ? `?token=${encodeURIComponent(token)}` : '';
        const url = `${protocol}//${window.location.host}/api/ws/sensor-data${tokenParam}`;

        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
          if (!isMountedRef.current) return;
          setStatus('connected');
          toast({
            title: 'Device Connected',
            description: 'Receiving live telemetry data.',
          });
        };

        ws.onmessage = (event) => {
          if (!isMountedRef.current) return;
          try {
            const parsed = JSON.parse(event.data as string);
            // Backend sends { type: "sensor_data", data: {...} } or { type: "connected", ... }
            if (parsed.type === 'sensor_data' && parsed.data) {
              setData(parsed.data as HealthMetrics);
            } else if (parsed.type === 'connected') {
              // handshake message — ignore
            }
          } catch (err) {
            console.error('Failed to parse WS message', err);
          }
        };

        ws.onclose = () => {
          if (!isMountedRef.current) return;
          setStatus('disconnected');
          // Auto-reconnect after 3s
          reconnectTimerRef.current = window.setTimeout(connect, 3000);
        };

        ws.onerror = () => {
          ws.close();
        };
      } catch (err) {
        console.error('WebSocket connection failed', err);
        reconnectTimerRef.current = window.setTimeout(connect, 3000);
      }
    };

    connect();

    return () => {
      if (reconnectTimerRef.current !== null) {
        clearTimeout(reconnectTimerRef.current);
        reconnectTimerRef.current = null;
      }
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
    };
  }, [connected, token, toast]);

  return { data, status };
}
