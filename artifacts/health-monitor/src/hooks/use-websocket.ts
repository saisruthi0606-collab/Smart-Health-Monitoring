import { useState, useEffect, useRef } from 'react';
import type { HealthMetrics } from '@workspace/api-client-react';
import { useDeviceStore } from '@/lib/store';
import { useToast } from '@/hooks/use-toast';

export function useSensorWebSocket() {
  const [data, setData] = useState<HealthMetrics | null>(null);
  const [status, setStatus] = useState<'connecting' | 'connected' | 'disconnected'>('disconnected');
  const wsRef = useRef<WebSocket | null>(null);
  const { connected, demoMode } = useDeviceStore();
  const { toast } = useToast();

  useEffect(() => {
    // Only connect if device is logically "connected" in state
    if (!connected) {
      if (wsRef.current) {
        wsRef.current.close();
        wsRef.current = null;
      }
      setStatus('disconnected');
      return;
    }

    let reconnectTimer: number;
    let isMounted = true;

    const connect = () => {
      if (!isMounted) return;
      
      try {
        setStatus('connecting');
        const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
        const url = `${protocol}//${window.location.host}/ws/sensor-data${demoMode ? '?demo=true' : ''}`;
        
        const ws = new WebSocket(url);
        wsRef.current = ws;

        ws.onopen = () => {
          if (isMounted) {
            setStatus('connected');
            toast({
              title: "Device Connected",
              description: "Receiving live telemetry data.",
              variant: "default",
            });
          }
        };

        ws.onmessage = (event) => {
          if (!isMounted) return;
          try {
            const parsed = JSON.parse(event.data) as HealthMetrics;
            setData(parsed);
          } catch (err) {
            console.error('Failed to parse WS message', err);
          }
        };

        ws.onclose = () => {
          if (isMounted) {
            setStatus('disconnected');
            // Auto reconnect after 3 seconds if we're still supposed to be connected
            reconnectTimer = window.setTimeout(connect, 3000);
          }
        };

        ws.onerror = (err) => {
          console.error('WebSocket error', err);
          ws.close();
        };
      } catch (err) {
        console.error('WebSocket connection failed', err);
        reconnectTimer = window.setTimeout(connect, 3000);
      }
    };

    connect();

    return () => {
      isMounted = false;
      clearTimeout(reconnectTimer);
      if (wsRef.current) {
        wsRef.current.close();
      }
    };
  }, [connected, demoMode, toast]);

  return { data, status };
}
