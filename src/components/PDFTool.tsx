import React, { useState } from "react";
import { FileUp, Scissors, FileText, Download, Languages, Sparkles, Loader2 } from "lucide-react";
import { askGemini } from "../lib/gemini";
import { cn } from "../lib/utils";

interface Props {
  apiKey: string;
  model: string;
  onLog: (msg: string, level: any) => void;
  onEffect: (type: string) => void;
}

export const PDFTool: React.FC<Props> = ({ apiKey, model, onLog, onEffect }) => {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState("");
  const [language, setLanguage] = useState<"Traditional Chinese" | "English">("Traditional Chinese");
  const [summary, setSummary] = useState("");
  const [loading, setLoading] = useState(false);

  const handleTrim = async () => {
    if (!file || !pages) return;
    setLoading(true);
    onLog("Uploading PDF for trimming...", "PROCESS");
    onEffect("scanner");

    const formData = new FormData();
    formData.append("pdf", file);
    formData.append("pages", JSON.stringify(pages.split(",").map((p) => parseInt(p.trim()))));

    try {
      const res = await fetch("/api/trim-pdf", {
        method: "POST",
        body: formData,
      });

      if (!res.ok) throw new Error("Failed to trim PDF");

      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `trimmed_${file.name}`;
      a.click();
      onLog("PDF trimmed and downloaded successfully.", "SUCCESS");
      onEffect("explosion");
    } catch (err: any) {
      onLog(err.message, "ERROR");
    } finally {
      setLoading(false);
    }
  };

  const handleSummarize = async () => {
    if (!file) return;
    setLoading(true);
    onLog(`Generating comprehensive ${language} summary...`, "LLM");
    onEffect("matrix");

    try {
      const systemPrompt = `You are a professional TFDA regulatory expert. 
      Generate a comprehensive summary of the provided document context in Markdown.
      Output Length: 3000-4000 words.
      Requirements: 
      1. Use ${language}.
      2. Include 5 detailed tables.
      3. Identify 20 key entities with context.
      4. End with 20 comprehensive follow-up questions.`;

      const userPrompt = `Summarize the regulatory context of the document named ${file.name}. 
      Focus on D1-D30 file preparation requirements and potential audit risks.`;

      const result = await askGemini(apiKey, model, systemPrompt, userPrompt);
      setSummary(result);
      onLog("Summary generation complete.", "SUCCESS");
      onEffect("aura");
    } catch (err: any) {
      onLog(err.message, "ERROR");
    } finally {
      setLoading(false);
    }
  };

  const exportMarkdown = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: "text/markdown" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `summary_${file?.name.replace(".pdf", "") || "report"}.md`;
    a.click();
    onLog("Markdown report exported.", "SUCCESS");
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-in zoom-in duration-500">
      {/* Configuration */}
      <div className="glass p-8 rounded-3xl space-y-6 border-slate-200/60">
        <div className="flex items-center gap-3 text-brand-primary font-bold">
          <div className="p-2 bg-brand-primary/10 rounded-xl">
            <FileUp size={24} />
          </div>
          <div>
            <h2 className="text-slate-900 font-display">DOCUMENT PROCESSOR</h2>
            <p className="text-[10px] text-slate-400 font-normal underline decoration-brand-primary/30">PDF KERNEL V2</p>
          </div>
        </div>

        <div className="space-y-6">
          <div className="border-2 border-dashed border-slate-200 rounded-2xl p-10 text-center hover:border-brand-primary/50 transition-all group flex flex-col items-center bg-slate-50/50">
            <input
              type="file"
              accept=".pdf"
              className="hidden"
              id="pdf-upload"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
            />
            <label htmlFor="pdf-upload" className="cursor-pointer">
              <FileUp size={48} className="mx-auto mb-4 text-slate-300 group-hover:text-brand-primary group-hover:scale-110 transition-all" />
              <span className="block text-sm font-bold text-slate-700">
                {file ? file.name : "Select or Drop PDF Document"}
              </span>
              <span className="text-xs text-slate-400">ENCRYPTED UPLOAD ENABLED</span>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Scissors size={10} /> Page Selection
              </label>
              <input
                type="text"
                placeholder="e.g., 1, 3, 5-10"
                value={pages}
                onChange={(e) => setPages(e.target.value)}
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
              />
            </div>
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                <Languages size={10} /> Target Language
              </label>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as any)}
                className="w-full bg-slate-100 border border-slate-200 rounded-xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-brand-primary/20 font-bold text-slate-700"
              >
                <option value="Traditional Chinese">Traditional Chinese (Default)</option>
                <option value="English">English</option>
              </select>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <button
              onClick={handleTrim}
              disabled={!file || !pages || loading}
              className="flex-1 bg-slate-900 text-white py-4 rounded-2xl flex items-center justify-center gap-2 font-bold hover:bg-slate-800 disabled:opacity-50 transition-all shadow-lg"
            >
              <Scissors size={18} /> TRIM & DOWNLOAD
            </button>
            <button
              onClick={handleSummarize}
              disabled={!file || loading || !apiKey}
              className="flex-1 bg-brand-primary text-white py-4 rounded-2xl flex items-center justify-center gap-2 font-bold hover:opacity-90 disabled:opacity-50 transition-all shadow-xl shadow-brand-primary/30"
            >
              <Sparkles size={18} /> GENERATE SUMMARY
            </button>
          </div>
        </div>
      </div>

      {/* Output Viewer */}
      <div className="glass p-6 rounded-3xl flex flex-col h-[500px]">
        <div className="flex justify-between items-center mb-4">
          <div className="flex items-center gap-3 text-brand-secondary font-bold">
            <div className="p-2 bg-brand-secondary/10 rounded-xl">
              <FileText size={20} />
            </div>
            <h2 className="text-slate-900 font-display">OUTPUT PREVIEW</h2>
          </div>
          {summary && (
            <button
              onClick={exportMarkdown}
              className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-lg text-slate-600 flex items-center gap-2 text-[10px] font-bold transition-colors"
            >
              <Download size={14} className="text-brand-primary" /> EXPORT REPORT (.MD)
            </button>
          )}
        </div>
        <div className="flex-1 bg-white border border-slate-100 rounded-2xl p-6 overflow-y-auto font-sans leading-relaxed text-sm shadow-inner custom-scrollbar">
          {loading ? (
            <div className="h-full flex flex-col items-center justify-center gap-4">
              <Loader2 className="animate-spin text-brand-primary" size={32} />
              <p className="text-brand-primary font-mono tracking-tighter animate-pulse">SYNTHESIZING REGULATORY DATA...</p>
            </div>
          ) : summary ? (
            <div className="prose prose-slate max-w-none prose-sm">
              <pre className="whitespace-pre-wrap font-sans text-slate-700 bg-transparent p-0">{summary}</pre>
            </div>
          ) : (
            <div className="h-full flex flex-col items-center justify-center gap-4 text-slate-300">
              <FileText size={64} className="opacity-10" />
              <p className="font-bold tracking-widest text-[10px] uppercase">Awaiting Neural Input</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
