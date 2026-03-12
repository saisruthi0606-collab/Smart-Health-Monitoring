import React, { useState } from 'react';
import { Link, useLocation } from 'wouter';
import { useRegister } from '@workspace/api-client-react';
import { useAuthStore } from '@/lib/store';
import { PremiumButton, PremiumInput, GlassCard } from '@/components/custom-ui';
import { Mail, Lock, User, ShieldCheck } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { motion } from 'framer-motion';

export default function Register() {
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  
  const registerMutation = useRegister();
  const { setAuth } = useAuthStore();
  const [, setLocation] = useLocation();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!username || !fullName || !email || !password) {
      toast({ title: "Error", description: "All fields are required", variant: "destructive" });
      return;
    }

    try {
      const data = await registerMutation.mutateAsync({
        data: { username, fullName, email, password }
      });
      setAuth(data.token, data.user);
      setLocation('/dashboard');
      toast({ title: "Welcome!", description: "Account created successfully." });
    } catch (err: any) {
      toast({
        title: "Registration Failed",
        description: err.message || "Could not create account",
        variant: "destructive"
      });
    }
  };

  return (
    <div className="min-h-screen relative flex items-center justify-center p-4 overflow-hidden bg-background">
      {/* Background Image */}
      <div className="absolute inset-0 z-0">
        <img 
          src={`${import.meta.env.BASE_URL}images/login-bg.png`} 
          alt="Abstract Medical Tech" 
          className="w-full h-full object-cover opacity-30 mix-blend-screen scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-background via-background/80 to-background/95" />
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="w-full max-w-md z-10 py-8"
      >
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 mb-4 text-primary">
            <ShieldCheck size={24} />
          </div>
          <h1 className="text-3xl font-display font-bold text-foreground tracking-tight mb-2">Create Account</h1>
          <p className="text-muted-foreground text-sm">Join Aegis AI for intelligent health monitoring.</p>
        </div>

        <GlassCard className="!bg-black/40 !backdrop-blur-2xl border-white/10 p-8 shadow-2xl">
          <form onSubmit={handleSubmit} className="space-y-4">
            <PremiumInput
              type="text"
              placeholder="Full Name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              icon={<User className="w-5 h-5" />}
              required
            />
            <PremiumInput
              type="text"
              placeholder="Username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              icon={<User className="w-5 h-5" />}
              required
            />
            <PremiumInput
              type="email"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              icon={<Mail className="w-5 h-5" />}
              required
            />
            <PremiumInput
              type="password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              icon={<Lock className="w-5 h-5" />}
              required
            />

            <PremiumButton 
              type="submit" 
              className="w-full mt-6" 
              isLoading={registerMutation.isPending}
            >
              Complete Registration
            </PremiumButton>
          </form>

          <div className="mt-6 text-center text-sm text-muted-foreground">
            Already have an account?{' '}
            <Link href="/login" className="text-primary hover:text-primary/80 font-medium transition-colors hover:underline">
              Sign in instead
            </Link>
          </div>
        </GlassCard>
      </motion.div>
    </div>
  );
}
