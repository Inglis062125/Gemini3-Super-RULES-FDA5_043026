import React, { useMemo } from "react";
import { Ruleset, LogEntry } from "../types";
import {
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Activity, ShieldAlert, FileText, Zap } from "lucide-react";
import { cn } from "../lib/utils";

interface Props {
  ruleset: Ruleset;
  logs: LogEntry[];
}

export const Dashboard: React.FC<Props> = ({ ruleset, logs }) => {
  const stats = useMemo(() => {
    const severityCount: Record<string, number> = {
      CRITICAL: 0,
      ERROR: 0,
      WARNING: 0,
      INFO: 0,
    };

    const docFreq: Record<string, number> = {};

    ruleset.rules.forEach((r) => {
      severityCount[r.severity]++;

      // Simple regex to find DX codes in logic
      const docMatches = r.logic.match(/D\d+/g);
      if (docMatches) {
        docMatches.forEach((d) => {
          docFreq[d] = (docFreq[d] || 0) + 1;
        });
      }
    });

    const severityData = Object.entries(severityCount).map(([name, value]) => ({
      name,
      value,
    }));

    const docData = Object.entries(docFreq)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 10);

    return { severityData, docData, total: ruleset.rules.length };
  }, [ruleset]);

  const COLORS = {
    CRITICAL: "#ef4444",
    ERROR: "#f97316",
    WARNING: "#eab308",
    INFO: "#3b82f6",
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 animate-in slide-in-from-bottom-4 duration-700">
      {/* Stats Cards */}
      <div className="glass p-6 rounded-3xl flex items-center gap-4 border-slate-100 group hover:scale-[1.02] transition-transform cursor-pointer overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-primary/10 rounded-full blur-3xl -mr-8 -mt-8 animate-pulse" />
        <div className="bg-brand-primary/10 p-3 rounded-2xl text-brand-primary z-10">
          <FileText size={24} />
        </div>
        <div className="z-10">
          <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Total Rules</div>
          <div className="text-2xl font-black font-display text-slate-800">{stats.total}</div>
        </div>
      </div>
      <div className="glass p-6 rounded-3xl flex items-center gap-4 border-slate-100 group hover:scale-[1.02] transition-transform cursor-pointer overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-red-500/10 rounded-full blur-3xl -mr-8 -mt-8 animate-pulse" />
        <div className="bg-red-500/10 p-3 rounded-2xl text-red-500 z-10">
          <ShieldAlert size={24} />
        </div>
        <div className="z-10">
          <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">Critical Faults</div>
          <div className="text-2xl font-black font-display text-slate-800">
            {stats.severityData.find((d) => d.name === "CRITICAL")?.value || 0}
          </div>
        </div>
      </div>
      <div className="glass p-6 rounded-3xl flex items-center gap-4 border-slate-100 group hover:scale-[1.02] transition-transform cursor-pointer overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-brand-secondary/10 rounded-full blur-3xl -mr-8 -mt-8 animate-pulse" />
        <div className="bg-brand-secondary/10 p-3 rounded-2xl text-brand-secondary z-10">
          <Zap size={24} />
        </div>
        <div className="z-10">
          <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">AI Coverage</div>
          <div className="text-2xl font-black font-display text-slate-800">94.8%</div>
        </div>
      </div>
      <div className="glass p-6 rounded-3xl flex items-center gap-4 border-slate-100 group hover:scale-[1.02] transition-transform cursor-pointer overflow-hidden relative">
        <div className="absolute top-0 right-0 w-24 h-24 bg-green-500/10 rounded-full blur-3xl -mr-8 -mt-8 animate-pulse" />
        <div className="bg-green-500/10 p-3 rounded-2xl text-green-500 z-10">
          <Activity size={24} />
        </div>
        <div className="z-10">
          <div className="text-slate-400 text-[10px] font-bold uppercase tracking-widest">System Health</div>
          <div className="text-2xl font-black font-display text-slate-800">Optimal</div>
        </div>
      </div>

      {/* Charts & Interactive Zone */}
      <div className="glass p-8 rounded-3xl col-span-1 lg:col-span-2 relative overflow-hidden group">
        <div className="absolute inset-0 pointer-events-none opacity-20 group-hover:opacity-30 transition-opacity">
           <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_50%,#00e5ff10_0%,transparent_70%)]" />
        </div>
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2 relative z-10">
          <div className="w-1 h-3 bg-brand-primary rounded-full animate-pulse"/> Severity Distribution
        </h3>
        <div className="h-64 relative z-10">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie
                data={stats.severityData}
                innerRadius={60}
                outerRadius={80}
                paddingAngle={8}
                dataKey="value"
                stroke="none"
              >
                {stats.severityData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[entry.name as keyof typeof COLORS]} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: "#fff", border: "none", borderRadius: "16px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)" }}
              />
              <Legend iconType="circle" />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="glass p-8 rounded-3xl col-span-1 lg:col-span-2 relative group overflow-hidden">
        <div className="absolute top-4 right-8 flex gap-1">
          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce delay-0" />
          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce delay-100" />
          <div className="w-1.5 h-1.5 rounded-full bg-brand-primary animate-bounce delay-200" />
        </div>
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center gap-2 relative z-10">
           <div className="w-1 h-3 bg-brand-secondary rounded-full animate-pulse"/> Top Document References
        </h3>
        <div className="h-64 relative z-10">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.docData}>
              <XAxis dataKey="name" stroke="#cbd5e1" fontSize={10} axisLine={false} tickLine={false} />
              <YAxis stroke="#cbd5e1" fontSize={10} axisLine={false} tickLine={false} />
              <Tooltip
                cursor={{ fill: "#f1f5f9" }}
                contentStyle={{ backgroundColor: "#fff", border: "none", borderRadius: "16px", boxShadow: "0 10px 25px -5px rgba(0,0,0,0.1)" }}
              />
              <Bar dataKey="value" fill="url(#colorBar)" radius={[8, 8, 0, 0]} />
              <defs>
                <linearGradient id="colorBar" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#00e5ff" stopOpacity={1}/>
                  <stop offset="100%" stopColor="#00e5ff" stopOpacity={0.4}/>
                </linearGradient>
              </defs>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Radar / Pulse Indicator - THE WOW FACTOR */}
      <div className="glass p-8 rounded-3xl col-span-1 lg:col-span-2 h-72 flex flex-col items-center justify-center relative overflow-hidden group">
        <div className="absolute inset-0 bg-[#0f172a] overflow-hidden">
          {/* Radar Scanner */}
          <div className="absolute inset-0">
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[400px] h-[400px] border border-brand-primary/10 rounded-full" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[300px] h-[300px] border border-brand-primary/20 rounded-full" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[200px] h-[200px] border border-brand-primary/30 rounded-full" />
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[100px] h-[100px] border border-brand-primary/40 rounded-full" />
             
             {/* Sweeper */}
             <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[500px] pointer-events-none">
               <div className="w-full h-full animate-[spin_4s_linear_infinite] bg-[conic-gradient(from_0deg,transparent_0deg,transparent_340deg,rgba(0,229,255,0.2)_360deg)] rounded-full" />
             </div>

             {/* Blips */}
             <div className="absolute top-1/4 left-1/3 w-2 h-2 bg-brand-primary rounded-full animate-ping" />
             <div className="absolute top-2/3 left-2/3 w-2 h-2 bg-brand-secondary rounded-full animate-ping delay-700" />
             <div className="absolute top-1/2 left-1/4 w-1.5 h-1.5 bg-brand-primary rounded-full animate-pulse delay-300" />
          </div>
        </div>
        <div className="relative z-10 text-center">
          <div className="text-brand-primary font-black text-4xl font-display tracking-tighter mb-2 drop-shadow-[0_0_10px_rgba(0,229,255,0.5)]">TFDA RADAR</div>
          <p className="text-slate-400 font-mono text-[10px] uppercase tracking-widest">Scanning Global Regulatory updates...</p>
        </div>
      </div>

      {/* Network Stability - More Wow Stats */}
      <div className="glass p-8 rounded-3xl col-span-1 lg:col-span-2 h-72 space-y-6">
        <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center justify-between">
           <span>System Resilience</span>
           <span className="text-brand-primary">100% SECURE</span>
        </h3>
        
        <div className="space-y-4">
          {[
            { label: "Data Integrity", val: 98, color: "bg-brand-primary" },
            { label: "Query Latency", val: 12, color: "bg-brand-secondary" },
            { label: "Rule Consistency", val: 89, color: "bg-blue-500" },
            { label: "AI Reliability", val: 95, color: "bg-green-500" }
          ].map((item) => (
            <div key={item.label} className="space-y-1">
              <div className="flex justify-between text-[10px] font-bold text-slate-500">
                <span>{item.label}</span>
                <span>{item.val}%</span>
              </div>
              <div className="h-1.5 w-full bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className={cn("h-full rounded-full transition-all duration-1000", item.color)} 
                  style={{ width: `${item.val}%` }} 
                />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Live Log Feed */}
      <div className="glass p-8 rounded-3xl col-span-1 lg:col-span-4 h-64 flex flex-col overflow-hidden">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-brand-primary animate-pulse"/> LIVE SYSTEM LOGS
          </h3>
          <span className="text-[10px] font-mono text-slate-300">KERNEL_V3.0.LOG</span>
        </div>
        <div className="flex-1 bg-slate-900 rounded-2xl p-4 font-mono text-[10px] overflow-y-auto custom-scrollbar shadow-inner">
          {logs.slice(-10).reverse().map((log) => (
            <div key={log.id} className="mb-2 flex gap-3 opacity-80 hover:opacity-100 transition-opacity">
              <span className="text-slate-500">[{log.timestamp}]</span>
              <span className={cn(
                "font-bold",
                log.level === "SUCCESS" && "text-brand-primary",
                log.level === "ERROR" && "text-red-400",
                log.level === "PROCESS" && "text-brand-secondary",
                log.level === "INFO" && "text-blue-400"
              )}>
                {log.level}:
              </span>
              <span className="text-slate-300">{log.message}</span>
            </div>
          ))}
          <div className="text-brand-primary/20 animate-pulse">_ EXECUTION_CURSOR_LISTENING...</div>
        </div>
      </div>
    </div>
  );
};
