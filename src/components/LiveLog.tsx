import React, { useEffect, useRef } from "react";
import { LogEntry } from "../types";
import { Terminal } from "lucide-react";

interface Props {
  logs: LogEntry[];
}

export const LiveLog: React.FC<Props> = ({ logs }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [logs]);

  return (
    <div className="glass rounded-lg h-48 flex flex-col font-mono text-[10px] sm:text-xs overflow-hidden border-brand-primary/20">
      <div className="bg-white/5 px-3 py-1 flex items-center gap-2 border-b border-white/10 text-brand-primary font-bold uppercase tracking-widest">
        <Terminal size={12} />
        Live System Log
      </div>
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-3 space-y-1">
        {logs.map((log) => (
          <div key={log.id} className="flex gap-2">
            <span className="text-gray-500">[{log.timestamp}]</span>
            <span
              className={
                log.level === "ERROR"
                  ? "text-red-400"
                  : log.level === "SUCCESS"
                  ? "text-green-400"
                  : log.level === "LLM"
                  ? "text-brand-primary"
                  : log.level === "PROCESS"
                  ? "text-brand-secondary"
                  : "text-gray-300"
              }
            >
              [{log.level}]
            </span>
            <span className="text-gray-300">{log.message}</span>
          </div>
        ))}
        {logs.length === 0 && <div className="text-gray-600">Waiting for system activity...</div>}
      </div>
    </div>
  );
};
