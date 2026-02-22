export interface OSImage {
  // Lowercase (from Go JSON)
  name?: string;
  image?: string;
  shell?: string;
  description?: string;
  category?: string;
  icon?: string;
  size?: string | number;
  tags?: string[];
  version?: string;
  // Uppercase (legacy/frontend format)
  Name?: string;
  Image?: string;
  Shell?: string;
  Description?: string;
  last_updated?: string;
}

export interface Session {
  sessionId: string;
  osType: string;
  wsUrl: string;
}

export interface WSMessage {
  type: 'input' | 'output' | 'resize' | 'session_ready' | 'session_end' | 'error' | 'ping' | 'pong';
  data?: string;
  sessionId?: string;
  reason?: string;
  message?: string;
  rows?: number;
  cols?: number;
}

export interface SessionStatus {
  sessionId: string;
  containerId: string;
  osType: string;
  createdAt: string;
  lastActive: string;
}
