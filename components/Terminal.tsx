
import React, { useState, useRef, useEffect } from 'react';
import { Terminal as TerminalIcon, X, Send, History, Lock, ShieldCheck, AlertCircle } from 'lucide-react';
import { Server, TerminalLine } from '../types';
import { getTerminalResponse } from '../services/geminiService';

interface TerminalProps {
  server: Server;
  onClose: () => void;
}

type AuthState = 'USER' | 'PASS' | 'CONNECTED' | 'FAILED';

const Terminal: React.FC<TerminalProps> = ({ server, onClose }) => {
  const [authState, setAuthState] = useState<AuthState>('USER');
  const [lines, setLines] = useState<TerminalLine[]>([
    { type: 'system', content: `SSH client v2.4 - Initializing connection...` },
    { type: 'system', content: `Connecting to ${server.ip}:22... Connected.` },
    { type: 'auth', content: `login as: ` }
  ]);
  const [input, setInput] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [currentPath, setCurrentPath] = useState('~');
  const [history, setHistory] = useState<string[]>([]);
  const [historyIndex, setHistoryIndex] = useState(-1);
  const [tempUsername, setTempUsername] = useState('');

  const scrollRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [lines]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (authState !== 'CONNECTED') return;
    
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (history.length > 0) {
        const nextIndex = Math.min(historyIndex + 1, history.length - 1);
        setHistoryIndex(nextIndex);
        setInput(history[history.length - 1 - nextIndex]);
      }
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyIndex > 0) {
        const nextIndex = historyIndex - 1;
        setHistoryIndex(nextIndex);
        setInput(history[history.length - 1 - nextIndex]);
      } else {
        setHistoryIndex(-1);
        setInput('');
      }
    }
  };

  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    const val = input.trim();
    
    if (authState === 'USER') {
      if (!val) return;
      setLines(prev => [...prev.slice(0, -1), { type: 'auth', content: `login as: ${val}` }, { type: 'auth', content: `${val}@${server.ip}'s password: ` }]);
      setTempUsername(val);
      setAuthState('PASS');
      setInput('');
    } else if (authState === 'PASS') {
      // Input might be empty for some passwords, so we don't return if !input
      if (tempUsername === server.username && input === server.password) {
        setLines(prev => [
          ...prev.slice(0, -1), 
          { type: 'system', content: `Permission granted (${tempUsername}). Session established.` },
          { type: 'system', content: `Welcome to ${server.os} (CloudSim Kernel 5.15.0-vps)` },
          { type: 'output', content: `Last login: ${new Date(Date.now() - 3600000).toLocaleString()} from 10.0.0.5` }
        ]);
        setAuthState('CONNECTED');
      } else {
        setLines(prev => [
          ...prev.slice(0, -1), 
          { type: 'auth', content: `Access denied.` },
          { type: 'auth', content: `login as: ` }
        ]);
        setAuthState('USER');
      }
      setInput('');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authState !== 'CONNECTED') {
      handleAuth(e);
      return;
    }

    const cmd = input.trim();
    if (!cmd || isProcessing) {
      if (!cmd && !isProcessing) {
        setLines(prev => [...prev, { type: 'command', content: `${server.username}@cloudsim:${currentPath}$ ` }]);
      }
      return;
    }
    
    if (cmd.toLowerCase() === 'clear') {
      setLines([{ type: 'system', content: 'Console buffer cleared.' }]);
      setInput('');
      setHistory(prev => [...prev, cmd]);
      setHistoryIndex(-1);
      return;
    }

    if (cmd.toLowerCase() === 'exit' || cmd.toLowerCase() === 'logout') {
      setLines(prev => [...prev, { type: 'system', content: 'Connection to ' + server.ip + ' closed.' }]);
      setTimeout(onClose, 1000);
      return;
    }

    setLines(prev => [...prev, { type: 'command', content: `${server.username}@cloudsim:${currentPath}$ ${cmd}` }]);
    setHistory(prev => [...prev, cmd]);
    setHistoryIndex(-1);
    setInput('');
    setIsProcessing(true);

    const result = await getTerminalResponse(cmd, server.os, server.username, currentPath, history);

    setLines(prev => [...prev, { type: 'output', content: result.output }]);
    setCurrentPath(result.newPath);
    setIsProcessing(false);
    
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm transition-all duration-300 ease-in-out">
      <div className="w-full max-w-5xl h-[85vh] bg-[#050505] rounded-3xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.7)] border border-slate-800/50 flex flex-col overflow-hidden animate-in fade-in zoom-in duration-300">
        {/* Header bar */}
        <div className="bg-[#0f0f0f] px-6 py-4 flex items-center justify-between border-b border-slate-800/40">
          <div className="flex items-center gap-4">
            <div className="flex gap-2">
              <div className="w-3.5 h-3.5 rounded-full bg-red-500/10 border border-red-500/40 shadow-[0_0_8px_rgba(239,68,68,0.2)]"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-amber-500/10 border border-amber-500/40"></div>
              <div className="w-3.5 h-3.5 rounded-full bg-emerald-500/10 border border-emerald-500/40 shadow-[0_0_8px_rgba(16,185,129,0.2)]"></div>
            </div>
            <div className="h-5 w-px bg-slate-800/60 mx-1"></div>
            <div className="flex items-center gap-2">
              <TerminalIcon size={14} className="text-blue-400" />
              <span className="text-[11px] font-mono font-bold text-slate-400 tracking-wider uppercase">
                SSH: {server.username}@{server.ip}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {authState === 'CONNECTED' ? (
              <div className="flex items-center gap-2 text-[9px] font-black text-emerald-400 bg-emerald-500/5 px-3 py-1.5 rounded-full border border-emerald-500/10 tracking-widest">
                <ShieldCheck size={10} /> SESSION_ENCRYPTED
              </div>
            ) : (
              <div className="flex items-center gap-2 text-[9px] font-black text-amber-400 bg-amber-500/5 px-3 py-1.5 rounded-full border border-amber-500/10 tracking-widest">
                <Lock size={10} /> AUTH_REQUIRED
              </div>
            )}
            <button onClick={onClose} className="text-slate-500 hover:text-white transition-all p-1.5 hover:bg-slate-800/50 rounded-lg">
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Console view */}
        <div 
          ref={scrollRef}
          className="flex-1 overflow-y-auto p-10 font-mono text-[14px] leading-relaxed space-y-1 bg-black/20 selection:bg-blue-500/30"
          onClick={() => inputRef.current?.focus()}
        >
          {lines.map((line, idx) => (
            <div key={idx} className={`
              whitespace-pre-wrap break-words
              ${line.type === 'command' ? 'text-white font-bold pt-3 pb-1' : ''}
              ${line.type === 'output' ? 'text-slate-400 pl-1' : ''}
              ${line.type === 'system' ? 'text-blue-500/90 font-bold italic py-1 border-l-2 border-blue-500/20 pl-4 my-2' : ''}
              ${line.type === 'auth' ? 'text-emerald-500 font-bold tracking-tight' : ''}
            `}>
              {line.content}
            </div>
          ))}
          {isProcessing && (
            <div className="flex items-center gap-3 text-blue-500/80 py-4 font-bold text-xs tracking-widest">
              <div className="flex gap-1">
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-bounce"></span>
              </div>
              VIRTUALIZING_SHELL_COMMAND...
            </div>
          )}
        </div>

        {/* Input prompt */}
        <form onSubmit={handleSubmit} className="px-10 py-6 bg-[#030303] border-t border-slate-900/50 flex items-center gap-4 group">
          {authState === 'CONNECTED' && (
            <div className="flex items-center gap-2 font-mono text-sm shrink-0">
               <span className="text-emerald-500 font-black">{server.username}</span>
               <span className="text-slate-600">@</span>
               <span className="text-blue-500 font-black">cloudsim</span>
               <span className="text-slate-600">:</span>
               <span className="text-sky-400 font-bold">{currentPath}</span>
               <span className="text-slate-600 font-black">$</span>
            </div>
          )}
          {authState === 'PASS' && (
            <span className="text-emerald-500 font-bold shrink-0">{tempUsername}@${server.ip}'s password: </span>
          )}
          {authState === 'USER' && (
            <span className="text-emerald-500 font-bold shrink-0">login as: </span>
          )}
          <input
            ref={inputRef}
            type={authState === 'PASS' ? 'password' : 'text'}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={isProcessing}
            autoFocus
            autoComplete="off"
            spellCheck="false"
            className="flex-1 bg-transparent border-none outline-none text-slate-100 font-mono text-sm placeholder:text-slate-800 caret-blue-500"
            placeholder={isProcessing ? "" : "..."}
          />
          <div className="flex items-center gap-4 text-slate-700">
             <div className="flex items-center gap-1.5 bg-slate-900/80 px-2 py-1 rounded-md border border-slate-800/60 shadow-inner">
                <History size={12} />
                <span className="text-[8px] font-black tracking-widest uppercase">TTY_01</span>
             </div>
             <button type="submit" disabled={isProcessing} className={`${input.trim() ? "text-blue-500" : "text-slate-800"} hover:text-blue-400 transition-colors`}>
               <Send size={18} />
             </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Terminal;
