
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Server as ServerIcon, 
  Plus, 
  Settings, 
  Activity, 
  Terminal as TerminalIcon, 
  Power, 
  Trash2, 
  Cloud, 
  LayoutDashboard,
  Bell,
  Search,
  ChevronRight,
  Cpu,
  RefreshCw,
  Copy,
  Shield,
  FileText,
  Clock,
  Zap,
  HardDrive,
  Globe,
  Lock,
  Wifi
} from 'lucide-react';
import { Server, ServerStatus, OS, ServerLog } from './types';
import CreateServerModal from './components/CreateServerModal';
import Terminal from './components/Terminal';

const App: React.FC = () => {
  const [servers, setServers] = useState<Server[]>([]);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [activeTerminal, setActiveTerminal] = useState<Server | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [logs, setLogs] = useState<ServerLog[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'servers' | 'logs' | 'firewall'>('dashboard');

  useEffect(() => {
    const saved = localStorage.getItem('cloudsim_v2_storage_final');
    if (saved) {
      setServers(JSON.parse(saved));
    } else {
      const initial: Server = {
        id: 'init-vps-system',
        name: 'Alpha-Research-Node',
        os: OS.UBUNTU,
        username: 'Adm',
        password: 'admin',
        ip: '10.0.0.101',
        status: ServerStatus.RUNNING,
        createdAt: Date.now(),
        specs: { cpu: 8, ram: 16, storage: 250 },
        metrics: { cpu: Array(20).fill(12), ram: Array(20).fill(18) },
        firewall: [],
        tags: ['infrastructure', 'v3-stable']
      };
      setServers([initial]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem('cloudsim_v2_storage_final', JSON.stringify(servers));
  }, [servers]);

  useEffect(() => {
    const interval = setInterval(() => {
      setServers(prev => prev.map(s => {
        if (s.status !== ServerStatus.RUNNING) return s;
        const lastCpu = s.metrics.cpu[s.metrics.cpu.length - 1];
        const lastRam = s.metrics.ram[s.metrics.ram.length - 1];
        const newCpu = [...s.metrics.cpu.slice(1), Math.max(2, Math.min(98, lastCpu + (Math.random() * 14 - 7)))];
        const newRam = [...s.metrics.ram.slice(1), Math.max(5, Math.min(95, lastRam + (Math.random() * 4 - 2)))];
        return { ...s, metrics: { cpu: newCpu, ram: newRam } };
      }));
    }, 3500);
    return () => clearInterval(interval);
  }, []);

  const addLog = useCallback((message: string, type: ServerLog['type'] = 'info') => {
    const newLog: ServerLog = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: Date.now(),
      message,
      type
    };
    setLogs(prev => [newLog, ...prev].slice(0, 100));
  }, []);

  const addServer = (server: Server) => {
    setServers(prev => [...prev, server]);
    addLog(`Iniciando provisionamento de infraestrutura para: ${server.name}`, 'info');
    setTimeout(() => {
      setServers(curr => curr.map(s => s.id === server.id ? { ...s, status: ServerStatus.RUNNING } : s));
      addLog(`Instância ${server.name} ativa em ${server.ip} (SO: ${server.os})`, 'success');
    }, 3500);
  };

  const deleteServer = (id: string) => {
    const server = servers.find(s => s.id === id);
    if (confirm(`DESEJA EXCLUIR DEFINITIVAMENTE: ${server?.name}?\n\nEsta operação apagará todos os arquivos simulados no Gemini Kernel.`)) {
      setServers(prev => prev.filter(s => s.id !== id));
      addLog(`TERMINATED: ${server?.name} (vps-destroyed)`, 'warning');
    }
  };

  const rebootServer = (id: string) => {
    const server = servers.find(s => s.id === id);
    setServers(prev => prev.map(s => s.id === id ? { ...s, status: ServerStatus.REBOOTING } : s));
    addLog(`SIGNAL SENT: Rebooting ${server?.name}`, 'info');
    setTimeout(() => {
      setServers(curr => curr.map(s => s.id === id ? { ...s, status: ServerStatus.RUNNING } : s));
      addLog(`${server?.name} operacional após reboot.`, 'success');
    }, 4500);
  };

  const cloneServer = (id: string) => {
    const original = servers.find(s => s.id === id);
    if (!original) return;
    const clone: Server = {
      ...original,
      id: Math.random().toString(36).substr(2, 9),
      name: `${original.name} (Clone)`,
      ip: `10.0.${Math.floor(Math.random()*255)}.${Math.floor(Math.random()*255)}`,
      status: ServerStatus.STARTING,
      createdAt: Date.now(),
    };
    setServers(prev => [...prev, clone]);
    addLog(`Snapshot de ${original.name} capturado. Criando clone...`, 'info');
    setTimeout(() => {
      setServers(curr => curr.map(s => s.id === clone.id ? { ...s, status: ServerStatus.RUNNING } : s));
      addLog(`Clone ${clone.name} está online e pronto para login.`, 'success');
    }, 3000);
  };

  const togglePower = (id: string) => {
    setServers(prev => prev.map(s => {
      if (s.id === id) {
        const isTurningOn = s.status !== ServerStatus.RUNNING;
        addLog(`${isTurningOn ? 'Iniciando Kernel' : 'Enviando sinal SIGTERM'} em ${s.name}`, isTurningOn ? 'success' : 'warning');
        return { ...s, status: isTurningOn ? ServerStatus.RUNNING : ServerStatus.STOPPED };
      }
      return s;
    }));
  };

  const filteredServers = servers.filter(s => 
    s.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
    s.ip.includes(searchQuery)
  );

  const totalRam = servers.reduce((acc, s) => acc + s.specs.ram, 0);
  const totalCpu = servers.reduce((acc, s) => acc + s.specs.cpu, 0);

  return (
    <div className="flex h-screen bg-[#020202] text-slate-100 font-sans selection:bg-blue-600/40 antialiased">
      {/* Sidebar Navigation */}
      <aside className="w-80 bg-[#080808]/80 border-r border-slate-800/40 flex flex-col hidden lg:flex backdrop-blur-3xl z-10">
        <div className="p-10 flex items-center gap-5">
          <div className="bg-gradient-to-tr from-blue-700 via-blue-500 to-indigo-500 p-3 rounded-[20px] shadow-[0_10px_30px_-5px_rgba(59,130,246,0.3)] hover:scale-105 transition-transform cursor-pointer">
            <Cloud size={28} className="text-white" />
          </div>
          <div>
            <h1 className="font-black text-2xl tracking-tighter leading-none">CLOUDSIM</h1>
            <div className="text-[9px] font-black text-blue-500 uppercase tracking-[0.2em] mt-1 opacity-80">v2.5 Enterprise Lab</div>
          </div>
        </div>

        <nav className="flex-1 px-5 space-y-2 mt-2">
          {[
            { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
            { id: 'servers', label: 'Infrastructure', icon: ServerIcon },
            { id: 'firewall', label: 'Security Center', icon: Shield },
            { id: 'logs', label: 'Audit Trail', icon: FileText },
          ].map(tab => (
            <button 
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`w-full flex items-center gap-4 px-5 py-4 rounded-[20px] transition-all duration-300 group ${activeTab === tab.id ? 'bg-blue-600 text-white shadow-[0_8px_20px_-5px_rgba(37,99,235,0.4)]' : 'text-slate-500 hover:bg-slate-800/40 hover:text-slate-200'}`}
            >
              <tab.icon size={20} className={activeTab === tab.id ? "text-white" : "group-hover:text-blue-400 transition-colors"} />
              <span className="font-black text-[13px] uppercase tracking-wider">{tab.label}</span>
              {tab.id === 'servers' && (
                <span className={`ml-auto text-[10px] px-2.5 py-1 rounded-full border transition-all ${activeTab === tab.id ? 'bg-white/10 border-white/20 text-white' : 'bg-black border-slate-800 text-slate-500'}`}>{servers.length}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-8">
          <div className="bg-slate-900/40 border border-slate-800/50 rounded-[28px] p-6 space-y-6">
            <div className="flex items-center gap-2 text-[10px] font-black text-slate-500 uppercase tracking-widest">
              <Zap size={16} className="text-amber-500 animate-pulse" /> Global Quota
            </div>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-[10px] mb-2 font-black uppercase tracking-widest text-slate-500">
                  <span>vCPU ALLOCATION</span>
                  <span className="text-white">{totalCpu}/64</span>
                </div>
                <div className="h-1.5 bg-black rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all duration-[2s] ease-out" style={{ width: `${(totalCpu / 64) * 100}%` }} />
                </div>
              </div>
              <div>
                <div className="flex justify-between text-[10px] mb-2 font-black uppercase tracking-widest text-slate-500">
                  <span>RAM USAGE (GB)</span>
                  <span className="text-white">{totalRam}/128</span>
                </div>
                <div className="h-1.5 bg-black rounded-full overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-indigo-600 to-indigo-400 transition-all duration-[2s] ease-out" style={{ width: `${(totalRam / 128) * 100}%` }} />
                </div>
              </div>
            </div>
            <div className="pt-4 border-t border-slate-800/50">
               <button className="w-full text-[10px] font-black uppercase tracking-widest text-blue-500 hover:text-blue-400 transition-colors flex items-center justify-center gap-2">
                 UPGRADE LIMITS <ChevronRight size={12} />
               </button>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-gradient-to-b from-[#020202] to-[#0a0a0b]">
        {/* Modern Header */}
        <header className="h-24 border-b border-slate-800/40 flex items-center justify-between px-12 z-20 sticky top-0 bg-[#020202]/50 backdrop-blur-md">
          <div className="flex items-center bg-slate-900/30 border border-slate-800/60 rounded-[20px] px-5 py-3 w-[450px] focus-within:ring-2 focus-within:ring-blue-500/30 focus-within:bg-slate-900/50 transition-all group">
            <Search size={20} className="text-slate-500 group-focus-within:text-blue-400 transition-colors" />
            <input 
              type="text" 
              placeholder="Pesquisar ativos, IPs ou logs..." 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-transparent border-none outline-none ml-4 text-sm w-full placeholder:text-slate-600 text-slate-200"
            />
          </div>
          
          <div className="flex items-center gap-8">
             <div className="hidden xl:flex items-center gap-3 text-[10px] font-black text-emerald-400 bg-emerald-500/5 px-4 py-2 rounded-full border border-emerald-500/10 shadow-[0_0_15px_rgba(16,185,129,0.05)]">
                <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_#10b981] animate-pulse"></span>
                CORE_ENGINE: GEMINI-3 PRO
             </div>
            <div className="flex gap-4">
              <button className="text-slate-500 hover:text-blue-400 p-3 relative transition-all bg-slate-900/20 rounded-xl border border-slate-800/40">
                <Bell size={20} />
                <span className="absolute top-3 right-3 w-2 h-2 bg-blue-500 rounded-full border-2 border-[#020202]"></span>
              </button>
              <button className="text-slate-500 hover:text-blue-400 p-3 transition-all bg-slate-900/20 rounded-xl border border-slate-800/40">
                <Settings size={20} />
              </button>
            </div>
            <div className="flex items-center gap-4 bg-slate-900/40 pl-2 pr-5 py-2 rounded-[22px] border border-slate-800/40 cursor-pointer hover:bg-slate-800/50 transition-all group">
              <div className="h-10 w-10 rounded-[18px] bg-gradient-to-tr from-blue-600 to-indigo-700 flex items-center justify-center font-black text-sm text-white shadow-xl shadow-blue-900/20 group-hover:scale-105 transition-transform">
                 AD
              </div>
              <div className="flex flex-col">
                <span className="text-xs font-black text-slate-200 uppercase tracking-tighter">Root Admin</span>
                <span className="text-[9px] font-bold text-slate-500 uppercase tracking-widest">Adm Mode</span>
              </div>
            </div>
          </div>
        </header>

        {/* Dynamic Tab Rendering */}
        <div className="flex-1 overflow-y-auto p-12 custom-scrollbar">
          {activeTab === 'dashboard' && (
            <div className="max-w-7xl mx-auto space-y-12 animate-in fade-in duration-700 slide-in-from-bottom-5">
               <div className="flex items-end justify-between">
                  <div>
                    <h2 className="text-5xl font-black tracking-tighter text-white mb-2">Cloud Infrastructure</h2>
                    <p className="text-slate-500 text-sm font-medium">Real-time monitoring and virtualized management console.</p>
                  </div>
                  <button 
                    onClick={() => setShowCreateModal(true)}
                    className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-4 rounded-[22px] font-black text-sm uppercase tracking-widest transition-all shadow-[0_15px_35px_-10px_rgba(37,99,235,0.4)] active:scale-95 flex items-center gap-3 group"
                  >
                    <Plus size={20} className="group-hover:rotate-90 transition-transform duration-300" /> Nova Instância
                  </button>
               </div>

               {/* Quick Stats Grid */}
               <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                {[
                  { label: 'Virtual Nodes', value: servers.length, icon: ServerIcon, color: 'blue' },
                  { label: 'Uptime Active', value: servers.filter(s => s.status === ServerStatus.RUNNING).length, icon: Wifi, color: 'emerald' },
                  { label: 'Aggregated Cores', value: totalCpu, icon: Cpu, color: 'amber' },
                  { label: 'Storage Pool', value: `${(servers.reduce((acc, s) => acc + s.specs.storage, 0) / 1024).toFixed(1)} TB`, icon: HardDrive, color: 'indigo' },
                ].map((stat, idx) => (
                  <div key={idx} className="bg-slate-900/20 border border-slate-800/40 p-8 rounded-[32px] hover:bg-slate-800/30 transition-all group relative overflow-hidden">
                    <div className="flex items-center gap-6 relative z-10">
                      <div className={`p-5 rounded-[22px] bg-${stat.color}-500/10 text-${stat.color}-500 group-hover:scale-110 transition-transform`}>
                        <stat.icon size={26} />
                      </div>
                      <div>
                        <div className="text-slate-500 text-[10px] font-black uppercase tracking-[0.2em] mb-1 opacity-70">{stat.label}</div>
                        <div className="text-3xl font-black text-white">{stat.value}</div>
                      </div>
                    </div>
                    <div className={`absolute -right-4 -bottom-4 text-${stat.color}-500/5 group-hover:text-${stat.color}-500/10 transition-colors`}>
                       <stat.icon size={100} />
                    </div>
                  </div>
                ))}
              </div>

              {/* Instances Grid */}
              <div className="space-y-8">
                <div className="flex items-center gap-4">
                  <h3 className="text-xl font-black uppercase tracking-[0.2em] text-slate-500">Active Deployments</h3>
                  <div className="h-px bg-slate-800/60 flex-1"></div>
                </div>

                <div className="grid grid-cols-1 xl:grid-cols-2 2xl:grid-cols-3 gap-8">
                  {filteredServers.map((server) => (
                    <div key={server.id} className="bg-[#0c0c0d] border border-slate-800/60 rounded-[36px] overflow-hidden hover:border-blue-500/40 transition-all flex flex-col group backdrop-blur-sm shadow-2xl relative">
                      <div className="p-10 pb-6">
                        <div className="flex justify-between items-start mb-8">
                          <div className="flex items-center gap-5">
                            <div className={`p-5 rounded-[24px] shadow-lg ${
                              server.status === ServerStatus.RUNNING ? 'bg-emerald-500/10 text-emerald-500 shadow-emerald-500/5' : 'bg-slate-800/50 text-slate-500 shadow-none'
                            }`}>
                              <ServerIcon size={28} />
                            </div>
                            <div>
                              <h4 className="font-black text-xl mb-1.5 tracking-tight group-hover:text-blue-400 transition-colors">{server.name}</h4>
                              <div className="flex items-center gap-2">
                                <span className="text-[10px] font-black font-mono text-slate-500 bg-black/60 px-2.5 py-1 rounded-lg border border-slate-800 tracking-wider uppercase">IP: {server.ip}</span>
                                <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">{server.os}</span>
                              </div>
                            </div>
                          </div>
                          <div className={`text-[9px] font-black tracking-widest uppercase px-4 py-2 rounded-full border shadow-sm ${
                            server.status === ServerStatus.RUNNING ? 'bg-emerald-500/10 text-emerald-500 border-emerald-500/20' : 'bg-slate-800/50 text-slate-500 border-slate-700/50'
                          }`}>
                            {server.status}
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-6 mb-8">
                           <div className="bg-black/40 p-5 rounded-[24px] border border-slate-800/40 hover:bg-black/60 transition-all">
                              <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4 flex justify-between">
                                 <span>vCPU CAPACITY</span>
                                 <span className="text-blue-400">{Math.round(server.metrics.cpu[server.metrics.cpu.length-1])}%</span>
                              </div>
                              <div className="flex items-end gap-1.5 h-10">
                                 {server.metrics.cpu.map((val, i) => (
                                   <div key={i} className="flex-1 bg-blue-600/20 rounded-t-[3px] hover:bg-blue-600/50 transition-all duration-500" style={{ height: `${val}%` }} />
                                 ))}
                              </div>
                           </div>
                           <div className="bg-black/40 p-5 rounded-[24px] border border-slate-800/40 hover:bg-black/60 transition-all">
                              <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-4 flex justify-between">
                                 <span>RAM ALLOCATION</span>
                                 <span className="text-indigo-400">{Math.round(server.metrics.ram[server.metrics.ram.length-1])}%</span>
                              </div>
                              <div className="flex items-end gap-1.5 h-10">
                                 {server.metrics.ram.map((val, i) => (
                                   <div key={i} className="flex-1 bg-indigo-600/20 rounded-t-[3px] hover:bg-indigo-600/50 transition-all duration-500" style={{ height: `${val}%` }} />
                                 ))}
                              </div>
                           </div>
                        </div>

                        <div className="flex items-center gap-3 text-[10px] text-slate-500 font-bold uppercase tracking-widest">
                           <Globe size={14} className="text-blue-400" /> Regional Node: US-EAST-1
                        </div>
                      </div>

                      <div className="mt-auto p-8 bg-[#111112]/50 border-t border-slate-800/50 flex items-center justify-between gap-4">
                        <div className="flex gap-2">
                          <button onClick={() => togglePower(server.id)} className={`p-3 rounded-2xl transition-all ${server.status === ServerStatus.RUNNING ? 'text-red-500 bg-red-500/5 hover:bg-red-500/10' : 'text-emerald-500 bg-emerald-500/5 hover:bg-emerald-500/10'}`} title="Power Cycle">
                            <Power size={20} />
                          </button>
                          <button onClick={() => rebootServer(server.id)} disabled={server.status !== ServerStatus.RUNNING} className="p-3 text-blue-500 bg-blue-500/5 hover:bg-blue-500/10 rounded-2xl transition-all disabled:opacity-5" title="Hard Reboot">
                            <RefreshCw size={20} />
                          </button>
                          <button onClick={() => cloneServer(server.id)} className="p-3 text-slate-400 bg-slate-800/40 hover:bg-slate-800 rounded-2xl transition-all" title="Duplicate Instance">
                            <Copy size={20} />
                          </button>
                          <button onClick={() => deleteServer(server.id)} className="p-3 text-slate-500 hover:text-red-500 bg-slate-800/40 hover:bg-red-500/10 rounded-2xl transition-all" title="Destroy Instance">
                            <Trash2 size={20} />
                          </button>
                        </div>
                        
                        <button 
                          onClick={() => setActiveTerminal(server)}
                          disabled={server.status !== ServerStatus.RUNNING}
                          className="flex-1 flex items-center justify-center gap-3 bg-white text-black hover:bg-slate-200 px-6 py-4 rounded-2xl text-[11px] font-black uppercase tracking-widest transition-all disabled:opacity-10 active:scale-95 shadow-xl shadow-white/5"
                        >
                          <TerminalIcon size={16} /> SSH CONNECT
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {activeTab === 'logs' && (
             <div className="max-w-5xl mx-auto space-y-8 animate-in slide-in-from-right duration-700">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-4xl font-black tracking-tighter text-white">Security Audit Log</h2>
                    <p className="text-slate-500 text-xs font-bold uppercase tracking-widest mt-1">Live tracking of kernel and shell events</p>
                  </div>
                  <button onClick={() => setLogs([])} className="text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-white flex items-center gap-3 px-5 py-3 bg-slate-900 border border-slate-800 rounded-[18px] transition-all hover:bg-red-500/10 hover:border-red-500/20 hover:text-red-500 group">
                    <Trash2 size={16} className="group-hover:scale-110 transition-transform" /> FLUSH BUFFER
                  </button>
                </div>
                <div className="bg-[#0c0c0d]/80 border border-slate-800/60 rounded-[40px] overflow-hidden backdrop-blur-xl shadow-2xl">
                   <div className="bg-slate-900/40 px-10 py-5 border-b border-slate-800/60 flex items-center justify-between">
                      <div className="text-[10px] font-black text-slate-500 uppercase tracking-widest flex items-center gap-2">
                        <Clock size={14} className="text-blue-500" /> System Timeline
                      </div>
                      <div className="text-[9px] font-mono text-slate-600 bg-black/40 px-3 py-1 rounded-full">Viewing {logs.length} of 100 entries</div>
                   </div>
                   <div className="divide-y divide-slate-800/40 max-h-[65vh] overflow-y-auto custom-scrollbar">
                      {logs.length > 0 ? logs.map(log => (
                        <div key={log.id} className="p-8 flex items-start gap-8 hover:bg-white/[0.015] transition-colors group">
                           <div className={`mt-2 w-2 h-2 rounded-full shrink-0 shadow-[0_0_10px_rgba(0,0,0,0.5)] ${
                             log.type === 'success' ? 'bg-emerald-500 shadow-emerald-500/40' :
                             log.type === 'warning' ? 'bg-amber-500 shadow-amber-500/40' :
                             log.type === 'error' ? 'bg-red-500 shadow-red-500/40' : 'bg-blue-500 shadow-blue-500/40'
                           }`}></div>
                           <div className="flex-1">
                              <div className="flex items-center justify-between mb-2">
                                <p className="text-[15px] font-bold text-slate-200 leading-tight group-hover:text-white transition-colors">{log.message}</p>
                                <span className="text-[10px] font-mono text-slate-700 opacity-0 group-hover:opacity-100 transition-opacity">SEQ_ID: {log.id}</span>
                              </div>
                              <div className="flex items-center gap-6">
                                 <div className="flex items-center gap-2 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                                    <Clock size={12} /> {new Date(log.timestamp).toLocaleTimeString()}
                                 </div>
                                 <div className="flex items-center gap-2 text-[10px] font-mono text-slate-700 bg-slate-900/40 px-2 py-0.5 rounded">
                                   NODE_AUTH_SUCCESS
                                 </div>
                              </div>
                           </div>
                        </div>
                      )) : (
                        <div className="py-48 text-center">
                          <div className="inline-block p-8 bg-slate-900/20 rounded-[40px] border border-slate-800/40 mb-6">
                            <FileText size={60} className="text-slate-800" />
                          </div>
                          <p className="text-slate-700 font-black uppercase tracking-[0.3em] text-xs">Waiting for telemetry...</p>
                        </div>
                      )}
                   </div>
                </div>
             </div>
          )}

          {activeTab === 'firewall' && (
             <div className="max-w-6xl mx-auto space-y-12 animate-in fade-in zoom-in-95 duration-700">
                <div className="text-center space-y-6 pt-10 pb-6">
                   <div className="mx-auto w-24 h-24 bg-blue-600/10 flex items-center justify-center rounded-[32px] text-blue-500 border border-blue-500/20 shadow-2xl shadow-blue-900/10">
                      <Shield size={52} />
                   </div>
                   <div>
                    <h2 className="text-5xl font-black tracking-tighter text-white">Global Firewall</h2>
                    <p className="text-slate-500 max-w-lg mx-auto font-medium mt-2 leading-relaxed italic">Configuração de perímetros de segurança para todas as instâncias virtuais na subrede 10.0.0.0/24.</p>
                   </div>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                   {[
                     { port: 22, name: 'Secure Shell (SSH)', desc: 'Remote console access for admins', status: 'Policy: Allow' },
                     { port: 80, name: 'Web Traffic (HTTP)', desc: 'Standard inbound web service', status: 'Policy: Allow' },
                     { port: 443, name: 'Secure Web (HTTPS)', desc: 'Encrypted inbound web service', status: 'Policy: Allow' },
                   ].map(service => (
                     <div key={service.port} className="bg-[#0c0c0d] border border-slate-800/60 p-10 rounded-[40px] flex flex-col items-center text-center group hover:border-blue-500/40 transition-all shadow-xl">
                        <div className="w-16 h-16 rounded-2xl bg-slate-900/60 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                          <Lock size={28} className="text-blue-500" />
                        </div>
                        <div className="text-4xl font-black text-white mb-2 tracking-tighter">{service.port}</div>
                        <div className="font-black text-[14px] text-slate-200 uppercase tracking-widest mb-3">{service.name}</div>
                        <div className="text-xs text-slate-500 mb-8 leading-relaxed px-4">{service.desc}</div>
                        <div className="mt-auto flex items-center gap-3 bg-emerald-500/5 text-emerald-500 px-6 py-2.5 rounded-full text-[10px] font-black uppercase tracking-[0.2em] border border-emerald-500/10">
                           <span className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_10px_#10b981] animate-pulse"></span>
                           {service.status}
                        </div>
                     </div>
                   ))}
                </div>

                <div className="bg-slate-900/20 border border-slate-800/60 p-10 rounded-[40px] flex items-center justify-between group">
                  <div className="flex items-center gap-8">
                    <div className="w-20 h-20 rounded-[28px] bg-amber-500/10 flex items-center justify-center text-amber-500">
                      <Zap size={36} />
                    </div>
                    <div>
                      <h4 className="text-2xl font-black text-white tracking-tighter">Automatic Intrusion Prevention</h4>
                      <p className="text-slate-500 text-sm font-medium">Gemini-powered threat analysis active on all inbound data packets.</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="h-14 w-32 bg-slate-950 rounded-2xl border border-slate-800 flex items-center justify-center font-black text-[11px] text-slate-500 tracking-widest group-hover:text-blue-400 transition-colors">
                      ACTIVE_IPS
                    </div>
                    <button className="bg-slate-800 hover:bg-slate-700 text-white px-8 py-4 rounded-[22px] font-black text-xs uppercase tracking-widest transition-all">
                      Review Bans
                    </button>
                  </div>
                </div>
             </div>
          )}
        </div>
      </main>

      {/* Overlays / Modals */}
      {showCreateModal && <CreateServerModal onClose={() => setShowCreateModal(false)} onCreate={addServer} />}
      {activeTerminal && <Terminal server={activeTerminal} onClose={() => setActiveTerminal(null)} />}
    </div>
  );
};

export default App;
