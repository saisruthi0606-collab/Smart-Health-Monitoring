import React from 'react';
import { cn } from '@/lib/utils';
import { motion, HTMLMotionProps } from 'framer-motion';

// Premium Glass Card
export const GlassCard = React.forwardRef<HTMLDivElement, React.HTMLAttributes<HTMLDivElement> & { hover?: boolean }>(
  ({ className, hover = false, ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "glass-panel rounded-2xl p-6 transition-all duration-300",
          hover && "glass-panel-hover cursor-pointer",
          className
        )}
        {...props}
      />
    );
  }
);
GlassCard.displayName = "GlassCard";

// Premium Animated Card using Framer Motion
export const MotionCard = React.forwardRef<HTMLDivElement, HTMLMotionProps<"div">>(
  ({ className, ...props }, ref) => {
    return (
      <motion.div
        ref={ref}
        className={cn("glass-panel rounded-2xl p-6", className)}
        {...props}
      />
    );
  }
);
MotionCard.displayName = "MotionCard";

// Premium Button
interface PremiumButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'destructive' | 'outline' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
}

export const PremiumButton = React.forwardRef<HTMLButtonElement, PremiumButtonProps>(
  ({ className, variant = 'primary', size = 'md', isLoading, children, disabled, ...props }, ref) => {
    
    const variants = {
      primary: "bg-gradient-to-r from-primary/90 to-primary text-primary-foreground hover:shadow-[0_0_20px_-5px_hsl(var(--primary)/0.5)] border-transparent",
      secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80 border-transparent",
      destructive: "bg-gradient-to-r from-destructive/90 to-destructive text-destructive-foreground hover:shadow-[0_0_20px_-5px_hsl(var(--destructive)/0.5)] border-transparent",
      outline: "bg-transparent border-border text-foreground hover:bg-white/5",
      ghost: "bg-transparent border-transparent text-muted-foreground hover:text-foreground hover:bg-white/5",
    };

    const sizes = {
      sm: "h-9 px-4 text-sm",
      md: "h-11 px-6 text-base",
      lg: "h-14 px-8 text-lg font-semibold",
    };

    return (
      <button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(
          "relative inline-flex items-center justify-center rounded-xl border transition-all duration-300 font-medium overflow-hidden group focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary",
          variants[variant],
          sizes[size],
          (disabled || isLoading) && "opacity-50 cursor-not-allowed transform-none hover:shadow-none",
          className
        )}
        {...props}
      >
        {variant === 'primary' && !disabled && (
          <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300 ease-out" />
        )}
        <span className={cn("flex items-center gap-2 relative z-10", isLoading && "opacity-0")}>
          {children}
        </span>
        {isLoading && (
          <div className="absolute inset-0 flex items-center justify-center z-20">
            <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
            </svg>
          </div>
        )}
      </button>
    );
  }
);
PremiumButton.displayName = "PremiumButton";

// Premium Input
export const PremiumInput = React.forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { icon?: React.ReactNode }>(
  ({ className, icon, ...props }, ref) => {
    return (
      <div className="relative">
        {icon && (
          <div className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground">
            {icon}
          </div>
        )}
        <input
          ref={ref}
          className={cn(
            "flex w-full rounded-xl border border-white/10 bg-black/20 px-4 py-3 text-sm text-foreground shadow-sm transition-all duration-200",
            "file:border-0 file:bg-transparent file:text-sm file:font-medium",
            "placeholder:text-muted-foreground",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:border-primary focus-visible:bg-black/40",
            "disabled:cursor-not-allowed disabled:opacity-50",
            icon && "pl-11",
            className
          )}
          {...props}
        />
      </div>
    );
  }
);
PremiumInput.displayName = "PremiumInput";
