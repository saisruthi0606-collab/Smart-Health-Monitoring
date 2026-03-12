import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User } from '@workspace/api-client-react';

interface AuthState {
  token: string | null;
  user: User | null;
  setAuth: (token: string, user: User) => void;
  clearAuth: () => void;
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      token: null,
      user: null,
      setAuth: (token, user) => set({ token, user }),
      clearAuth: () => set({ token: null, user: null }),
    }),
    {
      name: 'health-auth-storage',
    }
  )
);

interface DeviceState {
  connected: boolean;
  deviceName: string | null;
  demoMode: boolean;
  setDevice: (connected: boolean, deviceName?: string, demoMode?: boolean) => void;
  disconnectDevice: () => void;
}

export const useDeviceStore = create<DeviceState>()(
  persist(
    (set) => ({
      connected: false,
      deviceName: null,
      demoMode: false,
      setDevice: (connected, deviceName = 'Unknown', demoMode = false) => 
        set({ connected, deviceName, demoMode }),
      disconnectDevice: () => set({ connected: false, deviceName: null, demoMode: false }),
    }),
    {
      name: 'health-device-storage',
    }
  )
);
