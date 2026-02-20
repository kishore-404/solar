import React, { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence, useAnimation } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Sun, Cloud, Wind, Zap, Battery, Activity, 
  AlertTriangle, Gauge, Terminal, ShieldCheck, Power, Cpu,
  Settings2, Maximize
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// ============================================================================
// CSS INJECTION: SHADERS, GRID, & CUSTOM SCROLLBARS
// ============================================================================
const SimulationStyles = () => (
  <style>{`
    .solar-grid {
      background-image: 
        linear-gradient(to right, rgba(245, 158, 11, 0.05) 1px, transparent 1px),
        linear-gradient(to bottom, rgba(245, 158, 11, 0.05) 1px, transparent 1px);
      background-size: 50px 50px;
    }
    .panel-texture {
      background: linear-gradient(135deg, #0f172a 25%, #1e293b 25%, #1e293b 50%, #0f172a 50%, #0f172a 75%, #1e293b 75%, #1e293b 100%);
      background-size: 20px 20px;
      border: 4px solid #cbd5e1;
      box-shadow: inset 0 0 20px rgba(0,0,0,0.8);
    }
    .hide-scrollbar::-webkit-scrollbar { display: none; }
    .hide-scrollbar { -ms-overflow-style: none; scrollbar-width: none; }
    input[type=range] {
      -webkit-appearance: none;
      background: transparent;
    }
    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none;
      height: 20px;
      width: 20px;
      border-radius: 50%;
      background: #f59e0b;
      cursor: pointer;
      margin-top: -8px;
      box-shadow: 0 0 10px #f59e0b;
    }
    input[type=range]::-webkit-slider-runnable-track {
      width: 100%;
      height: 4px;
      cursor: pointer;
      background: rgba(255, 255, 255, 0.2);
      border-radius: 2px;
    }
  `}</style>
);

// ============================================================================
// PARTICLE ENGINE: SOLAR PHOTONS
// ============================================================================
const Photon = ({ startX, startY, endX, endY, color, onComplete }) => {
  return (
    <motion.div
      initial={{ x: startX, y: startY, opacity: 1, scale: 0.5 }}
      animate={{ x: endX, y: endY, opacity: 0, scale: 1.5 }}
      transition={{ duration: 0.8, ease: "linear" }}
      onAnimationComplete={onComplete}
      className={cn("absolute w-2 h-2 rounded-full z-[40] pointer-events-none shadow-[0_0_10px_currentColor]", color)}
      style={{ transform: 'translate(-50%, -50%)' }}
    />
  );
};

// ============================================================================
// MAIN SIMULATION ENGINE
// ============================================================================
export default function Simulation() {
  const navigate = useNavigate();

  // --- ENGINE STATE ---
  const [gameState, setGameState] = useState('MENU'); // MENU, PLAYING, GAMEOVER
  const [time, setTime] = useState(6); // 6:00 AM to 18:00 PM
  const [day, setDay] = useState(1);
  
  // --- METRICS ---
  const [totalEnergy, setTotalEnergy] = useState(0); // Watt-hours
  const [currentPower, setCurrentPower] = useState(0); // Watts
  const [efficiency, setEfficiency] = useState(0); // %
  const [panelHealth, setPanelHealth] = useState(100);
  
  // --- KINEMATICS & TRACKING ---
  const [sunAzimuth, setSunAzimuth] = useState(0); // 0 to 180 deg
  const [sunElevation, setSunElevation] = useState(0); // 0 to 90 deg
  const [panelAzimuth, setPanelAzimuth] = useState(90);
  const [panelElevation, setPanelElevation] = useState(0);
  const [isAutoTrack, setIsAutoTrack] = useState(false);
  
  // --- WEATHER SYSTEM ---
  const [weather, setWeather] = useState('CLEAR'); // CLEAR, CLOUDY, STORM
  const [windSpeed, setWindSpeed] = useState(5); // km/h
  const [cloudCover, setCloudCover] = useState(0); // %

  // --- FX ---
  const [photons, setPhotons] = useState([]);
  const [logs, setLogs] = useState([]);
  
  const arenaRef = useRef(null);
  const screenShake = useAnimation();

  // --- LOGGING UTILITY ---
  const addLog = useCallback((msg, type = "info") => {
    setLogs(prev => {
      const newLogs = [...prev, { id: Date.now() + Math.random(), msg, type }];
      return newLogs.length > 8 ? newLogs.slice(1) : newLogs;
    });
  }, []);

  // --- INITIALIZATION ---
  const startGame = () => {
    setGameState('PLAYING');
    setTime(6);
    setDay(1);
    setTotalEnergy(0);
    setCurrentPower(0);
    setPanelHealth(100);
    setPanelAzimuth(90);
    setPanelElevation(0);
    setIsAutoTrack(false);
    setWeather('CLEAR');
    setWindSpeed(5);
    setLogs([]);
    addLog("SYSTEM BOOT: ESP32 DUAL-AXIS TRACKER ONLINE", "success");
    addLog("WARNING: MONITOR WEATHER CONDITIONS CAREFULLY", "warning");
  };

  // --- CORE PHYSICS & GAME LOOP ---
  useEffect(() => {
    if (gameState !== 'PLAYING') return;

    const tick = setInterval(() => {
      // 1. Advance Time (6:00 to 18:00)
      setTime(prev => {
        let next = prev + 0.05; // Time speed
        if (next >= 18) {
          setDay(d => d + 1);
          addLog(`DAY ${day + 1} COMMENCED`, "system");
          return 6; // Reset to 6 AM
        }
        return next;
      });

      // 2. Calculate Sun Position mathematically
      // Time: 6 to 18 -> Progress: 0 to 1
      const progress = (time - 6) / 12;
      const calcSunAzimuth = progress * 180; // 0 to 180 degrees
      // Elevation is an arc: 0 at dawn, 90 at noon (progress=0.5), 0 at dusk
      const calcSunElevation = Math.sin(progress * Math.PI) * 90;
      
      setSunAzimuth(calcSunAzimuth);
      setSunElevation(calcSunElevation);

      // 3. Dynamic Weather Engine
      if (Math.random() < 0.02) { // 2% chance per tick to change weather
        const roll = Math.random();
        if (roll > 0.85) {
          setWeather('STORM');
          setWindSpeed(Math.floor(Math.random() * 50) + 60); // 60-110 km/h
          setCloudCover(80);
          addLog("SEVERE GALE DETECTED! STOW PANEL (ELEVATION: 0)!", "error");
        } else if (roll > 0.5) {
          setWeather('CLOUDY');
          setWindSpeed(Math.floor(Math.random() * 20) + 15);
          setCloudCover(Math.floor(Math.random() * 40) + 30);
        } else {
          setWeather('CLEAR');
          setWindSpeed(Math.floor(Math.random() * 10) + 5);
          setCloudCover(Math.floor(Math.random() * 10));
        }
      }

      // 4. Auto-Tracker Logic (ESP32 Simulation)
      let currentPanAz = panelAzimuth;
      let currentPanEl = panelElevation;

      if (isAutoTrack) {
        // Smoothly interpolate panel to sun position
        if (weather === 'STORM') {
          // Auto-Stow safety protocol
          currentPanEl = currentPanEl * 0.8; // Flatten out to 0
          if (currentPanEl < 5 && panelElevation >= 5) addLog("AUTO-STOW PROTOCOL ENGAGED", "system");
        } else {
          currentPanAz += (calcSunAzimuth - currentPanAz) * 0.1;
          currentPanEl += (calcSunElevation - currentPanEl) * 0.1;
        }
        setPanelAzimuth(currentPanAz);
        setPanelElevation(currentPanEl);
      }

      // 5. Physics: Calculate Efficiency & Power Output
      // Calculate alignment error
      const azError = Math.abs(calcSunAzimuth - currentPanAz);
      const elError = Math.abs(calcSunElevation - currentPanEl);
      
      // Base efficiency based on alignment (max 100%)
      let alignEfficiency = Math.max(0, 100 - (azError * 0.6) - (elError * 1.2));
      
      // Weather penalties
      if (weather === 'CLOUDY') alignEfficiency *= 0.6;
      if (weather === 'STORM') alignEfficiency *= 0.2;
      
      // Max raw power possible based on sun elevation (higher sun = more power)
      const maxRawPower = (calcSunElevation / 90) * 500; // 500W Max Panel
      
      const actualPower = (alignEfficiency / 100) * maxRawPower;
      
      setEfficiency(alignEfficiency);
      setCurrentPower(actualPower);
      setTotalEnergy(prev => prev + (actualPower / 3600)); // Simulate Watt-Hours

      // 6. Hazard Logic: Damage from Wind
      if (weather === 'STORM' && currentPanEl > 15) {
        setPanelHealth(h => {
          const newH = h - 2;
          if (newH <= 0) handleGameOver();
          return newH;
        });
        screenShake.start({ x: [-5, 5, -5, 5, 0], y: [-2, 2, -2, 2, 0], transition: { duration: 0.2 } });
      }

      // 7. Photon VFX (If generating power)
      if (actualPower > 50 && Math.random() > 0.5) {
        const rect = arenaRef.current?.getBoundingClientRect();
        if (rect) {
          // Sun position on screen (approximate based on Azimuth 0-180 mapping to 10% to 90% width)
          const sunX = (calcSunAzimuth / 180) * rect.width;
          const sunY = (1 - (calcSunElevation / 90)) * (rect.height / 2); 
          
          // Panel is in center
          const panX = rect.width / 2;
          const panY = rect.height / 2 + 50;

          setPhotons(p => [...p, { id: Date.now(), sx: sunX, sy: sunY, ex: panX + (Math.random()*40-20), ey: panY + (Math.random()*40-20), color: 'bg-amber-400' }]);
        }
      }

    }, 200); // 5 FPS game loop

    return () => clearInterval(tick);
  }, [gameState, time, weather, isAutoTrack, panelAzimuth, panelElevation, screenShake, addLog]);

  const handleGameOver = () => {
    setGameState('GAMEOVER');
    setIsAutoTrack(false);
    addLog("CATASTROPHIC STRUCTURAL FAILURE DUE TO WIND SHEAR", "error");
    screenShake.start({ x: [-20, 20, -20, 20, 0], transition: { duration: 0.5 } });
  };

  // --- RENDER HELPERS ---
  const formatTime = (t) => {
    const h = Math.floor(t);
    const m = Math.floor((t % 1) * 60).toString().padStart(2, '0');
    return `${h.toString().padStart(2, '0')}:${m}`;
  };

  // Calculate sun position for UI rendering
  const sunX = `${(sunAzimuth / 180) * 80 + 10}%`; // 10% to 90%
  const sunY = `${80 - (sunElevation / 90) * 60}%`; // Arcs upwards

  return (
    <div className="min-h-screen bg-[#020617] text-white flex flex-col font-sans selection:bg-amber-500 relative overflow-hidden">
      <SimulationStyles />

      {/* --- TOP NAVIGATION & HUD --- */}
      <header className="relative z-50 bg-[#040a18]/90 backdrop-blur-md border-b border-amber-500/30 px-6 py-4 shadow-[0_0_30px_rgba(245,158,11,0.1)]">
        <div className="max-w-[1800px] mx-auto flex flex-col md:flex-row justify-between items-center gap-4">
          
          <div className="flex items-center gap-6">
            <button onClick={() => navigate('/about')} className="text-slate-400 hover:text-amber-400 transition-colors">
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-500/10 border border-amber-500/30 rounded-lg flex items-center justify-center">
                <Sun className="w-5 h-5 text-amber-400" />
              </div>
              <div>
                <h1 className="text-xl font-black uppercase tracking-widest text-white">Heliostat Command</h1>
                <p className="font-mono text-[10px] text-amber-500 uppercase tracking-[0.2em]">Solar Tracking Sandbox</p>
              </div>
            </div>
          </div>

          <div className="flex gap-4 sm:gap-8 bg-black/50 border border-white/5 rounded-xl px-6 py-2">
            <div className="flex flex-col items-center justify-center w-20">
              <span className="font-mono text-[10px] text-slate-400 uppercase flex items-center gap-1">Output</span>
              <span className="font-mono text-xl text-amber-400 font-bold">{Math.floor(currentPower)}W</span>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="flex flex-col items-center justify-center w-24">
              <span className="font-mono text-[10px] text-slate-400 uppercase flex items-center gap-1">Yield</span>
              <span className="font-mono text-xl text-white font-bold">{Math.floor(totalEnergy)}Wh</span>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div className="flex flex-col items-center justify-center w-20">
              <span className="font-mono text-[10px] text-slate-400 uppercase flex items-center gap-1">Integrity</span>
              <span className={cn("font-mono text-xl font-bold", panelHealth < 40 ? "text-red-500 animate-pulse" : "text-emerald-400")}>{Math.floor(panelHealth)}%</span>
            </div>
          </div>

        </div>
      </header>

      {/* --- MAIN LAYOUT --- */}
      <div className="flex-1 w-full max-w-[1800px] mx-auto p-4 md:p-6 flex flex-col lg:flex-row gap-6 relative z-10">
        
        {/* LEFT: THE INTERACTIVE 3D ARENA */}
        <motion.main 
          ref={arenaRef}
          animate={screenShake}
          className="flex-1 relative bg-[#040814] border border-amber-900/40 rounded-3xl overflow-hidden shadow-2xl solar-grid flex flex-col items-center justify-center perspective-[1000px]"
          style={{ minHeight: '60vh' }}
        >
          {/* Weather Overlays */}
          {weather === 'STORM' && <div className="absolute inset-0 bg-slate-900/60 z-10 animate-pulse mix-blend-overlay" />}
          {weather === 'CLOUDY' && <div className="absolute inset-0 bg-slate-800/40 z-10 mix-blend-overlay" />}
          
          {/* Time & Weather Indicator in Arena */}
          <div className="absolute top-6 left-6 z-30 flex items-center gap-4">
            <div className="bg-black/60 backdrop-blur-md border border-white/10 px-4 py-2 rounded-xl flex items-center gap-3">
              <span className="text-2xl font-black font-mono text-white tracking-widest">{formatTime(time)}</span>
              <span className="text-[10px] font-mono text-amber-500 uppercase">DAY {day}</span>
            </div>
            
            <div className={cn("bg-black/60 backdrop-blur-md border px-4 py-2 rounded-xl flex items-center gap-2", 
              weather === 'STORM' ? "border-red-500/50" : "border-white/10"
            )}>
              {weather === 'CLEAR' && <Sun className="w-5 h-5 text-amber-400" />}
              {weather === 'CLOUDY' && <Cloud className="w-5 h-5 text-slate-400" />}
              {weather === 'STORM' && <Wind className="w-5 h-5 text-red-400 animate-bounce" />}
              <div className="flex flex-col">
                <span className="text-[10px] font-mono text-slate-400 uppercase">Wind Spd</span>
                <span className={cn("text-xs font-bold font-mono", weather === 'STORM' ? "text-red-400" : "text-white")}>{windSpeed} km/h</span>
              </div>
            </div>
          </div>

          {/* Menus */}
          <AnimatePresence>
            {gameState !== 'PLAYING' && (
              <motion.div 
                initial={{ opacity: 0, backdropFilter: "blur(0px)" }} animate={{ opacity: 1, backdropFilter: "blur(12px)" }} exit={{ opacity: 0, backdropFilter: "blur(0px)" }}
                className="absolute inset-0 z-[200] flex flex-col items-center justify-center bg-black/70"
              >
                <div className="bg-slate-900/80 border border-amber-500/30 p-8 md:p-12 rounded-3xl max-w-2xl text-center shadow-[0_0_50px_rgba(245,158,11,0.2)]">
                  {gameState === 'MENU' && <Power className="w-16 h-16 text-amber-500 mx-auto mb-6" />}
                  {gameState === 'GAMEOVER' && <AlertTriangle className="w-16 h-16 text-red-500 mx-auto mb-6" />}
                  
                  <h2 className="text-4xl md:text-5xl font-black uppercase tracking-tighter text-white mb-4">
                    {gameState === 'MENU' ? 'System Calibrated' : 'Structural Failure'}
                  </h2>
                  
                  <p className="text-slate-400 text-sm leading-relaxed mb-8">
                    {gameState === 'MENU' 
                      ? "Control the dual-axis tracker using the sliders to follow the sun. If high winds occur, you MUST drop the elevation to 0 (Stow Mode) or the panel will take damage."
                      : `Total Yield: ${Math.floor(totalEnergy)}Wh | Days Survived: ${day}`
                    }
                  </p>

                  <button 
                    onClick={startGame} 
                    className="w-full relative px-8 py-4 bg-amber-500 text-slate-950 font-bold uppercase tracking-widest rounded-xl hover:bg-amber-400 transition-all shadow-[0_0_20px_rgba(245,158,11,0.4)]"
                  >
                    {gameState === 'MENU' ? 'Engage Telemetry' : 'System Reboot'}
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* THE SUN */}
          <motion.div 
            className="absolute w-24 h-24 rounded-full bg-gradient-to-br from-yellow-200 to-orange-500 flex items-center justify-center z-20 shadow-[0_0_100px_rgba(245,158,11,0.8)]"
            style={{ left: sunX, top: sunY, transform: 'translate(-50%, -50%)' }}
          >
            <div className="w-[200%] h-[200%] rounded-full bg-amber-500/20 blur-xl animate-pulse" />
          </motion.div>

          {/* THE 3D SOLAR PANEL AVATAR */}
          <div className="relative z-30" style={{ transformStyle: 'preserve-3d', perspective: '1000px', marginTop: '100px' }}>
            {/* The structural pole */}
            <div className="absolute top-1/2 left-1/2 w-4 h-32 bg-slate-700 transform -translate-x-1/2 rounded-b-lg shadow-2xl" />
            
            {/* The Panel Surface */}
            <motion.div 
              className="w-64 h-40 panel-texture relative flex items-center justify-center"
              style={{ 
                // We map Azimuth (0-180) to rotateZ (-90 to 90)
                // Elevation (0-90) to rotateX (90 flat to 0 facing forward)
                rotateZ: panelAzimuth - 90,
                rotateX: 90 - panelElevation,
                transformOrigin: 'center center'
              }}
            >
              {/* Overlay lines to make it look like solar cells */}
              <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.1)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.1)_1px,transparent_1px)] bg-[size:20px_20px] pointer-events-none" />
              
              {/* Center Pivot Indicator */}
              <div className="w-4 h-4 bg-amber-500 rounded-full shadow-[0_0_10px_#f59e0b]" />
            </motion.div>
          </div>

          {/* Render VFX Photons */}
          {photons.map(p => <Photon key={p.id} startX={p.sx} startY={p.sy} endX={p.ex} endY={p.ey} color={p.color} onComplete={() => setPhotons(arr => arr.filter(i => i.id !== p.id))} />)}
        </motion.main>

        {/* RIGHT: CONTROL PANEL & TELEMETRY */}
        <aside className="w-full lg:w-96 flex flex-col gap-6 z-20">
          
          {/* Manual Control Dashboard */}
          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-6 backdrop-blur-md shadow-xl">
            <div className="flex items-center justify-between mb-6 border-b border-white/10 pb-4">
              <h3 className="font-mono text-sm uppercase tracking-widest text-white flex items-center gap-2">
                <Settings2 className="w-4 h-4 text-amber-500" /> Servo Actuation
              </h3>
              
              {/* Auto-Track Toggle */}
              <button 
                onClick={() => setIsAutoTrack(!isAutoTrack)}
                disabled={gameState !== 'PLAYING'}
                className={cn("text-[10px] font-mono font-bold px-3 py-1.5 rounded-full transition-colors border",
                  isAutoTrack ? "bg-amber-500/20 text-amber-400 border-amber-500/50" : "bg-slate-800 text-slate-400 border-slate-700"
                )}
              >
                ESP32 Auto-Track: {isAutoTrack ? 'ON' : 'OFF'}
              </button>
            </div>

            {/* Azimuth Slider */}
            <div className="mb-6">
              <div className="flex justify-between font-mono text-[10px] text-slate-400 uppercase mb-2">
                <span>Azimuth (Pan)</span>
                <span className="text-white">{Math.floor(panelAzimuth)}°</span>
              </div>
              <input 
                type="range" min="0" max="180" 
                value={panelAzimuth} 
                onChange={(e) => { if(!isAutoTrack) setPanelAzimuth(Number(e.target.value)) }}
                disabled={isAutoTrack || gameState !== 'PLAYING'}
                className="w-full opacity-90 disabled:opacity-30"
              />
              <div className="flex justify-between text-[8px] font-mono text-slate-600 mt-1"><span>East</span><span>South</span><span>West</span></div>
            </div>

            {/* Elevation Slider */}
            <div className="mb-2">
              <div className="flex justify-between font-mono text-[10px] text-slate-400 uppercase mb-2">
                <span>Elevation (Tilt)</span>
                <span className={panelElevation < 5 ? "text-amber-500" : "text-white"}>
                  {Math.floor(panelElevation)}° {panelElevation < 5 && "(STOWED)"}
                </span>
              </div>
              <input 
                type="range" min="0" max="90" 
                value={panelElevation} 
                onChange={(e) => { if(!isAutoTrack) setPanelElevation(Number(e.target.value)) }}
                disabled={isAutoTrack || gameState !== 'PLAYING'}
                className="w-full opacity-90 disabled:opacity-30"
              />
              <div className="flex justify-between text-[8px] font-mono text-slate-600 mt-1"><span>Flat (0°)</span><span>Max Tilt (90°)</span></div>
            </div>
          </div>

          {/* Real-time Efficiency Gauge */}
          <div className="bg-slate-900/60 border border-white/10 rounded-2xl p-6 backdrop-blur-md flex items-center justify-between">
            <div>
              <p className="font-mono text-[10px] text-slate-400 uppercase tracking-widest mb-1">Optical Alignment</p>
              <p className="text-3xl font-black text-white">{Math.floor(efficiency)}%</p>
            </div>
            {/* Custom SVG Dial */}
            <div className="relative w-16 h-16">
              <svg className="w-full h-full transform -rotate-90">
                <circle cx="50%" cy="50%" r="40%" fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
                <circle 
                  cx="50%" cy="50%" r="40%" fill="none" strokeWidth="4" strokeLinecap="round"
                  stroke={efficiency > 80 ? "#10b981" : (efficiency > 40 ? "#f59e0b" : "#ef4444")}
                  strokeDasharray={`${(efficiency / 100) * 125} 200`} // 125 is approx circumference
                  className="transition-all duration-300"
                />
              </svg>
              <Gauge className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
            </div>
          </div>

          {/* Live Terminal Log */}
          <div className="flex-1 bg-[#02040a] border border-blue-900/50 rounded-2xl p-5 flex flex-col min-h-[200px] relative overflow-hidden shadow-[inset_0_0_30px_rgba(0,0,0,0.5)]">
            <div className="absolute top-0 right-0 p-4 opacity-5"><Cpu className="w-24 h-24" /></div>
            <h3 className="font-mono text-[10px] text-blue-500 uppercase tracking-widest border-b border-blue-900/50 pb-2 mb-3">MQTT Event Stream</h3>
            
            <div className="flex-1 overflow-y-auto hide-scrollbar font-mono text-[10px] space-y-2 flex flex-col justify-end z-10">
              <AnimatePresence>
                {logs.map((log) => (
                  <motion.div 
                    key={log.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                    className={cn("leading-relaxed",
                      log.type === 'error' && "text-red-400 font-bold bg-red-500/10 px-2 py-1 rounded",
                      log.type === 'warning' && "text-amber-400",
                      log.type === 'success' && "text-emerald-400",
                      log.type === 'system' && "text-blue-400",
                      log.type === 'info' && "text-slate-400"
                    )}
                  >
                    &gt; {log.msg}
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>
          </div>

        </aside>
      </div>
    </div>
  );
}