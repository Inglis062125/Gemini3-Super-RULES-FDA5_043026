import React, { useState } from "react";
import { Rule, Ruleset } from "../types";
import { Play, Clipboard, CheckCircle2, XCircle, AlertCircle, Loader2 } from "lucide-react";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { cn } from "../lib/utils";

interface Props {
  ruleset: Ruleset;
  apiKey: string;
  model: string;
  onLog: (msg: string, level: any) => void;
  onEffect: (type: string) => void;
}

export const LibraryTestZone: React.FC<Props> = ({ ruleset, apiKey, model, onLog, onEffect }) => {
  const [docContent, setDocContent] = useState("");
  const [selectedRuleIds, setSelectedRuleIds] = useState<string[]>(ruleset.rules.map(r => r.id));
  const [isTesting, setIsTesting] = useState(false);
  const [results, setResults] = useState<any[]>([]);
  const [customPrompt, setCustomPrompt] = useState("");

  const toggleRule = (id: string) => {
    setSelectedRuleIds(prev => 
      prev.includes(id) ? prev.filter(rid => rid !== id) : [...prev, id]
    );
  };

  const runTest = async () => {
    if (!docContent.trim()) {
      onLog("Empty document content.", "ERROR");
      return;
    }
    if (!apiKey) {
      onLog("Gemini API Key missing.", "ERROR");
      return;
    }

    setIsTesting(true);
    setResults([]);
    onLog(`Initiating Rule Audit on ${selectedRuleIds.length} rules...`, "PROCESS");
    onEffect("scanner");

    try {
      const genAI = new GoogleGenerativeAI(apiKey);
      const aiModel = genAI.getGenerativeModel({ model });

      const selectedRules = ruleset.rules.filter(r => selectedRuleIds.includes(r.id));
      
      const prompt = `
        You are a TFDA Regulatory Audit Expert. 
        Analyze the following document content against the provided rules.
        
        RULES:
        ${selectedRules.map(r => `[${r.id}] ${r.name}: ${r.logic}`).join("\n")}
        
        ADDITIONAL INSTRUCTIONS:
        ${customPrompt || "Provide a detailed audit for each rule."}

        DOCUMENT CONTENT:
        ${docContent}

        OUTPUT FORMAT (JSON ARRAY ONLY):
        [
          {
            "ruleId": "CXXX",
            "passed": boolean,
            "findings": "detailed explanation of compliance or violation",
            "severity": "CRITICAL|ERROR|WARNING|INFO"
          }
        ]
      `;

      const result = await aiModel.generateContent(prompt);
      const responseText = result.response.text();
      const cleanedText = responseText.replace(/```json|```/g, "").trim();
      const parsedResults = JSON.parse(cleanedText);

      setResults(parsedResults);
      onLog(`Audit completed. ${parsedResults.filter((r: any) => !r.passed).length} issues found.`, "SUCCESS");
      onEffect("matrix");
    } catch (error) {
      onLog(`Audit failed: ${error instanceof Error ? error.message : "Invalid AI response"}`, "ERROR");
      onEffect("glitch");
    } finally {
      setIsTesting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-in fade-in duration-500">
      {/* Left: Input & Rule Selection */}
      <div className="lg:col-span-1 space-y-4">
        <div className="glass p-6 rounded-3xl border-slate-100 flex flex-col h-full">
           <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-4 flex items-center gap-2">
             <Clipboard size={14} className="text-brand-primary" /> DOC AUDIT ZONE
           </h3>
           
           <div className="flex-1 space-y-4">
              <textarea
                placeholder="Paste document content for auditing..."
                value={docContent}
                onChange={(e) => setDocContent(e.target.value)}
                className="w-full h-48 bg-slate-50 border border-slate-100 rounded-2xl p-4 text-xs focus:ring-2 focus:ring-brand-primary/20 focus:outline-none resize-none font-sans"
              />

              <div className="space-y-2">
                <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Custom Audit Prompt (Optional)</label>
                <input 
                  type="text"
                  placeholder="e.g. Focus on quality control sections..."
                  value={customPrompt}
                  onChange={(e) => setCustomPrompt(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl p-3 text-xs focus:ring-2 focus:ring-brand-primary/20 outline-none"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Active Rules ({selectedRuleIds.length})</label>
                  <button 
                    onClick={() => setSelectedRuleIds(selectedRuleIds.length === ruleset.rules.length ? [] : ruleset.rules.map(r => r.id))}
                    className="text-[10px] text-brand-primary font-bold hover:underline"
                  >
                    {selectedRuleIds.length === ruleset.rules.length ? "Deselect All" : "Select All"}
                  </button>
                </div>
                <div className="max-h-48 overflow-y-auto custom-scrollbar space-y-1.5 pr-2">
                  {ruleset.rules.map(rule => (
                    <div 
                      key={rule.id}
                      onClick={() => toggleRule(rule.id)}
                      className={cn(
                        "flex items-center gap-3 p-2.5 rounded-xl border cursor-pointer transition-all",
                        selectedRuleIds.includes(rule.id) 
                          ? "bg-brand-primary/5 border-brand-primary/20" 
                          : "bg-white border-slate-100 hover:border-slate-200"
                      )}
                    >
                      <div className={cn(
                        "w-4 h-4 rounded border flex items-center justify-center transition-colors",
                        selectedRuleIds.includes(rule.id) ? "bg-brand-primary border-brand-primary" : "border-slate-200"
                      )}>
                        {selectedRuleIds.includes(rule.id) && <CheckCircle2 size={10} className="text-white" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="text-[10px] font-bold text-slate-700 truncate">{rule.name}</div>
                        <div className="text-[8px] font-mono text-slate-400">{rule.id}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                disabled={isTesting}
                onClick={runTest}
                className="w-full h-12 bg-brand-primary text-white rounded-2xl font-black text-xs uppercase tracking-widest shadow-lg shadow-brand-primary/30 flex items-center justify-center gap-2 hover:translate-y-[-2px] active:translate-y-0 transition-all disabled:opacity-50"
              >
                {isTesting ? <Loader2 size={18} className="animate-spin" /> : <Play size={18} />}
                {isTesting ? "AUDITING..." : "LAUNCH AUDIT"}
              </button>
           </div>
        </div>
      </div>

      {/* Right: Results */}
      <div className="lg:col-span-2">
        <div className="glass p-6 rounded-3xl border-slate-100 min-h-[500px]">
           <h3 className="text-xs font-black text-slate-400 uppercase tracking-widest mb-6 flex items-center justify-between">
              <span className="flex items-center gap-2">
                <CheckCircle2 size={14} className="text-green-500" /> AUDIT RESULTS
              </span>
              {results.length > 0 && (
                <span className="text-[10px] text-slate-500 bg-slate-100 px-3 py-1 rounded-full">
                  {results.filter(r => r.passed).length} PASSED | {results.filter(r => !r.passed).length} ISSUES
                </span>
              )}
           </h3>

           <div className="space-y-4">
              {results.length === 0 && !isTesting && (
                <div className="h-96 flex flex-col items-center justify-center text-slate-300 space-y-4">
                  <Loader2 size={48} className="opacity-10" />
                  <p className="text-sm font-bold tracking-tight">System Idle. Launch an audit to see results.</p>
                </div>
              )}

              {isTesting && (
                <div className="h-96 flex flex-col items-center justify-center space-y-4">
                  <div className="w-16 h-16 border-4 border-brand-primary/20 border-t-brand-primary rounded-full animate-spin" />
                  <p className="text-brand-primary font-black animate-pulse uppercase tracking-[0.2em] text-[10px]">Processing TFDA Kernel...</p>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4">
                {results.map((res, i) => (
                  <div 
                    key={i} 
                    className={cn(
                      "p-5 rounded-2xl border transition-all animate-in slide-in-from-bottom-4 duration-500",
                      res.passed ? "bg-green-50/30 border-green-100" : "bg-red-50/30 border-red-100"
                    )}
                    style={{ animationDelay: `${i * 100}ms` }}
                  >
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <span className="font-mono text-[10px] font-black text-slate-400">[{res.ruleId}]</span>
                        <div className={cn(
                          "px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest",
                          res.severity === "CRITICAL" ? "bg-red-500 text-white shadow-lg shadow-red-200" :
                          res.severity === "ERROR" ? "bg-orange-500 text-white" :
                          res.severity === "WARNING" ? "bg-yellow-500 text-white" : "bg-blue-500 text-white"
                        )}>
                          {res.severity}
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        {res.passed ? 
                          <CheckCircle2 size={18} className="text-green-500" /> : 
                          <XCircle size={18} className="text-red-500" />
                        }
                        <span className={cn(
                          "text-[10px] font-black uppercase tracking-widest",
                          res.passed ? "text-green-600" : "text-red-600"
                        )}>
                          {res.passed ? "COMPLIANT" : "NON-COMPLIANT"}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed font-medium">
                      {res.findings}
                    </p>
                  </div>
                ))}
              </div>
           </div>
        </div>
      </div>
    </div>
  );
};
