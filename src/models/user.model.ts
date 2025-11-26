
export interface SessionConfig {
  botname?: string;
  owner?: string;
  telegram?: string;
  linkgroup?: string;
  jedaPushkontak?: number;
  jedaJpm?: number;
}

export interface Session {
  sessionId: string;
  phoneNumber: string;
  status: 'connected' | 'connecting' | 'disconnected';
  customCode?: string;
  config: SessionConfig;
}

export interface User {
  _id: string;
  username: string;
  email: string;
  isPremium: boolean;
  maxSessions: number;
  sessions: Session[];
  profilePic: string;
  twoFactorEnabled: boolean;
  twoFactorSecret: string | null;
}
