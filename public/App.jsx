import React, { useState, useEffect, useRef, useMemo } from 'react';
import { 
  Clock, 
  Plus, 
  Trash2, 
  Bell, 
  BellOff, 
  X, 
  Volume2, 
  VolumeX, 
  Moon, 
  Sun,
  Timer,
  Settings,
  ChevronRight,
  AlarmClock
} from 'lucide-react';

/**
 * Modern Alarm Clock Application
 * Features:
 * - Real-time Digital Clock
 * - Add/Delete/Toggle Alarms
 * - Snooze Functionality (9 minutes)
 * - Custom Labels
 * - Sound Alerts (Web Audio API)
 * - Responsive Modern UI
 */

const App = () => {
  const [time, setTime] = useState(new Date());
  const [alarms, setAlarms] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [ringingAlarm, setRingingAlarm] = useState(null);
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  
  // Form State for new alarm
  const [newAlarmTime, setNewAlarmTime] = useState("07:00");
  const [newAlarmLabel, setNewAlarmLabel] = useState("");

  const audioContextRef = useRef(null);
  const oscillatorRef = useRef(null);

  // Update clock every second
  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Check for ringing alarms
  useEffect(() => {
    const currentHM = time.toLocaleTimeString('en-GB', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });

    const triggered = alarms.find(alarm => 
      alarm.isActive && 
      alarm.time === currentHM && 
      time.getSeconds() === 0 &&
      !ringingAlarm
    );

    if (triggered) {
      setRingingAlarm(triggered);
      startAlarmSound();
    }
  }, [time, alarms, ringingAlarm]);

  // Sound logic using Web Audio API to avoid external asset dependencies
  const startAlarmSound = () => {
    if (isMuted) return;
    try {
      if (!audioContextRef.current) {
        audioContextRef.current = new (window.AudioContext || window.webkitAudioContext)();
      }
      
      const ctx = audioContextRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'square';
      osc.frequency.setValueAtTime(440, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.1);
      
      gain.gain.setValueAtTime(0.1, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 0.5);
      
      // Loop the beep
      oscillatorRef.current = setInterval(() => {
        const o = ctx.createOscillator();
        const g = ctx.createGain();
        o.type = 'square';
        o.frequency.setValueAtTime(440, ctx.currentTime);
        g.gain.setValueAtTime(0.1, ctx.currentTime);
        g.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.5);
        o.connect(g);
        g.connect(ctx.destination);
        o.start();
        o.stop(ctx.currentTime + 0.5);
      }, 1000);
    } catch (e) {
      console.error("Audio failed", e);
    }
  };

  const stopAlarmSound = () => {
    if (oscillatorRef.current) {
      clearInterval(oscillatorRef.current);
      oscillatorRef.current = null;
    }
  };

  const addAlarm = () => {
    const alarm = {
      id: Date.now(),
      time: newAlarmTime,
      label: newAlarmLabel || "Alarm",
      isActive: true,
      createdAt: new Date()
    };
    setAlarms(prev => [...prev, alarm].sort((a, b) => a.time.localeCompare(b.time)));
    setIsModalOpen(false);
    setNewAlarmLabel("");
  };

  const deleteAlarm = (id) => {
    setAlarms(prev => prev.filter(a => a.id !== id));
  };

  const toggleAlarm = (id) => {
    setAlarms(prev => prev.map(a => 
      a.id === id ? { ...a, isActive: !a.isActive } : a
    ));
  };

  const dismissAlarm = () => {
    stopAlarmSound();
    setRingingAlarm(null);
  };

  const snoozeAlarm = () => {
    stopAlarmSound();
    const snoozeTime = new Date(time.getTime() + 9 * 60000);
    const snoozeHM = snoozeTime.toLocaleTimeString('en-GB', { 
      hour: '2-digit', 
      minute: '2-digit',
      hour12: false 
    });
    
    const snoozedAlarm = {
      ...ringingAlarm,
      id: Date.now(),
      time: snoozeHM,
      label: `Snooze: ${ringingAlarm.label}`,
      isActive: true
    };
    
    setAlarms(prev => [...prev, snoozedAlarm]);
    setRingingAlarm(null);
  };

  const formattedTime = time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  const seconds = time.getSeconds().toString().padStart(2, '0');
  const dateString = time.toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });

  return (
    <div className={`min-h-screen transition-colors duration-500 flex items-center justify-center p-4 font-sans ${isDarkMode ? 'bg-slate-950 text-white' : 'bg-slate-50 text-slate-900'}`}>
      
      {/* Background Glows */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className={`absolute -top-24 -left-24 w-96 h-96 rounded-full blur-[120px] opacity-20 ${isDarkMode ? 'bg-blue-600' : 'bg-blue-400'}`}></div>
        <div className={`absolute -bottom-24 -right-24 w-96 h-96 rounded-full blur-[120px] opacity-20 ${isDarkMode ? 'bg-purple-600' : 'bg-purple-400'}`}></div>
      </div>

      <div className="relative w-full max-w-md z-10">
        
        {/* Header */}
        <div className="flex justify-between items-center mb-8 px-2">
          <div className="flex items-center gap-2">
            <AlarmClock className="w-6 h-6 text-blue-500" />
            <h1 className="text-xl font-bold tracking-tight">FocusTime</h1>
          </div>
          <div className="flex gap-3">
            <button 
              onClick={() => setIsMuted(!isMuted)}
              className={`p-2 rounded-full transition-all ${isDarkMode ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}
            >
              {isMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
            </button>
            <button 
              onClick={() => setIsDarkMode(!isDarkMode)}
              className={`p-2 rounded-full transition-all ${isDarkMode ? 'hover:bg-white/10' : 'hover:bg-black/5'}`}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
          </div>
        </div>

        {/* Big Clock Display */}
        <div className={`mb-10 p-10 rounded-[3rem] text-center border transition-all duration-500 ${isDarkMode ? 'bg-white/5 border-white/10 backdrop-blur-xl shadow-2xl' : 'bg-white border-slate-200 shadow-xl'}`}>
          <div className="text-sm font-medium opacity-50 mb-2 uppercase tracking-widest">{dateString}</div>
          <div className="flex items-baseline justify-center gap-2">
            <span className="text-7xl font-light tracking-tighter tabular-nums">
              {formattedTime}
            </span>
            <span className="text-2xl font-light opacity-40 tabular-nums">
              {seconds}
            </span>
          </div>
        </div>

        {/* Alarms Section */}
        <div className="space-y-4">
          <div className="flex justify-between items-center px-2">
            <h2 className="text-lg font-semibold">Your Alarms</h2>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="flex items-center gap-1 text-sm font-medium text-blue-500 hover:text-blue-400 transition-colors"
            >
              <Plus size={18} />
              Add New
            </button>
          </div>

          <div className="space-y-3 max-h-[40vh] overflow-y-auto pr-1 custom-scrollbar">
            {alarms.length === 0 ? (
              <div className={`p-8 text-center rounded-3xl border border-dashed ${isDarkMode ? 'border-white/10 text-white/30' : 'border-slate-300 text-slate-400'}`}>
                <BellOff className="w-8 h-8 mx-auto mb-2 opacity-20" />
                <p>No alarms set</p>
              </div>
            ) : (
              alarms.map(alarm => (
                <div 
                  key={alarm.id}
                  className={`group relative flex items-center justify-between p-5 rounded-3xl border transition-all ${
                    alarm.isActive 
                      ? (isDarkMode ? 'bg-white/10 border-white/10' : 'bg-white border-slate-200 shadow-sm') 
                      : (isDarkMode ? 'bg-white/5 border-transparent opacity-50' : 'bg-slate-100 border-transparent opacity-60')
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="text-2xl font-medium tracking-tight tabular-nums">
                      {alarm.time}
                    </span>
                    <span className="text-xs font-medium opacity-60 uppercase tracking-wide">
                      {alarm.label}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-3">
                    <button 
                      onClick={() => toggleAlarm(alarm.id)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${alarm.isActive ? 'bg-blue-600' : 'bg-slate-400'}`}
                    >
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${alarm.isActive ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                    <button 
                      onClick={() => deleteAlarm(alarm.id)}
                      className="p-2 text-red-400 opacity-0 group-hover:opacity-100 transition-opacity hover:bg-red-400/10 rounded-full"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Create Alarm Modal */}
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <div className={`w-full max-w-sm rounded-[2.5rem] p-8 shadow-2xl ${isDarkMode ? 'bg-slate-900 border border-white/10' : 'bg-white'}`}>
              <div className="flex justify-between items-center mb-6">
                <h3 className="text-xl font-bold">Set Alarm</h3>
                <button onClick={() => setIsModalOpen(false)} className="p-2 hover:bg-white/10 rounded-full"><X size={20}/></button>
              </div>
              
              <div className="space-y-6">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Time</label>
                  <input 
                    type="time" 
                    value={newAlarmTime}
                    onChange={(e) => setNewAlarmTime(e.target.value)}
                    className={`w-full text-4xl p-4 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none tabular-nums ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}
                  />
                </div>
                
                <div>
                  <label className="block text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Label</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Wake up, Gym"
                    value={newAlarmLabel}
                    onChange={(e) => setNewAlarmLabel(e.target.value)}
                    className={`w-full p-4 rounded-2xl border-none focus:ring-2 focus:ring-blue-500 outline-none ${isDarkMode ? 'bg-white/5' : 'bg-slate-100'}`}
                  />
                </div>

                <button 
                  onClick={addAlarm}
                  className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-2xl transition-all shadow-lg shadow-blue-600/20"
                >
                  Save Alarm
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Triggered Alarm Overlay */}
        {ringingAlarm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-blue-600 animate-pulse-slow">
            <div className="text-center text-white max-w-sm w-full">
              <div className="mb-8 flex justify-center">
                <div className="relative">
                  <Bell className="w-24 h-24 animate-bounce" />
                  <div className="absolute inset-0 bg-white/20 rounded-full blur-2xl animate-ping"></div>
                </div>
              </div>
              
              <h2 className="text-6xl font-black mb-2 tracking-tighter tabular-nums">
                {ringingAlarm.time}
              </h2>
              <p className="text-xl font-medium opacity-80 mb-12 uppercase tracking-[0.2em]">
                {ringingAlarm.label}
              </p>

              <div className="grid grid-cols-1 gap-4">
                <button 
                  onClick={dismissAlarm}
                  className="w-full py-6 bg-white text-blue-600 font-black rounded-3xl text-xl shadow-2xl hover:scale-[1.02] active:scale-95 transition-all"
                >
                  STOP
                </button>
                <button 
                  onClick={snoozeAlarm}
                  className="w-full py-4 bg-blue-700/50 text-white font-bold rounded-3xl border border-white/20 backdrop-blur-sm hover:bg-blue-700/70 transition-all"
                >
                  SNOOZE (9m)
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes pulse-slow {
          0%, 100% { background-color: rgb(37 99 235); }
          50% { background-color: rgb(29 78 216); }
        }
        .animate-pulse-slow {
          animation: pulse-slow 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }
        .custom-scrollbar::-webkit-scrollbar {
          width: 4px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: rgba(155, 155, 155, 0.2);
          border-radius: 10px;
        }
      `}</style>
    </div>
  );
};

export default App;