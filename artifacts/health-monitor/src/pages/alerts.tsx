import React, { useState } from 'react';
import { ProtectedLayout } from '@/components/layout';
import { useGetAlerts, useMarkAlertRead, useSendEmergencyAlert, type HealthAlert } from '@workspace/api-client-react';
import { useAuthHeaders } from '@/hooks/use-auth-api';
import { MotionCard, PremiumButton, GlassCard } from '@/components/custom-ui';
import { Bell, AlertTriangle, CheckCircle2, Siren, Filter } from 'lucide-react';
import { format } from 'date-fns';
import { useToast } from '@/hooks/use-toast';
import { useQueryClient } from '@tanstack/react-query';
import { motion, AnimatePresence } from 'framer-motion';

export default function Alerts() {
  const [unreadOnly, setUnreadOnly] = useState(false);
  const headers = useAuthHeaders();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const { data: alerts, isLoading } = useGetAlerts(
    { unreadOnly: unreadOnly ? true : undefined }, 
    { request: { headers } }
  );

  const markReadMutation = useMarkAlertRead({ request: { headers } });
  const emergencyMutation = useSendEmergencyAlert({ request: { headers } });

  const handleMarkRead = async (id: number) => {
    try {
      await markReadMutation.mutateAsync({ alertId: id });
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    } catch (err) {
      toast({ title: "Error", description: "Failed to mark as read", variant: "destructive" });
    }
  };

  const handleEmergency = async () => {
    try {
      await emergencyMutation.mutateAsync({
        data: { message: "User initiated emergency alert", location: "Home" }
      });
      toast({ 
        title: "Emergency Alert Sent", 
        description: "Simulated SMS and Email notifications dispatched to emergency contacts.",
        variant: "destructive" 
      });
      queryClient.invalidateQueries({ queryKey: ['/api/alerts'] });
    } catch (err) {
      toast({ title: "Failed", description: "Could not send alert", variant: "destructive" });
    }
  };

  const getSeverityStyles = (severity: string) => {
    switch(severity) {
      case 'critical': return 'bg-destructive/10 text-destructive border-destructive/30';
      case 'high': return 'bg-warning/10 text-warning border-warning/30';
      case 'medium': return 'bg-blue-500/10 text-blue-500 border-blue-500/30';
      default: return 'bg-muted text-muted-foreground border-white/10';
    }
  };

  return (
    <ProtectedLayout>
      <div className="flex flex-col gap-6 pb-12 max-w-4xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 bg-[url('/images/login-bg.png')] bg-cover bg-center rounded-2xl p-6 relative overflow-hidden border border-white/10">
          <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-0" />
          <div className="relative z-10">
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 bg-primary/20 rounded-xl text-primary">
                <Bell size={24} />
              </div>
              <h1 className="text-3xl font-display font-bold text-foreground">Health Alerts</h1>
            </div>
            <p className="text-muted-foreground">Monitor AI-detected anomalies and system notifications.</p>
          </div>
          <div className="relative z-10 shrink-0">
             <PremiumButton 
                variant="destructive" 
                onClick={handleEmergency}
                isLoading={emergencyMutation.isPending}
                className="w-full md:w-auto shadow-[0_0_30px_rgba(239,68,68,0.4)] hover:shadow-[0_0_40px_rgba(239,68,68,0.6)]"
              >
                <Siren className="w-5 h-5 mr-2 animate-pulse" /> SOS Emergency
              </PremiumButton>
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-display font-semibold">Recent Notifications</h2>
          <button 
            onClick={() => setUnreadOnly(!unreadOnly)}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl border transition-colors text-sm font-medium
              ${unreadOnly ? 'bg-primary/20 text-primary border-primary/30' : 'bg-card text-muted-foreground border-white/10 hover:bg-white/5'}
            `}
          >
            <Filter size={16} />
            {unreadOnly ? 'Showing Unread' : 'Filter Unread'}
          </button>
        </div>

        {/* List */}
        <div className="space-y-4">
          {isLoading ? (
            Array(3).fill(0).map((_, i) => (
              <GlassCard key={i} className="animate-pulse h-24" />
            ))
          ) : alerts?.length === 0 ? (
            <GlassCard className="text-center py-12 flex flex-col items-center justify-center text-muted-foreground">
              <CheckCircle2 size={48} className="mb-4 text-white/20" />
              <p className="text-lg font-medium">All clear!</p>
              <p className="text-sm">No alerts to display for the current filter.</p>
            </GlassCard>
          ) : (
            <AnimatePresence>
              {alerts?.map((alert: HealthAlert, index: number) => (
                <motion.div
                  key={alert.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: index * 0.05 }}
                >
                  <GlassCard hover className={`flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 ${!alert.isRead ? 'border-l-4 border-l-primary box-glow-primary' : 'opacity-70'}`}>
                    <div className="flex items-start gap-4">
                      <div className={`p-3 rounded-full mt-1 ${alert.severity === 'critical' ? 'bg-destructive/20 text-destructive' : 'bg-white/5 text-muted-foreground'}`}>
                        <AlertTriangle size={24} />
                      </div>
                      <div>
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs px-2 py-0.5 rounded-md border font-semibold uppercase tracking-wider ${getSeverityStyles(alert.severity)}`}>
                            {alert.severity}
                          </span>
                          <span className="text-xs text-muted-foreground font-mono">
                            {format(new Date(alert.createdAt), 'MMM d, HH:mm:ss')}
                          </span>
                        </div>
                        <h3 className="text-base font-semibold text-foreground">{alert.message}</h3>
                        <p className="text-sm text-muted-foreground capitalize mt-0.5">Type: {alert.type.replace(/_/g, ' ')}</p>
                      </div>
                    </div>
                    
                    {!alert.isRead && (
                      <PremiumButton 
                        variant="outline" 
                        size="sm"
                        onClick={() => handleMarkRead(alert.id)}
                        className="shrink-0"
                      >
                        <CheckCircle2 className="w-4 h-4 mr-2 text-primary" /> Mark Read
                      </PremiumButton>
                    )}
                  </GlassCard>
                </motion.div>
              ))}
            </AnimatePresence>
          )}
        </div>
      </div>
    </ProtectedLayout>
  );
}
