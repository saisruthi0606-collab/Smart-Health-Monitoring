import React from 'react';
import { ProtectedLayout } from '@/components/layout';
import { useAuthStore } from '@/lib/store';
import { GlassCard } from '@/components/custom-ui';
import { User as UserIcon, Mail, Shield, Calendar, Activity } from 'lucide-react';
import { format } from 'date-fns';

export default function Profile() {
  const { user } = useAuthStore();

  if (!user) return null;

  return (
    <ProtectedLayout>
      <div className="max-w-3xl mx-auto space-y-6">
        
        <div>
          <h1 className="text-3xl font-display font-bold text-foreground">Patient Profile</h1>
          <p className="text-muted-foreground mt-1">Manage your personal information and account settings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          {/* Avatar Card */}
          <GlassCard className="col-span-1 flex flex-col items-center justify-center text-center p-8 bg-gradient-to-b from-card to-background">
            <div className="w-32 h-32 rounded-full bg-gradient-to-tr from-primary to-accent p-1 mb-4 shadow-[0_0_30px_rgba(6,182,212,0.3)]">
              <div className="w-full h-full rounded-full bg-background flex items-center justify-center border-4 border-background">
                <span className="text-4xl font-display font-bold text-transparent bg-clip-text bg-gradient-to-br from-primary to-accent">
                  {user.fullName.charAt(0)}
                </span>
              </div>
            </div>
            <h2 className="text-2xl font-bold text-foreground">{user.fullName}</h2>
            <p className="text-primary font-medium mt-1">@{user.username}</p>
            <div className="mt-6 inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-success/10 text-success text-sm font-medium border border-success/20">
              <Shield size={16} /> Verified Patient
            </div>
          </GlassCard>

          {/* Details Card */}
          <GlassCard className="col-span-1 md:col-span-2 p-8">
            <h3 className="text-lg font-semibold border-b border-white/10 pb-4 mb-6">Account Details</h3>
            
            <div className="space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/5 rounded-xl text-muted-foreground">
                  <UserIcon size={20} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Full Name</p>
                  <p className="text-base font-medium text-foreground">{user.fullName}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/5 rounded-xl text-muted-foreground">
                  <Mail size={20} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Email Address</p>
                  <p className="text-base font-medium text-foreground">{user.email}</p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="p-3 bg-white/5 rounded-xl text-muted-foreground">
                  <Calendar size={20} />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Member Since</p>
                  <p className="text-base font-medium text-foreground">
                    {format(new Date(user.createdAt), 'MMMM do, yyyy')}
                  </p>
                </div>
              </div>
            </div>
          </GlassCard>

          {/* Dummy Stats Card to fill layout */}
          <GlassCard className="col-span-1 md:col-span-3 bg-[url('/images/login-bg.png')] bg-cover bg-center relative overflow-hidden">
             <div className="absolute inset-0 bg-background/90 backdrop-blur-md z-0" />
             <div className="relative z-10 flex flex-col md:flex-row items-center justify-between p-4 gap-6">
                <div className="flex items-center gap-4">
                  <div className="p-4 rounded-2xl bg-primary/20 text-primary">
                    <Activity size={32} />
                  </div>
                  <div>
                    <h4 className="text-xl font-bold text-foreground">Aegis AI Active</h4>
                    <p className="text-sm text-muted-foreground">Continuous monitoring enabled.</p>
                  </div>
                </div>
                <div className="text-center md:text-right">
                   <p className="text-sm text-muted-foreground uppercase tracking-wider font-semibold mb-1">Data Points Analyzed</p>
                   <p className="text-3xl font-display font-bold text-primary text-glow">1,492,034</p>
                </div>
             </div>
          </GlassCard>

        </div>
      </div>
    </ProtectedLayout>
  );
}
