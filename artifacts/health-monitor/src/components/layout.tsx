import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useAuthStore, useDeviceStore } from '@/lib/store';
import { 
  LayoutDashboard, 
  Bell, 
  User, 
  LogOut, 
  Activity, 
  Menu, 
  X, 
  SmartphoneNfc,
  Wifi,
  WifiOff
} from 'lucide-react';
import { PremiumButton } from './custom-ui';
import { useLogout, useConnectDevice, useDisconnectDevice } from '@workspace/api-client-react';
import { useAuthHeaders } from '@/hooks/use-auth-api';
import { useToast } from '@/hooks/use-toast';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { PremiumInput } from './custom-ui';

export function ProtectedLayout({ children }: { children: React.ReactNode }) {
  const [location, setLocation] = useLocation();
  const { token, user, clearAuth } = useAuthStore();
  const { connected, deviceName, setDevice, disconnectDevice } = useDeviceStore();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [deviceNameInput, setDeviceNameInput] = useState('');
  
  const headers = useAuthHeaders();
  const { toast } = useToast();

  const logoutMutation = useLogout({ request: { headers } });
  const connectMutation = useConnectDevice({ request: { headers } });
  const disconnectMutation = useDisconnectDevice({ request: { headers } });

  // Redirect if not logged in
  React.useEffect(() => {
    if (!token) {
      setLocation('/login');
    }
  }, [token, setLocation]);

  if (!token) return null;

  const handleLogout = async () => {
    try {
      await logoutMutation.mutateAsync();
      clearAuth();
      disconnectDevice();
      setLocation('/login');
    } catch (err) {
      // Even if API fails, clear local state
      clearAuth();
      disconnectDevice();
      setLocation('/login');
    }
  };

  const handleConnect = async (demoMode: boolean) => {
    try {
      const name = demoMode ? 'Demo Watch X' : (deviceNameInput || 'Unknown Device');
      await connectMutation.mutateAsync({ data: { deviceName: name, demoMode } });
      setDevice(true, name, demoMode);
      setIsConnectModalOpen(false);
      toast({
        title: "Connection Initiated",
        description: `Connecting to ${name}...`,
      });
    } catch (err) {
      toast({
        title: "Connection Failed",
        description: "Failed to connect to device.",
        variant: "destructive",
      });
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectMutation.mutateAsync();
      disconnectDevice();
      toast({
        title: "Disconnected",
        description: "Device has been disconnected.",
      });
    } catch (err) {
      console.error(err);
      disconnectDevice(); // force local disconnect
    }
  };

  const navItems = [
    { href: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/alerts', label: 'Alerts', icon: Bell },
    { href: '/profile', label: 'Profile', icon: User },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col md:flex-row overflow-hidden">
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 border-b border-white/5 bg-card/50 backdrop-blur-md z-50">
        <div className="flex items-center gap-2">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-8 h-8" />
          <span className="font-display font-bold text-xl text-foreground">Aegis AI</span>
        </div>
        <button onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} className="text-foreground p-2">
          {isMobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
        </button>
      </div>

      {/* Sidebar */}
      <aside className={`
        fixed md:static inset-y-0 left-0 z-40 w-64 glass-panel border-y-0 border-l-0 rounded-none flex flex-col transition-transform duration-300 ease-in-out
        ${isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
      `}>
        <div className="p-6 hidden md:flex items-center gap-3">
          <img src={`${import.meta.env.BASE_URL}images/logo.png`} alt="Logo" className="w-10 h-10 drop-shadow-[0_0_15px_rgba(6,182,212,0.5)]" />
          <span className="font-display font-bold text-2xl text-foreground tracking-tight">Aegis <span className="text-primary">AI</span></span>
        </div>

        <div className="px-4 py-2 mt-4 md:mt-0">
          <div className="p-4 rounded-xl bg-black/20 border border-white/5 flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">Device Status</span>
              {connected ? (
                <span className="flex items-center gap-1 text-xs font-medium text-success">
                  <span className="w-2 h-2 rounded-full bg-success animate-pulse" /> Live
                </span>
              ) : (
                <span className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                  <span className="w-2 h-2 rounded-full bg-muted-foreground" /> Offline
                </span>
              )}
            </div>
            
            {connected ? (
              <div className="flex flex-col gap-2">
                <div className="flex items-center gap-2 text-sm text-foreground font-medium">
                  <Wifi className="w-4 h-4 text-primary" />
                  <span className="truncate">{deviceName}</span>
                </div>
                <PremiumButton size="sm" variant="outline" onClick={handleDisconnect} className="w-full text-xs h-8">
                  Disconnect
                </PremiumButton>
              </div>
            ) : (
              <PremiumButton size="sm" onClick={() => setIsConnectModalOpen(true)} className="w-full text-xs h-8">
                <SmartphoneNfc className="w-4 h-4 mr-2" /> Connect Wearable
              </PremiumButton>
            )}
          </div>
        </div>

        <nav className="flex-1 px-4 py-6 space-y-2">
          {navItems.map((item) => {
            const isActive = location === item.href;
            return (
              <Link key={item.href} href={item.href} onClick={() => setIsMobileMenuOpen(false)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 font-medium ${
                  isActive 
                    ? 'bg-primary/10 text-primary border border-primary/20 shadow-[inset_0_0_20px_rgba(6,182,212,0.1)]' 
                    : 'text-muted-foreground hover:bg-white/5 hover:text-foreground'
                }`}
              >
                <item.icon className={`w-5 h-5 ${isActive ? 'text-primary' : ''}`} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="p-4 mt-auto">
          <div className="flex items-center gap-3 px-4 py-3 bg-black/20 rounded-xl mb-4">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-primary to-accent flex items-center justify-center text-primary-foreground font-bold font-display">
              {user?.fullName?.charAt(0) || 'U'}
            </div>
            <div className="flex flex-col overflow-hidden">
              <span className="text-sm font-medium text-foreground truncate">{user?.fullName}</span>
              <span className="text-xs text-muted-foreground truncate">{user?.email}</span>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-3 w-full text-left text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-xl transition-colors font-medium"
          >
            <LogOut className="w-5 h-5" />
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 relative overflow-y-auto overflow-x-hidden p-4 md:p-8 pt-20 md:pt-8">
        <div className="max-w-6xl mx-auto">
          {children}
        </div>
      </main>

      {/* Connect Modal */}
      <Dialog open={isConnectModalOpen} onOpenChange={setIsConnectModalOpen}>
        <DialogContent className="sm:max-w-md bg-card border-white/10 glass-panel">
          <DialogHeader>
            <DialogTitle className="text-2xl font-display">Connect Wearable</DialogTitle>
            <DialogDescription className="text-muted-foreground">
              Enter your device ID to start receiving live health telemetry, or use Demo Mode to simulate data.
            </DialogDescription>
          </DialogHeader>
          <div className="py-4 space-y-4">
            <div className="space-y-2">
              <label className="text-sm font-medium text-foreground">Device Name / ID</label>
              <PremiumInput 
                placeholder="e.g. Apple Watch Series 9" 
                value={deviceNameInput}
                onChange={(e) => setDeviceNameInput(e.target.value)}
                icon={<Watch className="w-4 h-4" />}
              />
            </div>
          </div>
          <DialogFooter className="flex-col sm:flex-row gap-2">
            <PremiumButton variant="outline" onClick={() => handleConnect(true)} className="w-full sm:w-auto text-primary border-primary/30 hover:bg-primary/10">
              <Activity className="w-4 h-4 mr-2" /> Start Demo Mode
            </PremiumButton>
            <PremiumButton onClick={() => handleConnect(false)} disabled={!deviceNameInput} className="w-full sm:w-auto">
              Connect Device
            </PremiumButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      
      {/* Overlay for mobile sidebar */}
      {isMobileMenuOpen && (
        <div 
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsMobileMenuOpen(false)}
        />
      )}
    </div>
  );
}

// Missing Watch icon import above, adding a substitute inline for completeness
const Watch = ({ className }: { className?: string }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinelinejoin="round" className={className}><rect width="12" height="12" x="6" y="6" rx="3"/><path d="M7 6V3a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v3"/><path d="M7 18v3a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1v-3"/></svg>
);
