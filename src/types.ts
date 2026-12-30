export type Role = "user" | "assistant" | "system";
export type Language = "English" | "Telugu" | "Hindi";

export interface ChatMessage {
  id: string;
  role: Role;
  content: string;
  timestamp: string;
}

export interface CategoryDef {
  id: string;
  name: string;
  emoji: string;
  starterQuestion: string;
  colorClass: string;
  accentClass: string;
}
