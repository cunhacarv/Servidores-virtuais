
export enum ServerStatus {
  RUNNING = 'RUNNING',
  STOPPED = 'STOPPED',
  STARTING = 'STARTING',
  REBOOTING = 'REBOOTING',
  ERROR = 'ERROR'
}

export enum OS {
  UBUNTU = 'Ubuntu 22.04 LTS',
  DEBIAN = 'Debian 12',
  CENTOS = 'CentOS Stream 9',
  KALI = 'Kali Linux',
  WINDOWS = 'Windows Server 2022'
}

export interface Metrics {
  cpu: number[];
  ram: number[];
}

export interface FirewallRule {
  id: string;
  port: number;
  protocol: 'TCP' | 'UDP';
  action: 'ALLOW' | 'DENY';
}

export interface ServerLog {
  id: string;
  timestamp: number;
  message: string;
  type: 'info' | 'warning' | 'error' | 'success';
}

export interface Server {
  id: string;
  name: string;
  os: OS;
  ip: string;
  status: ServerStatus;
  createdAt: number;
  username: string;
  password: string;
  specs: {
    cpu: number;
    ram: number;
    storage: number;
  };
  metrics: Metrics;
  firewall: FirewallRule[];
  tags: string[];
}

export interface TerminalLine {
  type: 'command' | 'output' | 'system' | 'auth';
  content: string;
}
