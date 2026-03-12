import { useAuthStore } from '@/lib/store';

// Helper to get authorization headers
export function useAuthHeaders() {
  const token = useAuthStore((s) => s.token);
  return token ? { Authorization: `Bearer ${token}` } : {};
}

// Wrapper for custom fetch requests if needed, though we primarily
// pass headers directly to the generated React Query hooks via their options.
export function createRequestOptions(token: string | null): RequestInit {
  return {
    headers: token ? { Authorization: `Bearer ${token}` } : {}
  };
}
