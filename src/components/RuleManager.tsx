import React, { useState } from "react";
import { Ruleset, Rule } from "../types";
import { Trash2, Plus, Download, Upload, Edit3, Search, FlaskConical, List } from "lucide-react";
import { cn } from "../lib/utils";
import { LibraryTestZone } from "./LibraryTestZone";

interface Props {
  ruleset: Ruleset;
  onUpdate: (newRuleset: Ruleset) => void;
  apiKey: string;
  model: string;
  onLog: (msg: string, level: any) => void;
  onEffect: (type: string) => void;
}

export const RuleManager: React.FC<Props> = ({ ruleset, onUpdate, apiKey, model, onLog, onEffect }) => {
  const [filter, setFilter] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<"list" | "test">("list");

  const filteredRules = ruleset.rules.filter(
    (r) =>
      r.name.toLowerCase().includes(filter.toLowerCase()) ||
      r.id.toLowerCase().includes(filter.toLowerCase())
  );

  const deleteRule = (id: string) => {
    onUpdate({
      ...ruleset,
      rules: ruleset.rules.filter((r) => r.id !== id),
    });
  };

  const addRule = () => {
    const newRule: Rule = {
      id: `C${Math.max(...ruleset.rules.map((r) => parseInt(r.id.replace(/\D/g, "") || "0"))) + 1}`,
      name: "New Rule",
      logic: "true",
      msg: "New validation check",
      severity: "INFO",
    };
    onUpdate({
      ...ruleset,
      rules: [newRule, ...ruleset.rules],
    });
    setEditingId(newRule.id);
  };

  const updateRuleField = (id: string, field: keyof Rule, value: string) => {
    onUpdate({
      ...ruleset,
      rules: ruleset.rules.map((r) => (r.id === id ? { ...r, [field]: value } : r)),
    });
  };

  const downloadJson = () => {
    const blob = new Blob([JSON.stringify(ruleset, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "tfda-ruleset.json";
    a.click();
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const json = JSON.parse(e.target?.result as string);
        onUpdate(json);
      } catch (err) {
        alert("Invalid JSON file");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="space-y-6 animate-in slide-in-from-right-4 duration-500">
      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl w-fit">
        <button 
          onClick={() => setActiveSubTab("list")}
          className={cn(
            "flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all",
            activeSubTab === "list" ? "bg-white text-brand-primary shadow-sm" : "text-slate-400 hover:text-slate-600"
          )}
        >
          <List size={14} /> Rule Repository
        </button>
        <button 
          onClick={() => setActiveSubTab("test")}
          className={cn(
            "flex items-center gap-2 px-6 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-widest transition-all",
            activeSubTab === "test" ? "bg-white text-brand-primary shadow-sm" : "text-slate-400 hover:text-slate-600"
          )}
        >
          <FlaskConical size={14} /> Doc Test Zone
        </button>
      </div>

      {activeSubTab === "list" ? (
        <>
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="relative w-full md:w-96">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-300" size={18} />
              <input
                type="text"
                placeholder="Filter database..."
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
                className="w-full bg-white border border-slate-200 rounded-2xl pl-12 pr-4 py-3 focus:outline-none focus:ring-2 focus:ring-brand-primary/20 shadow-sm transition-all"
              />
            </div>
            <div className="flex gap-2 w-full md:w-auto">
              <button
                onClick={addRule}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-brand-primary text-white px-5 py-3 rounded-2xl hover:opacity-90 transition-all font-bold shadow-lg shadow-brand-primary/20"
              >
                <Plus size={18} /> NEW RULE
              </button>
              <button
                onClick={() => document.getElementById("json-upload")?.click()}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white border border-slate-200 px-5 py-3 rounded-2xl hover:bg-slate-50 transition-all font-bold text-slate-600"
              >
                <Upload size={18} /> IMPORT
              </button>
              <button
                onClick={downloadJson}
                className="flex-1 md:flex-none flex items-center justify-center gap-2 bg-white border border-slate-200 px-5 py-3 rounded-2xl hover:bg-slate-50 transition-all font-bold text-slate-600"
              >
                <Download size={18} /> EXPORT
              </button>
              <input id="json-upload" type="file" accept=".json" className="hidden" onChange={handleFileUpload} />
            </div>
          </div>

          <div className="overflow-x-auto glass rounded-3xl border border-slate-200/60 overflow-hidden">
            <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50/80 text-[10px] font-black uppercase tracking-[0.2em] text-slate-400">
            <tr>
              <th className="px-6 py-4">Descriptor</th>
              <th className="px-6 py-4">Rule Name</th>
              <th className="px-6 py-4">Severity</th>
              <th className="px-6 py-4">Logic String</th>
              <th className="px-6 py-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {filteredRules.map((rule) => (
              <tr key={rule.id} className="group hover:bg-brand-primary/[0.02] transition-colors">
                <td className="px-6 py-5 font-mono text-brand-primary text-xs font-bold">{rule.id}</td>
                <td className="px-6 py-5">
                  {editingId === rule.id ? (
                    <input
                      value={rule.name}
                      onChange={(e) => updateRuleField(rule.id, "name", e.target.value)}
                      className="bg-transparent border-b-2 border-brand-primary outline-none w-full font-bold text-slate-900"
                      autoFocus
                    />
                  ) : (
                    <span className="text-slate-700 font-semibold">{rule.name}</span>
                  )}
                </td>
                <td className="px-6 py-5">
                  <select
                    value={rule.severity}
                    onChange={(e) => updateRuleField(rule.id, "severity", e.target.value as any)}
                    className={cn(
                      "bg-transparent text-[10px] font-black rounded-lg px-3 py-1 outline-none border transition-colors",
                      rule.severity === "CRITICAL" && "text-red-600 border-red-100 bg-red-50",
                      rule.severity === "ERROR" && "text-orange-600 border-orange-100 bg-orange-50",
                      rule.severity === "WARNING" && "text-yellow-600 border-yellow-100 bg-yellow-50",
                      rule.severity === "INFO" && "text-blue-600 border-blue-100 bg-blue-50"
                    )}
                  >
                    <option value="CRITICAL">CRITICAL</option>
                    <option value="ERROR">ERROR</option>
                    <option value="WARNING">WARNING</option>
                    <option value="INFO">INFO</option>
                  </select>
                </td>
                <td className="px-6 py-5">
                  <div className="font-mono text-[10px] text-slate-400 bg-slate-50 p-2 rounded-xl border border-slate-100 max-w-xs truncate group-hover:text-slate-600 transition-colors">
                    {rule.logic}
                  </div>
                </td>
                <td className="px-6 py-5">
                  <div className="flex justify-end gap-3 opacity-0 group-hover:opacity-100 transition-all transform translate-x-2 group-hover:translate-x-0">
                    <button
                      onClick={() => setEditingId(editingId === rule.id ? null : rule.id)}
                      className="p-2 bg-white rounded-lg shadow-sm text-slate-400 hover:text-brand-primary border border-slate-100"
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      onClick={() => deleteRule(rule.id)}
                      className="p-2 bg-white rounded-lg shadow-sm text-slate-400 hover:text-red-500 border border-slate-100"
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredRules.length === 0 && (
          <div className="p-8 text-center text-gray-500 italic">No rules matched your search.</div>
        )}
      </div>
      </>
      ) : (
        <LibraryTestZone 
          ruleset={ruleset} 
          apiKey={apiKey} 
          model={model} 
          onLog={onLog} 
          onEffect={onEffect} 
        />
      )}
    </div>
  );
};
