import React, { useState } from "react";
import { Brain, Cpu, Wand2, Send, Download, Upload, Copy, Save, FileText, Zap } from "lucide-react";
import { askGemini } from "../lib/gemini";
import { cn } from "../lib/utils";

interface Props {
  apiKey: string;
  model: string;
  selectedEffect: string;
  onEffectSelect: (v: any) => void;
  systemPrompt: string;
  onSystemPromptUpdate: (v: string) => void;
  onRulesUpdate: (rules: any[]) => void;
  onEffect: (type: string) => void;
  onLog: (msg: string, level: any) => void;
  agentsYaml: string;
  setAgentsYaml: (v: string) => void;
  skillMd: string;
  setSkillMd: (v: string) => void;
  notes: string;
  setNotes: (v: string) => void;
}

export const AIAgentLab: React.FC<Props> = ({
  apiKey,
  model,
  selectedEffect,
  onEffectSelect,
  systemPrompt,
  onSystemPromptUpdate,
  onRulesUpdate,
  onEffect,
  onLog,
  agentsYaml,
  setAgentsYaml,
  skillMd,
  setSkillMd,
  notes,
  setNotes
}) => {
  const [prompt, setPrompt] = useState("");
  const [loading, setLoading] = useState(false);

  const handleAIGeneration = async () => {
    if (!prompt) return;
    setLoading(true);
    onLog(`Initializing ${model}...`, "LLM");
    onEffect("scanner");

    try {
      const fullSystemPrompt = `${systemPrompt}\n\nExisting Agents Configuration:\n${agentsYaml}\n\nExisting Skill MD:\n${skillMd}\n\nAI Notes:\n${notes}`;
      const result = await askGemini(apiKey, model, fullSystemPrompt, prompt);
      
      onLog("Analysis complete. Processing response...", "PROCESS");
      
      // Try to parse JSON from result if it looks like rules
      if (result.includes("[") && result.includes("{")) {
        try {
          const jsonMatch = result.match(/\[[\s\S]*\]/);
          if (jsonMatch) {
            const newRules = JSON.parse(jsonMatch[0]);
            onRulesUpdate(newRules);
            onLog(`Successfully synthesized ${newRules.length} new rules.`, "SUCCESS");
            onEffect(selectedEffect);
          }
        } catch (e) {
          onLog("LLM output is not valid JSON. Rule generation failed, check notes or logs.", "ERROR");
        }
      } else {
        onLog("LLM execution finished with message.", "SUCCESS");
        onEffect(selectedEffect);
      }
      
      setPrompt("");
    } catch (err: any) {
      onLog(err.message || "AI execution failed", "ERROR");
      onEffect("glitch");
    } finally {
      setLoading(false);
    }
  };

  const handleMagic = async (magicType: string) => {
    setLoading(true);
    onLog(`Activating Magic: ${magicType}...`, "PROCESS");
    onEffect("pulse");
    
    try {
      const magicPrompt = `Perform magic operation: ${magicType}. Use the provided context to optimize the regulatory database.`;
      const result = await askGemini(apiKey, model, systemPrompt, magicPrompt);
      onLog(`${magicType} completed successfully.`, "SUCCESS");
      onEffect(selectedEffect);
    } catch (err: any) {
      onLog(`Magic failed: ${err.message}`, "ERROR");
    } finally {
      setLoading(false);
    }
  };

  const magics = [
    "AI Magic Reorganization",
    "AI Keywords Extraction",
    "Dependency Mapping",
    "Risk Level Calibration",
    "Audit Simulation",
    "Consistency Check",
    "Rule Consolidation",
    "Cross-Reference Audit",
    "Predictive Compliance"
  ];

  const handleStandardizeYaml = async () => {
    if (!agentsYaml || !apiKey) return;
    setLoading(true);
    onLog("Standardizing Agents YAML...", "PROCESS");
    onEffect("scanner");
    try {
      const system = "You are a YAML architect. Transform the following text into a valid, standardized agents.yaml list format. Ensure keys are 'id', 'name', 'role', 'instructions'. Output ONLY YAML.";
      const result = await askGemini(apiKey, model, system, agentsYaml);
      setAgentsYaml(result.replace(/```yaml|```/g, "").trim());
      onLog("Agents YAML standardized.", "SUCCESS");
      onEffect("explosion");
    } catch (err: any) {
      onLog(`Standardization failed: ${err.message}`, "ERROR");
    } finally {
      setLoading(false);
    }
  };

  const handleTransformSkill = async () => {
    if (!skillMd || !apiKey) return;
    setLoading(true);
    onLog("Transforming Skill.md with WOW features...", "PROCESS");
    onEffect("aura");
    try {
      const system = "You are a Skill Developer. Add 3 additional 'Wow AI' capabilities to the following skill.md document. Enhance the descriptions to sound futuristic and high-tech.";
      const result = await askGemini(apiKey, model, system, skillMd);
      setSkillMd(result.replace(/```markdown|```/g, "").trim());
      onLog("Skill.md transformed with advanced capabilities.", "SUCCESS");
      onEffect("explosion");
    } catch (err: any) {
      onLog(`Skill transformation failed: ${err.message}`, "ERROR");
    } finally {
      setLoading(false);
    }
  };

  const downloadAsset = (content: string, filename: string) => {
    const blob = new Blob([content], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    a.click();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      {/* Left: Input & Interaction */}
      <div className="lg:col-span-2 space-y-6">
        <div className="glass p-6 rounded-3xl space-y-4 border-brand-primary/20">
          <div className="flex items-center gap-3 text-brand-primary font-bold">
            <div className="p-2 bg-brand-primary/10 rounded-xl">
              <Brain size={24} />
            </div>
            <div>
              <h2 className="text-slate-900 font-display">AI AGENT INTERFACE</h2>
              <p className="text-[10px] text-slate-400 font-normal">EXECUTE LOGIC KERNEL ON CONTEXT</p>
            </div>
          </div>
          
          <div className="flex flex-wrap gap-2 mb-4">
            {["pulse", "glitch", "scanner", "explosion", "matrix", "aura"].map((ef) => (
              <button
                key={ef}
                onClick={() => onEffectSelect(ef)}
                className={cn(
                  "px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest transition-all",
                  selectedEffect === ef 
                    ? "bg-brand-primary text-white shadow-lg shadow-brand-primary/20" 
                    : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                )}
              >
                {ef}
              </button>
            ))}
          </div>

          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Instruct the agent... e.g., Analyze notes and map documents to C-rules."
            className="w-full h-32 bg-slate-50 border border-slate-200 rounded-2xl p-4 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 transition-all font-sans text-sm resize-none"
          />
          <button
            onClick={handleAIGeneration}
            disabled={loading || !prompt || !apiKey}
            className="w-full bg-brand-primary text-white font-bold py-4 rounded-2xl flex items-center justify-center gap-2 hover:opacity-90 disabled:opacity-50 transition-all shadow-xl shadow-brand-primary/30"
          >
            {loading ? <Cpu className="animate-spin" /> : <Send size={20} />}
            INITIALIZE NEURAL EXECUTION
          </button>
        </div>

        {/* AI Magics Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {magics.map((magic) => (
            <button
              key={magic}
              onClick={() => handleMagic(magic)}
              className="glass p-5 rounded-2xl flex flex-col items-center justify-center gap-2 hover:border-brand-primary/50 group transition-all"
            >
              <div className="p-3 bg-brand-secondary/10 rounded-xl group-hover:bg-brand-secondary/20 transition-colors">
                <Wand2 size={24} className="text-brand-secondary" />
              </div>
              <span className="text-[10px] text-center font-bold uppercase tracking-widest text-slate-500 group-hover:text-brand-primary">
                {magic}
              </span>
            </button>
          ))}
        </div>

        <div className="glass p-6 rounded-3xl space-y-4">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Save size={16} className="text-brand-secondary" />
              <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900">AI Note Keeper</h3>
            </div>
            <span className="text-[10px] font-mono text-brand-secondary bg-brand-secondary/10 px-2 py-1 rounded-full">CONTEXT STORAGE</span>
          </div>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full h-40 bg-slate-50 border border-slate-200 rounded-2xl p-4 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-brand-secondary/20"
            placeholder="Agent summary output or manual regulatory findings..."
          />
        </div>
      </div>

      {/* Right: Asset Management */}
      <div className="space-y-6">
        <div className="glass p-4 rounded-3xl flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <Upload size={14} className="text-brand-primary" /> AGENTS.YAML
            </span>
            <div className="flex gap-1">
              <button 
                onClick={handleStandardizeYaml} 
                className="p-1.5 hover:bg-brand-primary/10 rounded-lg text-brand-primary" 
                title="Standardize YAML"
              >
                <Save size={14}/>
              </button>
              <button 
                onClick={() => downloadAsset(agentsYaml, "agents.yaml")} 
                className="p-1.5 hover:bg-brand-primary/10 rounded-lg text-slate-400"
              >
                <Download size={14}/>
              </button>
            </div>
          </div>
          <textarea 
            value={agentsYaml}
            onChange={(e) => setAgentsYaml(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono text-[10px] leading-relaxed outline-none focus:ring-1 focus:ring-brand-primary/20"
          />
        </div>

        <div className="glass p-4 rounded-3xl flex flex-col h-[400px]">
          <div className="flex justify-between items-center mb-3">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-2">
              <Upload size={14} className="text-brand-secondary" /> SKILL.MD
            </span>
            <div className="flex gap-1">
              <button 
                onClick={handleTransformSkill} 
                className="p-1.5 hover:bg-brand-secondary/10 rounded-lg text-brand-secondary"
                title="Add WOW Skills"
              >
                <Zap size={14}/>
              </button>
              <button 
                onClick={() => downloadAsset(skillMd, "skill.md")} 
                className="p-1.5 hover:bg-brand-secondary/10 rounded-lg text-slate-400"
              >
                <Download size={14}/>
              </button>
            </div>
          </div>
          <textarea 
            value={skillMd}
            onChange={(e) => setSkillMd(e.target.value)}
            className="flex-1 bg-slate-50 border border-slate-200 rounded-xl p-3 font-mono text-[10px] leading-relaxed outline-none focus:ring-1 focus:ring-brand-secondary/20"
          />
        </div>
      </div>
    </div>
  );
};
