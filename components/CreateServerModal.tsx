
import React, { useState } from 'react';
import { X, Cpu, Database, HardDrive, Info, User, Lock } from 'lucide-react';
import { OS, Server, ServerStatus } from '../types';

interface CreateServerModalProps {
  onClose: () => void;
  onCreate: (server: Server) => void;
}

const CreateServerModal: React.FC<CreateServerModalProps> = ({ onClose, onCreate }) => {
  const [name, setName] = useState('');
  const [os, setOs] = useState<OS>(OS.UBUNTU);
  const [username, setUsername] = useState('Adm');
  const [password, setPassword] = useState('admin');
  const [cpu, setCpu] = useState(2);
  const [ram, setRam] = useState(4);
  const [storage, setStorage] = useState(40);

  const generateIp = () => {
    return `192.168.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const newServer: Server = {
      id: Math.random().toString(36).substr(2, 9),
      name: name || `vps-instance-${Math.floor(Math.random() * 1000)}`,
      os,
      username: username || 'Adm',
      password: password || 'admin',
      ip: generateIp(),
      status: ServerStatus.STARTING,
      createdAt: Date.now(),
      specs: { cpu, ram, storage },
      metrics: { cpu: Array(20).fill(0), ram: Array(20).fill(0) },
      firewall: [],
      tags: ['lab']
    };
    onCreate(newServer);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md transition-all">
      <div className="w-full max-w-xl bg-slate-900/90 border border-slate-700/60 rounded-[32px] shadow-2xl overflow-hidden animate-in fade-in zoom-in duration-300">
        <div className="px-10 py-8 border-b border-slate-800 flex justify-between items-center bg-slate-800/20">
          <div>
            <h2 className="text-2xl font-black text-white tracking-tighter">Provisionar Instância</h2>
            <p className="text-xs text-slate-500 font-bold uppercase tracking-widest mt-1">Virtual Infrastructure Setup</p>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition-all bg-slate-800/50 p-2 rounded-xl">
            <X size={24} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-10 space-y-8">
          <div className="grid grid-cols-2 gap-6">
            <div className="col-span-2">
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Apelido do Servidor</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="ex: prod-web-server-01"
                className="w-full bg-slate-950/50 border border-slate-700 rounded-2xl px-5 py-3 text-white focus:ring-2 focus:ring-blue-500/40 outline-none transition-all placeholder:text-slate-800"
              />
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Usuário SSH</label>
              <div className="relative">
                <User size={16} className="absolute left-4 top-4 text-slate-600" />
                <input
                  type="text"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  className="w-full bg-slate-950/50 border border-slate-700 rounded-2xl pl-12 pr-5 py-3 text-white focus:ring-2 focus:ring-blue-500/40 outline-none transition-all font-bold"
                />
              </div>
            </div>

            <div>
              <label className="block text-[10px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Senha SSH</label>
              <div className="relative">
                <Lock size={16} className="absolute left-4 top-4 text-slate-600" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min. 6 caracteres"
                  className="w-full bg-slate-950/50 border border-slate-700 rounded-2xl pl-12 pr-5 py-3 text-white focus:ring-2 focus:ring-blue-500/40 outline-none transition-all font-bold"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-black text-slate-500 uppercase mb-2 ml-1 tracking-widest">Distribuição do Kernel</label>
            <select
              value={os}
              onChange={(e) => setOs(e.target.value as OS)}
              className="w-full bg-slate-950/50 border border-slate-700 rounded-2xl px-5 py-3 text-white focus:ring-2 focus:ring-blue-500/40 outline-none transition-all cursor-pointer font-bold appearance-none"
            >
              {Object.values(OS).map(val => (
                <option key={val} value={val} className="bg-slate-900">{val}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-3 gap-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-black uppercase tracking-tighter">
                <Cpu size={14} className="text-blue-500" /> Cores
              </div>
              <input
                type="number"
                min="1"
                max="64"
                value={cpu}
                onChange={(e) => setCpu(parseInt(e.target.value))}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-2xl px-4 py-2.5 text-white font-black"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-black uppercase tracking-tighter">
                <Database size={14} className="text-indigo-500" /> RAM (GB)
              </div>
              <input
                type="number"
                min="1"
                max="256"
                value={ram}
                onChange={(e) => setRam(parseInt(e.target.value))}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-2xl px-4 py-2.5 text-white font-black"
              />
            </div>
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-[10px] text-slate-500 font-black uppercase tracking-tighter">
                <HardDrive size={14} className="text-emerald-500" /> Disco
              </div>
              <input
                type="number"
                min="10"
                max="10000"
                value={storage}
                onChange={(e) => setStorage(parseInt(e.target.value))}
                className="w-full bg-slate-950/50 border border-slate-700 rounded-2xl px-4 py-2.5 text-white font-black"
              />
            </div>
          </div>

          <div className="bg-blue-600/5 border border-blue-500/20 rounded-2xl p-6 flex gap-4">
            <div className="bg-blue-600/10 p-2 rounded-xl h-fit">
              <Info size={20} className="text-blue-400 shrink-0" />
            </div>
            <p className="text-xs text-blue-300/80 leading-relaxed font-medium">
              Aviso de Segurança: Os dados de acesso são armazenados localmente na sua sessão de laboratório. <br/>
              <b>Padrão Sugerido:</b> <code className="text-white font-black bg-blue-500/20 px-1 rounded">Adm</code> / <code className="text-white font-black bg-blue-500/20 px-1 rounded">admin</code>
            </p>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-black py-4 rounded-2xl transition-all shadow-2xl shadow-blue-900/30 active:scale-95 text-sm uppercase tracking-widest"
          >
            Confirmar Deployment
          </button>
        </form>
      </div>
    </div>
  );
};

export default CreateServerModal;
