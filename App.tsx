import React, { useState, useEffect, useRef } from 'react';
import { Mic, MicOff, Phone, PhoneOff, Server, Calendar, Activity, AlertCircle, Building, Wifi, Radio } from 'lucide-react';
import { useGeminiLive } from './hooks/useGeminiLive';
import Visualizer from './components/Visualizer';
import { ActionLog, ConnectionState } from './types';

const App: React.FC = () => {
  const [logs, setLogs] = useState<ActionLog[]>([]);
  const logsEndRef = useRef<HTMLDivElement>(null);

  const handleAction = (action: ActionLog) => {
    setLogs(prev => [...prev, action]);
  };

  const { connect, disconnect, connectionState, isTalking, volume } = useGeminiLive({ onAction: handleAction });

  // Auto-scroll logs
  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  const isActive = connectionState === ConnectionState.CONNECTED;

  const handleToggleConnection = () => {
    if (isActive) {
      disconnect();
    } else {
      connect();
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white flex flex-col items-center p-4 md:p-8">
      
      {/* Header */}
      <header className="w-full max-w-5xl flex justify-between items-center mb-8 border-b border-slate-700 pb-4">
        <div className="flex items-center gap-3">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Building className="w-6 h-6 text-white" />
          </div>
          <div>
            <h1 className="text-xl font-bold tracking-tight">Riyadah Virtual Assistant</h1>
            <p className="text-slate-400 text-sm">Infrastructure • Solutions • Supply</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs md:text-sm text-slate-400">
           <span className={`w-2 h-2 rounded-full ${isActive ? 'bg-green-500 animate-pulse' : 'bg-red-500'}`}></span>
           {connectionState}
        </div>
      </header>

      {/* Main Content Grid */}
      <main className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-3 gap-6 flex-grow">
        
        {/* Left Column: Assistant Interface */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* Visualizer Card */}
          <div className="bg-slate-800 rounded-2xl p-6 border border-slate-700 shadow-xl flex-grow flex flex-col items-center justify-center min-h-[300px] relative overflow-hidden">
            {/* Background Decor */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
                <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500 rounded-full blur-3xl"></div>
                <div className="absolute bottom-10 right-10 w-32 h-32 bg-purple-500 rounded-full blur-3xl"></div>
            </div>

            <div className="w-full h-48 md:h-64 z-10">
              <Visualizer isActive={isActive} volume={volume} isAgentTalking={isTalking} />
            </div>

            <div className="mt-6 z-10 text-center">
              <h2 className="text-2xl font-semibold mb-2">
                {isActive 
                  ? (isTalking ? "Speaking..." : "Listening...") 
                  : "Ready to assist"}
              </h2>
              <p className="text-slate-400 max-w-md mx-auto">
                {isActive 
                  ? "Ask about UPS maintenance, Rentals, Indoor Navigation, or Support." 
                  : "Connect to start a voice session with our AI agent."}
              </p>
            </div>
          </div>

          {/* Controls */}
          <div className="flex justify-center gap-4">
             <button
                onClick={handleToggleConnection}
                className={`flex items-center gap-3 px-8 py-4 rounded-full font-semibold text-lg transition-all transform hover:scale-105 shadow-lg ${
                  isActive 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-blue-600 hover:bg-blue-700 text-white'
                }`}
             >
                {isActive ? <PhoneOff className="w-6 h-6" /> : <Phone className="w-6 h-6" />}
                {isActive ? 'End Session' : 'Start Conversation'}
             </button>
          </div>

        </div>

        {/* Right Column: Live Actions & Status */}
        <div className="bg-slate-800 rounded-2xl border border-slate-700 shadow-xl flex flex-col overflow-hidden h-[500px] lg:h-auto">
          <div className="p-4 bg-slate-800/50 border-b border-slate-700 flex justify-between items-center">
            <h3 className="font-semibold flex items-center gap-2">
              <Activity className="w-4 h-4 text-blue-400" />
              Live Actions
            </h3>
            <span className="text-xs text-slate-500 bg-slate-900 px-2 py-1 rounded-full">{logs.length} events</span>
          </div>

          <div className="flex-grow overflow-y-auto p-4 space-y-4 scrollbar-hide">
             {logs.length === 0 && (
               <div className="text-center text-slate-500 mt-10">
                 <Server className="w-12 h-12 mx-auto mb-2 opacity-20" />
                 <p className="text-sm">No actions recorded yet.</p>
                 <p className="text-xs mt-2">Try asking to "Book a meeting" or "Log a ticket".</p>
               </div>
             )}

             {logs.map((log) => (
               <div key={log.id} className="bg-slate-700/50 rounded-lg p-3 border border-slate-600 animate-in fade-in slide-in-from-bottom-4">
                 <div className="flex items-start gap-3">
                    <div className={`mt-1 p-1.5 rounded-md ${
                      log.type === 'booking' ? 'bg-green-500/20 text-green-400' :
                      log.type === 'ticket' ? 'bg-orange-500/20 text-orange-400' :
                      'bg-blue-500/20 text-blue-400'
                    }`}>
                      {log.type === 'booking' && <Calendar className="w-4 h-4" />}
                      {log.type === 'ticket' && <AlertCircle className="w-4 h-4" />}
                      {log.type === 'info' && <Radio className="w-4 h-4" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-medium text-white">{log.title}</h4>
                      <p className="text-xs text-slate-300 mt-0.5">{log.message}</p>
                      <p className="text-[10px] text-slate-500 mt-2 text-right">
                        {log.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                 </div>
               </div>
             ))}
             <div ref={logsEndRef} />
          </div>
        </div>

      </main>

      {/* Footer Info */}
      <footer className="w-full max-w-5xl mt-8 pt-4 border-t border-slate-800 text-center md:text-left flex flex-col md:flex-row justify-between text-slate-500 text-sm">
        <p>© 2025 Riyadah Co. Ltd. All rights reserved.</p>
        <div className="flex gap-4 justify-center md:justify-end mt-2 md:mt-0">
          <span>Hotline: 155-155-3285</span>
          <span>Cairo, Egypt</span>
        </div>
      </footer>

    </div>
  );
};

export default App;