import { useState, useEffect } from "react";
import { 
  LayoutDashboard, 
  Library, 
  Binary, 
  FileSearch, 
  Cpu, 
  ShieldCheck, 
  Settings,
  Zap,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Dashboard } from "./components/Dashboard";
import { RuleManager } from "./components/RuleManager";
import { AIAgentLab } from "./components/AIAgentLab";
import { PDFTool } from "./components/PDFTool";
import { LiveLog } from "./components/LiveLog";
import { VisualEffects } from "./components/VisualEffects";
import { 
  DEFAULT_RULESET, 
  DEFAULT_AGENTS_YAML, 
  DEFAULT_SKILL_MD 
} from "./constants";
import { Ruleset, LogEntry, VisualEffectType } from "./types";
import { generateId, formatDate, cn } from "./lib/utils";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "library" | "agent" | "pdf">("dashboard");
  const [ruleset, setRuleset] = useState<Ruleset>(DEFAULT_RULESET);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [apiKey, setApiKey] = useState(process.env.GEMINI_API_KEY || "");
  const [model, setModel] = useState("gemini-3-flash-preview");
  const [effect, setEffect] = useState<VisualEffectType>("pulse");
  const [selectedEffect, setSelectedEffect] = useState<VisualEffectType>("pulse");
  const [effectActive, setEffectActive] = useState(false);
  const [notes, setNotes] = useState("");
  const [agentsYaml, setAgentsYaml] = useState(DEFAULT_AGENTS_YAML);
  const [skillMd, setSkillMd] = useState(DEFAULT_SKILL_MD);
  const [systemPrompt, setSystemPrompt] = useState(
    "You are ReguSmart TFDA Agent. Expert in medical device regulations. Output rule changes in valid JSON array format CXXX."
  );

  const addLog = (message: string, level: LogEntry["level"]) => {
    const newLog: LogEntry = {
      id: generateId(),
      timestamp: formatDate(new Date()),
      level,
      message,
    };
    setLogs((prev) => [...prev, newLog]);
  };

  const triggerEffect = (type: string) => {
    setEffect(type as VisualEffectType);
    setEffectActive(true);
    setTimeout(() => setEffectActive(false), 3000);
  };

  useEffect(() => {
    addLog("ReguSmart Kernel initialized. All systems nominal.", "SUCCESS");
  }, []);

  const tabs = [
    { id: "dashboard", label: "Command Center", icon: LayoutDashboard },
    { id: "library", label: "Rule Library", icon: Library },
    { id: "agent", label: "AI Agent Lab", icon: Binary },
    { id: "pdf", label: "PDF Processor", icon: FileSearch },
  ];

  const handleRulesUpdate = (newRules: any[]) => {
    setRuleset(prev => ({
      ...prev,
      rules: [...newRules, ...prev.rules]
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-brand-bg text-slate-800">
      <VisualEffects effect={effect} active={effectActive} />

      {/* Header */}
      <header className="glass border-b border-slate-200/50 px-6 py-4 flex items-center justify-between sticky top-0 z-40">
        <div className="flex items-center gap-3">
          <div className="bg-brand-primary p-2 rounded-lg text-white shadow-lg shadow-brand-primary/20">
            <ShieldCheck size={24} />
          </div>
          <div>
            <h1 className="font-display font-extrabold text-xl tracking-tighter text-slate-900">
              REGUSMART <span className="text-brand-primary">TFDA AGENT</span>
            </h1>
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest">SYSTEM ONLINE | V3.0 FLASH</span>
            </div>
          </div>
        </div>

        <div className="hidden md:flex items-center gap-4">
          <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 focus-within:border-brand-primary focus-within:ring-2 focus-within:ring-brand-primary/10 transition-all">
            <Cpu size={14} className="text-slate-400" />
            <select 
              value={model} 
              onChange={(e) => setModel(e.target.value)}
              className="bg-transparent text-xs outline-none font-bold text-slate-700"
            >
              <option value="gemini-3-flash-preview">Gemini 3 Flash Preview</option>
              <option value="gemini-1.5-flash">Gemini 1.5 Flash</option>
              <option value="gemini-1.5-pro">Gemini 1.5 Pro</option>
            </select>
          </div>
          <div className="flex items-center gap-2 bg-slate-100 border border-slate-200 rounded-lg px-3 py-1.5 focus-within:border-brand-primary transition-all">
            <Zap size={14} className="text-slate-400" />
            <input 
              type="password" 
              placeholder="GEMINI_API_KEY"
              value={apiKey}
              onChange={(e) => setApiKey(e.target.value)}
              className="bg-transparent text-xs outline-none w-32 placeholder:text-slate-300 text-slate-700" 
            />
          </div>
          <button className="p-2 hover:bg-slate-100 rounded-full text-slate-400 hover:text-brand-primary transition-colors">
            <Settings size={20} />
          </button>
        </div>
      </header>

      <main className="flex-1 flex flex-col md:flex-row h-[calc(100vh-73px)]">
        {/* Navigation Sidebar */}
        <nav className="w-full md:w-64 border-r border-slate-200/50 p-4 space-y-2 glass">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={cn(
                  "w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-300 group relative overflow-hidden",
                  activeTab === tab.id 
                    ? "bg-brand-primary/10 text-brand-primary border border-brand-primary/20 shadow-sm" 
                    : "text-slate-400 hover:text-slate-700 hover:bg-slate-50"
                )}
              >
                {activeTab === tab.id && (
                  <motion.div layoutId="activeTab" className="absolute left-0 w-1 h-1/2 bg-brand-primary rounded-r-full" />
                )}
                <Icon size={20} className={cn("transition-transform group-hover:scale-110", activeTab === tab.id && "text-brand-primary")} />
                <span className="font-bold text-sm tracking-tight">{tab.label}</span>
              </button>
            );
          })}
          
          <div className="pt-8 px-4">
             <div className="bg-brand-secondary/5 border border-brand-secondary/10 rounded-xl p-4 space-y-2">
                <div className="flex items-center gap-2 text-brand-secondary font-bold text-[10px] uppercase tracking-widest">
                  <Info size={12} />
                  Regulatory Tip
                </div>
                <p className="text-[10px] text-slate-500 italic leading-relaxed">
                  "D7 FSC documents must be less than 180 days old from the date of TFDA submission."
                </p>
             </div>
          </div>
        </nav>

        {/* Content Area */}
        <section className="flex-1 overflow-y-auto p-6 space-y-6 custom-scrollbar bg-slate-50/50">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.3 }}
            >
              {activeTab === "dashboard" && <Dashboard ruleset={ruleset} logs={logs} />}
              {activeTab === "library" && (
                <RuleManager 
                  ruleset={ruleset} 
                  onUpdate={setRuleset} 
                  apiKey={apiKey}
                  model={model}
                  onLog={addLog}
                  onEffect={triggerEffect}
                />
              )}
              {activeTab === "agent" && (
                <AIAgentLab 
                  apiKey={apiKey} 
                  model={model} 
                  selectedEffect={selectedEffect}
                  onEffectSelect={setSelectedEffect}
                  systemPrompt={systemPrompt}
                  onSystemPromptUpdate={setSystemPrompt}
                  onRulesUpdate={handleRulesUpdate}
                  onEffect={triggerEffect}
                  onLog={addLog}
                  agentsYaml={agentsYaml}
                  setAgentsYaml={setAgentsYaml}
                  skillMd={skillMd}
                  setSkillMd={setSkillMd}
                  notes={notes}
                  setNotes={setNotes}
                />
              )}
              {activeTab === "pdf" && (
                <PDFTool 
                  apiKey={apiKey} 
                  model={model} 
                  onLog={addLog} 
                  onEffect={triggerEffect} 
                />
              )}
            </motion.div>
          </AnimatePresence>

          {/* Bottom Space for Live Log */}
          <div className="pt-8">
            <LiveLog logs={logs} />
          </div>
        </section>
      </main>

      {/* Mobile Bar View (Hidden on large) */}
      <div className="md:hidden glass border-t border-white/10 p-2 fixed bottom-0 left-0 right-0 z-50 flex items-center justify-around">
          {tabs.map(tab => <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={cn("p-2 rounded-lg", activeTab === tab.id ? "text-brand-primary" : "text-gray-500")}><tab.icon size={20}/></button>)}
      </div>
    </div>
  );
}
