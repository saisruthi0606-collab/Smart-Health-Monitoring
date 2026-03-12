import React, { useEffect, useState } from 'react';
import { ProtectedLayout } from '@/components/layout';
import { useSensorWebSocket } from '@/hooks/use-websocket';
import { useGetHealthHistory, type HealthMetrics } from '@workspace/api-client-react';
import { useAuthHeaders } from '@/hooks/use-auth-api';
import { MotionCard } from '@/components/custom-ui';
import { Heart, Activity, Target, Footprints, Moon, AlertTriangle } from 'lucide-react';
import { format } from 'date-fns';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell
} from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
};

export default function Dashboard() {
  const headers = useAuthHeaders();
  const { data: historyData, isLoading: historyLoading } = useGetHealthHistory({ limit: 50 }, { request: { headers } });
  const { data: realTimeData, status } = useSensorWebSocket();
  
  const [chartData, setChartData] = useState<HealthMetrics[]>([]);

  // Initialize and update chart data
  useEffect(() => {
    if (historyData && chartData.length === 0) {
      setChartData(historyData.reverse());
    }
  }, [historyData]);

  useEffect(() => {
    if (realTimeData) {
      setChartData(prev => {
        const next = [...prev, realTimeData];
        if (next.length > 50) return next.slice(next.length - 50);
        return next;
      });
    }
  }, [realTimeData]);

  const currentMetrics = realTimeData || (chartData.length > 0 ? chartData[chartData.length - 1] : null);

  const getHealthScoreColor = (score: number) => {
    if (score >= 80) return 'text-success drop-shadow-[0_0_8px_rgba(16,185,129,0.5)]';
    if (score >= 60) return 'text-warning drop-shadow-[0_0_8px_rgba(245,158,11,0.5)]';
    return 'text-destructive drop-shadow-[0_0_8px_rgba(239,68,68,0.5)]';
  };

  const isAbnormal = currentMetrics && (
    currentMetrics.heartRate > 120 || 
    currentMetrics.heartRate < 50 || 
    currentMetrics.bodyTemperature > 38 ||
    currentMetrics.activity === 'falling'
  );

  // Formatting for charts
  const formattedChartData = chartData.map(d => ({
    ...d,
    timeLabel: format(new Date(d.timestamp), 'HH:mm:ss'),
    movementMag: Math.sqrt(d.accelerometerX**2 + d.accelerometerY**2 + d.accelerometerZ**2).toFixed(2)
  }));

  const activityCounts = chartData.reduce((acc, curr) => {
    acc[curr.activity] = (acc[curr.activity] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const activityBarData = Object.keys(activityCounts).map(key => ({
    name: key.charAt(0).toUpperCase() + key.slice(1),
    count: activityCounts[key]
  }));

  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="glass-panel !bg-card/90 p-3 rounded-lg border border-white/10 shadow-xl">
          <p className="text-sm text-muted-foreground mb-1">{label}</p>
          {payload.map((entry: any, index: number) => (
            <p key={index} className="text-sm font-bold flex items-center gap-2" style={{ color: entry.color }}>
              {entry.name}: {entry.value}
            </p>
          ))}
        </div>
      );
    }
    return null;
  };

  return (
    <ProtectedLayout>
      <div className="flex flex-col gap-6 pb-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-display font-bold text-foreground">Live Telemetry</h1>
            <p className="text-muted-foreground mt-1">Real-time AI analysis of wearable sensor data</p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm font-medium text-muted-foreground">Status:</span>
            <div className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider flex items-center gap-2 border
              ${status === 'connected' ? 'bg-success/10 text-success border-success/20 shadow-[0_0_10px_rgba(16,185,129,0.2)]' : 
                status === 'connecting' ? 'bg-warning/10 text-warning border-warning/20' : 
                'bg-muted text-muted-foreground border-white/5'}
            `}>
              {status === 'connected' && <span className="w-1.5 h-1.5 rounded-full bg-success animate-pulse" />}
              {status}
            </div>
          </div>
        </div>

        {/* Metrics Grid */}
        <motion.div 
          variants={containerVariants}
          initial="hidden"
          animate="show"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4"
        >
          {/* Heart Rate */}
          <MotionCard variants={itemVariants} className="relative overflow-hidden group">
            <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-20 transition-opacity">
              <Heart size={80} className={currentMetrics && currentMetrics.heartRate > 100 ? "text-destructive" : "text-primary"} />
            </div>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Heart size={20} className={status === 'connected' ? "animate-pulse" : ""} />
              </div>
              <h3 className="font-medium text-muted-foreground">Heart Rate</h3>
            </div>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-4xl font-display font-bold text-foreground">
                {currentMetrics?.heartRate || '--'}
              </span>
              <span className="text-muted-foreground font-medium">BPM</span>
            </div>
          </MotionCard>

          {/* Health Score */}
          <MotionCard variants={itemVariants}>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-accent/10 text-accent">
                <Target size={20} />
              </div>
              <h3 className="font-medium text-muted-foreground">AI Health Score</h3>
            </div>
            <div className="flex items-baseline gap-2 mt-4">
              <span className={`text-4xl font-display font-bold ${currentMetrics ? getHealthScoreColor(currentMetrics.healthScore) : 'text-foreground'}`}>
                {currentMetrics?.healthScore || '--'}
              </span>
              <span className="text-muted-foreground font-medium">/ 100</span>
            </div>
          </MotionCard>

          {/* Activity Status */}
          <MotionCard variants={itemVariants}>
             <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-blue-500/10 text-blue-500">
                <Activity size={20} />
              </div>
              <h3 className="font-medium text-muted-foreground">Current Activity</h3>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-display font-bold text-foreground capitalize text-glow">
                {currentMetrics?.activity || 'Unknown'}
              </span>
            </div>
          </MotionCard>

          {/* Movement */}
          <MotionCard variants={itemVariants}>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-purple-500/10 text-purple-500">
                <Footprints size={20} />
              </div>
              <h3 className="font-medium text-muted-foreground">Steps Today</h3>
            </div>
            <div className="flex items-baseline gap-2 mt-4">
              <span className="text-4xl font-display font-bold text-foreground">
                {currentMetrics?.stepCount.toLocaleString() || '--'}
              </span>
              <span className="text-muted-foreground font-medium">steps</span>
            </div>
          </MotionCard>

          {/* Sleep */}
          <MotionCard variants={itemVariants}>
            <div className="flex items-center gap-3 mb-2">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-500">
                <Moon size={20} />
              </div>
              <h3 className="font-medium text-muted-foreground">Sleep Status</h3>
            </div>
            <div className="mt-4">
              <span className="text-3xl font-display font-bold text-foreground capitalize">
                {currentMetrics?.sleepStatus || 'Awake'}
              </span>
            </div>
          </MotionCard>

          {/* Abnormalities */}
          <MotionCard variants={itemVariants} className={isAbnormal ? "box-glow-destructive border-destructive/50" : ""}>
            <div className="flex items-center gap-3 mb-2">
              <div className={`p-2 rounded-lg ${isAbnormal ? 'bg-destructive/20 text-destructive animate-bounce' : 'bg-success/10 text-success'}`}>
                <AlertTriangle size={20} />
              </div>
              <h3 className="font-medium text-muted-foreground">Condition</h3>
            </div>
            <div className="mt-4">
              <span className={`text-3xl font-display font-bold ${isAbnormal ? 'text-destructive text-glow' : 'text-success'}`}>
                {isAbnormal ? 'Anomaly Detected' : 'Normal'}
              </span>
            </div>
          </MotionCard>
        </motion.div>

        {/* Charts Section */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mt-4">
          
          {/* Heart Rate Chart */}
          <MotionCard className="lg:col-span-2 p-0 overflow-hidden flex flex-col min-h-[350px]">
            <div className="p-6 pb-2">
              <h3 className="text-lg font-display font-semibold text-foreground">Heart Rate History</h3>
              <p className="text-sm text-muted-foreground">Live BPM tracking over time</p>
            </div>
            <div className="flex-1 px-4 pb-4">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={formattedChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorHr" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="hsl(var(--primary))" stopOpacity={0.3}/>
                      <stop offset="95%" stopColor="hsl(var(--primary))" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" vertical={false} />
                  <XAxis dataKey="timeLabel" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} minTickGap={30} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} domain={['dataMin - 10', 'dataMax + 10']} />
                  <Tooltip content={<CustomTooltip />} />
                  <Area 
                    type="monotone" 
                    dataKey="heartRate" 
                    name="BPM"
                    stroke="hsl(var(--primary))" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorHr)" 
                    isAnimationActive={false} // Disable for smooth live updates
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </MotionCard>

          {/* Activity Distribution */}
          <MotionCard className="flex flex-col min-h-[350px]">
            <div className="mb-4">
              <h3 className="text-lg font-display font-semibold text-foreground">Activity Summary</h3>
              <p className="text-sm text-muted-foreground">Distribution in recent history</p>
            </div>
            <div className="flex-1 -ml-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={activityBarData} layout="vertical" margin={{ top: 0, right: 10, left: 40, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" horizontal={false} />
                  <XAxis type="number" hide />
                  <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip content={<CustomTooltip />} cursor={{fill: 'hsl(var(--muted)/0.5)'}} />
                  <Bar dataKey="count" name="Records" radius={[0, 4, 4, 0]}>
                    {activityBarData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={`hsl(${(index * 50 + 180) % 360} 80% 60%)`} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </MotionCard>

        </div>
      </div>
    </ProtectedLayout>
  );
}
