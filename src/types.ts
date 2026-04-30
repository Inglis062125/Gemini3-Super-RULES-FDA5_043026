export interface Rule {
  id: string;
  name: string;
  logic: string;
  msg: string;
  severity: "CRITICAL" | "ERROR" | "WARNING" | "INFO";
}

export interface Ruleset {
  ruleset_name: string;
  version: string;
  rules: Rule[];
}

export interface LogEntry {
  id: string;
  timestamp: string;
  level: "INFO" | "PROCESS" | "LLM" | "SUCCESS" | "ERROR";
  message: string;
}

export type VisualEffectType = "pulse" | "glitch" | "scanner" | "explosion" | "matrix" | "aura";

export interface RuleTestResult {
  ruleId: string;
  passed: boolean;
  notes: string;
}

export interface AppState {
  ruleset: Ruleset;
  logs: LogEntry[];
  selectedModel: string;
  selectedEffect: VisualEffectType;
  systemPrompt: string;
  notes: string;
  agentsYaml: string;
  skillMd: string;
}
