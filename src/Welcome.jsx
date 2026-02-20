import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring, useMotionValue } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  Sun, CloudLightning, Wind, ThermometerSun, Zap, 
  BatteryCharging, Cpu, Wifi, ChevronRight, Activity, 
  PanelTop, Gauge, TerminalSquare, RotateCcw, BarChart3,
  ShieldCheck, ArrowUpRight
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// ============================================================================
// ANIMATION: MOUSE-REPELLING PHOTON FIELD
// ============================================================================
const InteractivePhotonField = () => {
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const handleMouseMove = (e) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  const particles = useMemo(() => Array.from({ length: 45 }).map((_, i) => ({
    id: i,
    baseX: Math.random() * window.innerWidth,
    baseY: Math.random() * window.innerHeight,
    size: Math.random() * 3 + 1,
    color: Math.random() > 0.6 ? 'bg-amber-400' : (Math.random() > 0.5 ? 'bg-orange-500' : 'bg-yellow-200'),
    speed: Math.random() * 0.5 + 0.2
  })), []);

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden z-0">
      {particles.map((p) => {
        // Calculate repulsion distance
        const dx = mousePos.x - p.baseX;
        const dy = mousePos.y - p.baseY;
        const dist = Math.sqrt(dx * dx + dy * dy);
        const maxDist = 150;
        let offsetX = 0; let offsetY = 0;
        
        if (dist < maxDist) {
          const force = (maxDist - dist) / maxDist;
          offsetX = -(dx / dist) * force * 50;
          offsetY = -(dy / dist) * force * 50;
        }

        return (
          <motion.div
            key={p.id}
            className={cn("absolute rounded-full blur-[1px]", p.color)}
            style={{ width: p.size, height: p.size }}
            animate={{
              x: p.baseX + offsetX,
              y: [p.baseY, p.baseY - 100, p.baseY],
              opacity: [0.2, 0.8, 0.2],
            }}
            transition={{
              y: { repeat: Infinity, duration: 10 / p.speed, ease: "easeInOut" },
              opacity: { repeat: Infinity, duration: 5 / p.speed, ease: "easeInOut" },
              x: { type: "spring", stiffness: 50, damping: 10 }
            }}
          />
        );
      })}
    </div>
  );
};

// ============================================================================
// COMPONENT: LIVE SCROLLING SVG VOLTAGE GRAPH
// ============================================================================
const LiveVoltageGraph = () => {
  const [data, setData] = useState(Array.from({ length: 20 }).map(() => 18));
  
  useEffect(() => {
    const interval = setInterval(() => {
      setData(prev => {
        const next = [...prev.slice(1)];
        // Add random fluctuation between 17.5V and 19.5V
        const newVal = 18.5 + (Math.random() - 0.5) * 1.5;
        next.push(newVal);
        return next;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const maxV = 20; const minV = 16;
  const points = data.map((v, i) => `${(i / 19) * 100},${100 - ((v - minV) / (maxV - minV)) * 100}`).join(' ');

  return (
    <div className="w-full h-16 mt-4 relative">
      <div className="absolute inset-0 border-b border-l border-amber-500/20" />
      <svg className="w-full h-full overflow-visible" preserveAspectRatio="none">
        <motion.polyline 
          points={points}
          fill="none" stroke="#f59e0b" strokeWidth="2"
          strokeLinecap="round" strokeLinejoin="round"
          style={{ filter: 'drop-shadow(0 0 4px rgba(245,158,11,0.8))' }}
        />
        {/* Fill Area */}
        <polygon 
          points={`${points} 100,100 0,100`}
          fill="url(#graphGradient)" opacity="0.3"
        />
        <defs>
          <linearGradient id="graphGradient" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#f59e0b" stopOpacity="1" />
            <stop offset="100%" stopColor="#f59e0b" stopOpacity="0" />
          </linearGradient>
        </defs>
      </svg>
      <div className="absolute top-0 right-2 font-mono text-[8px] text-amber-500/50">20V Max</div>
      <div className="absolute bottom-0 right-2 font-mono text-[8px] text-amber-500/50">16V Min</div>
    </div>
  );
};

// ============================================================================
// COMPONENT: INTERACTIVE IOT TERMINAL
// ============================================================================
const IoTTerminal = () => {
  const [logs, setLogs] = useState([
    '[BOOT] ESP32 WROOM INITIALIZED.',
    '[WIFI] CONNECTED TO CAMPUS_NET. IP: 192.168.1.14',
    '[MQTT] BROKER CONNECTION ESTABLISHED.'
  ]);
  const [isDiagnosing, setIsDiagnosing] = useState(false);

  useEffect(() => {
    if (isDiagnosing) return; // Pause random logs during diagnostic

    const rawData = [
      '{"device":"SP_01","v_out":18.4,"i_out":2.1,"p_out":38.64}',
      '{"sensor":"DHT22","temp_c":32.4,"hum_pct":45.2}',
      '{"sensor":"LDR_ARRAY","top":840,"bot":820,"left":410,"right":900}',
      '[MOTOR] AZIMUTH ADJUSTED +2.4 DEG.',
      '[MOTOR] ELEVATION ADJUSTED -1.1 DEG.',
      '{"sensor":"UV_GUVA","index":8.2,"status":"HIGH"}',
    ];

    const interval = setInterval(() => {
      setLogs(prev => {
        const newLogs = [...prev, rawData[Math.floor(Math.random() * rawData.length)]];
        if (newLogs.length > 7) newLogs.shift();
        return newLogs;
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [isDiagnosing]);

  const runDiagnostic = () => {
    setIsDiagnosing(true);
    setLogs(['[SYS] INITIATING FULL HARDWARE DIAGNOSTIC...']);
    const sequence = [
      "[TEST] LDR MATRIX ... PASS",
      "[TEST] DHT22 WEATHER ... PASS",
      "[TEST] INA219 POWER ... PASS",
      "[TEST] SERVO CALIBRATION ... PASS",
      "[SYS] ALL SYSTEMS NOMINAL. RESUMING TELEMETRY."
    ];
    
    sequence.forEach((msg, idx) => {
      setTimeout(() => {
        setLogs(prev => {
          const next = [...prev, msg];
          if (next.length > 7) next.shift();
          return next;
        });
        if (idx === sequence.length - 1) setTimeout(() => setIsDiagnosing(false), 2000);
      }, (idx + 1) * 600);
    });
  };

  return (
    <div className="w-full bg-[#020617]/95 border border-amber-500/30 rounded-2xl overflow-hidden shadow-[0_0_50px_rgba(245,158,11,0.15)] relative group backdrop-blur-2xl pointer-events-auto">
      {/* Terminal Header */}
      <div className="bg-amber-950/60 px-4 py-3 flex items-center justify-between border-b border-amber-500/30">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500 hover:bg-red-400 cursor-pointer" />
          <div className="w-3 h-3 rounded-full bg-amber-500 hover:bg-amber-400 cursor-pointer" />
          <div className="w-3 h-3 rounded-full bg-green-500 hover:bg-green-400 cursor-pointer" />
        </div>
        <button 
          onClick={runDiagnostic} disabled={isDiagnosing}
          className="font-mono text-[9px] text-amber-950 bg-amber-500 px-2 py-1 rounded hover:bg-amber-400 transition-colors disabled:opacity-50 flex items-center gap-1"
        >
          <RotateCcw className={cn("w-3 h-3", isDiagnosing && "animate-spin")} />
          {isDiagnosing ? 'DIAGNOSING...' : 'RUN DIAGNOSTIC'}
        </button>
      </div>
      {/* Terminal Body */}
      <div className="p-5 font-mono text-xs h-56 flex flex-col justify-end relative">
        <div className="absolute inset-0 bg-[linear-gradient(rgba(245,158,11,0.03)_1px,transparent_1px)] bg-[size:100%_4px] pointer-events-none" />
        <AnimatePresence>
          {logs.map((log, index) => (
            <motion.div 
              key={index + log}
              initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
              className={cn("mb-1.5 truncate", 
                log.includes('[MOTOR]') ? "text-orange-400" : 
                (log.includes('[TEST]') ? "text-green-400" :
                (log.includes('"v_out"') ? "text-yellow-300 font-bold" : "text-amber-500/80"))
              )}
            >
              <span className="opacity-50 mr-2">&gt;</span>{log}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
};

// ============================================================================
// COMPONENT: DRAGGABLE METRIC CARD
// ============================================================================
const DraggableMetricCard = ({ title, value, unit, icon, colorClass, delay, graph }) => (
  <motion.div
    drag dragConstraints={{ left: -50, right: 50, top: -50, bottom: 50 }} dragElastic={0.1}
    whileDrag={{ scale: 1.05, cursor: "grabbing", zIndex: 100 }}
    initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay }}
    className="bg-slate-900/80 border border-white/10 p-5 rounded-2xl backdrop-blur-xl relative overflow-hidden group hover:border-amber-500/50 transition-colors cursor-grab pointer-events-auto shadow-2xl"
  >
    <div className={cn("absolute top-0 left-0 w-1 h-full transition-all duration-500", colorClass, "group-hover:w-full group-hover:opacity-10")} />
    <div className="relative z-10 flex justify-between items-start mb-2">
      <span className="text-slate-300 font-mono text-[10px] uppercase tracking-widest">{title}</span>
      {icon}
    </div>
    <div className="relative z-10 flex items-baseline gap-1">
      <span className="text-3xl font-black text-white">{value}</span>
      <span className="text-sm text-slate-400 font-mono">{unit}</span>
    </div>
    {graph && <LiveVoltageGraph />}
  </motion.div>
);

// ============================================================================
// MAIN WELCOME COMPONENT
// ============================================================================
export default function Welcome() {
  const navigate = useNavigate();

  // --- Parallax & 3D Mouse Effects ---
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springX = useSpring(mouseX, { stiffness: 100, damping: 30 });
  const springY = useSpring(mouseY, { stiffness: 100, damping: 30 });
  const rotateX = useTransform(springY, [-0.5, 0.5], ["10deg", "-10deg"]);
  const rotateY = useTransform(springX, [-0.5, 0.5], ["-10deg", "10deg"]);

  // --- Scroll Effects ---
  const { scrollYProgress } = useScroll();
  const yParallax = useTransform(scrollYProgress, [0, 1], ["0%", "50%"]);
  const opacityFade = useTransform(scrollYProgress, [0, 0.4], [1, 0]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      const xPct = (e.clientX / window.innerWidth) - 0.5;
      const yPct = (e.clientY / window.innerHeight) - 0.5;
      mouseX.set(xPct);
      mouseY.set(yPct);
    };
    if (window.innerWidth > 768) window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, [mouseX, mouseY]);

  return (
    <div className="bg-[#020617] text-white min-h-screen selection:bg-amber-500/30 font-sans relative overflow-x-hidden">
      
      {/* ========================================================================= */}
      {/* AMBIENT ATMOSPHERE BACKGROUND */}
      {/* ========================================================================= */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        {/* Dynamic Sun Glow */}
        <motion.div 
          animate={{ opacity: [0.15, 0.25, 0.15], scale: [1, 1.1, 1] }} transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-[-20%] right-[-10%] w-[800px] h-[800px] bg-gradient-to-br from-amber-500/30 to-orange-600/10 rounded-full blur-[200px]" 
        />
        {/* Cold Atmosphere Glow */}
        <div className="absolute bottom-[-10%] left-[-10%] w-[600px] h-[600px] bg-blue-600/10 rounded-full blur-[150px]" />
        
        {/* Technical Grid Overlay */}
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff03_1px,transparent_1px),linear-gradient(to_bottom,#ffffff03_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_60%_at_50%_50%,#000_40%,transparent_100%)]" />
        
        <InteractivePhotonField />
      </div>

      {/* ========================================================================= */}
      {/* HERO VIEWPORT (PERFECTLY RESPONSIVE FLEXBOX) */}
      {/* ========================================================================= */}
      <motion.section 
        style={{ opacity: opacityFade, y: yParallax }}
        className="relative z-10 w-full min-h-[100svh] flex flex-col justify-center max-w-[1500px] mx-auto px-6 py-24 lg:py-0"
      >
        <div className="flex flex-col lg:flex-row items-center justify-between gap-16 lg:gap-8 w-full">
          
          {/* --- LEFT: TYPOGRAPHY & CTA --- */}
          {/* HIGH Z-INDEX TO PREVENT OVERLAP */}
          <div className="w-full lg:w-1/2 flex-shrink-0 z-50 relative flex flex-col items-center lg:items-start text-center lg:text-left">
            
            {/* Interactive Badges */}
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-wrap justify-center lg:justify-start gap-3 mb-8">
              <div className="flex items-center gap-2 px-4 py-1.5 bg-amber-500/10 border border-amber-500/40 rounded-full text-amber-400 font-mono text-[10px] uppercase tracking-widest shadow-[0_0_15px_rgba(245,158,11,0.2)] hover:bg-amber-500/20 transition-colors cursor-default">
                <Sun className="w-3 h-3 animate-spin-slow" /> Auto-Tracking Active
              </div>
              <div className="flex items-center gap-2 px-4 py-1.5 bg-blue-500/10 border border-blue-500/40 rounded-full text-blue-400 font-mono text-[10px] uppercase tracking-widest hover:bg-blue-500/20 transition-colors cursor-default">
                <CloudLightning className="w-3 h-3" /> Live Meteorology
              </div>
            </motion.div>

            {/* Main Title */}
            <motion.h1 
              initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.1 }}
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black tracking-tighter leading-[0.95] mb-6"
            >
              Harness the <br/>
              <span className="text-transparent bg-clip-text bg-gradient-to-br from-amber-300 via-orange-500 to-red-600 drop-shadow-sm">Energy.</span>
            </motion.h1>

            <motion.p 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }}
              className="text-slate-400 text-base md:text-lg max-w-xl leading-relaxed mb-10"
            >
              An intelligent, IoT-enabled Smart Solar Panel integrated with a localized weather station. Maximizing energy harvest through dual-axis sun tracking and real-time environmental analytics.
            </motion.p>

            {/* Bulletproof CTA Buttons */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }} className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto relative z-[100]">
              <button 
                type="button" 
                onClick={() => navigate('/simulation')}
                className="group relative px-8 py-5 bg-gradient-to-r from-amber-500 to-orange-500 text-slate-950 font-black uppercase tracking-widest rounded-xl overflow-hidden transition-all shadow-[0_0_30px_rgba(245,158,11,0.5)] hover:shadow-[0_0_50px_rgba(245,158,11,0.8)] hover:-translate-y-1 z-[100] cursor-pointer"
              >
                <div className="absolute inset-0 w-0 bg-white transition-all duration-300 ease-out group-hover:w-full z-0" />
                <span className="relative z-10 flex items-center justify-center gap-3 pointer-events-none">
                  Enter Simulator <ChevronRight className="w-5 h-5 group-hover:translate-x-2 transition-transform" />
                </span>
              </button>
              
              <button 
                type="button" 
                onClick={() => navigate('/about')}
                className="group px-8 py-5 bg-slate-900/50 border-2 border-slate-700 text-white font-bold uppercase tracking-widest rounded-xl transition-all hover:border-amber-500 hover:bg-amber-500/10 hover:-translate-y-1 z-[100] cursor-pointer flex items-center justify-center gap-2"
              >
                Hardware Specs <ArrowUpRight className="w-5 h-5 text-slate-500 group-hover:text-amber-500 transition-colors" />
              </button>
            </motion.div>
          </div>

          {/* --- RIGHT: 3D DRAGGABLE HOLOGRAPHIC UI --- */}
          <motion.div 
            style={{ rotateX, rotateY, transformStyle: 'preserve-3d' }}
            className="w-full lg:w-1/2 relative perspective-[1500px] mt-16 lg:mt-0 z-40"
          >
            {/* The invisible box that catches the 3D rotation, while letting internal items be pointer-events-auto */}
            <div className="relative w-full max-w-lg mx-auto pointer-events-none" style={{ transformStyle: 'preserve-3d' }}>
              
              {/* Layer 1: Weather Stats (Back - Draggable) */}
              <motion.div 
                initial={{ opacity: 0, y: -50 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8, delay: 0.6 }}
                className="absolute -top-16 -right-4 md:-right-12 w-48 sm:w-64 z-10 pointer-events-auto"
                style={{ transform: 'translateZ(-80px)' }}
              >
                <DraggableMetricCard 
                  title="Meteorology" value="32.4°C" unit="" 
                  icon={<Wind className="w-5 h-5 text-blue-400" />} colorClass="bg-blue-500" 
                />
              </motion.div>

              {/* Layer 2: Main IoT Terminal (Middle) */}
              <motion.div 
                initial={{ opacity: 0, scale: 0.9 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.8, delay: 0.4 }}
                className="relative z-20 pointer-events-auto" style={{ transform: 'translateZ(0px)' }}
              >
                <IoTTerminal />
              </motion.div>

              {/* Layer 3: Power Output Cards (Front - Draggable) */}
              <motion.div 
                initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, delay: 0.7 }}
                className="absolute -bottom-20 -left-4 md:-left-16 w-64 sm:w-72 z-30 pointer-events-auto" 
                style={{ transform: 'translateZ(80px)' }}
              >
                <DraggableMetricCard 
                  title="Live Output" value="18.4" unit="V" 
                  icon={<Zap className="w-6 h-6 text-amber-500" />} colorClass="bg-amber-500"
                  graph={true}
                />
              </motion.div>

            </div>
          </motion.div>

        </div>

        {/* Scroll Indicator */}
        <motion.div 
          animate={{ y: [0, 10, 0] }} transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 text-slate-500 flex flex-col items-center gap-2 pointer-events-none hidden lg:flex"
        >
          <span className="font-mono text-[10px] uppercase tracking-widest">System Architecture</span>
          <div className="w-px h-8 bg-gradient-to-b from-amber-500 to-transparent" />
        </motion.div>
      </motion.section>

      {/* ========================================================================= */}
      {/* ARCHITECTURE SHOWCASE (SCROLL SECTION) */}
      {/* ========================================================================= */}
      <section className="relative z-20 max-w-7xl mx-auto px-6 py-32 bg-[#020617]">
        
        <div className="text-center mb-24">
          <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter text-white mb-6">
            Dual-System <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Architecture</span>
          </h2>
          <p className="text-slate-400 max-w-2xl mx-auto text-lg">Seamlessly integrating automated solar trajectory tracking with live environmental data acquisition via the ESP32 ecosystem.</p>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          
          {/* Card 1: Solar Tracking */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6 }}
            className="bg-slate-900/40 border border-white/5 p-8 rounded-3xl group hover:border-amber-500/50 transition-colors relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity"><PanelTop className="w-32 h-32 text-amber-500" /></div>
            <div className="w-14 h-14 bg-amber-500/10 rounded-2xl flex items-center justify-center mb-6 border border-amber-500/30">
              <Sun className="w-7 h-7 text-amber-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Active Solar Tracking</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              A 4-point Light Dependent Resistor (LDR) array constantly evaluates light intensity, commanding servo motors to adjust azimuth and elevation for maximum solar incidence.
            </p>
            <ul className="space-y-3 font-mono text-xs text-amber-400 uppercase tracking-widest border-t border-white/10 pt-6">
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Dual-Axis Actuation</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> 4x LDR Sensor Array</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> 40% Efficiency Increase</li>
            </ul>
          </motion.div>

          {/* Card 2: Weather Station */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6, delay: 0.2 }}
            className="bg-slate-900/40 border border-white/5 p-8 rounded-3xl group hover:border-blue-500/50 transition-colors relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity"><CloudLightning className="w-32 h-32 text-blue-500" /></div>
            <div className="w-14 h-14 bg-blue-500/10 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/30">
              <Gauge className="w-7 h-7 text-blue-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">Weather Telemetry</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              Equipped with DHT22 (Temp/Humidity) and GUVA-S12SD (UV) sensors. Protects the panel by automatically stowing it horizontally during high wind or severe weather.
            </p>
            <ul className="space-y-3 font-mono text-xs text-blue-400 uppercase tracking-widest border-t border-white/10 pt-6">
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Real-time UV Index</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Temperature & Humidity</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> Auto-Stow Protection</li>
            </ul>
          </motion.div>

          {/* Card 3: IoT Cloud Connect */}
          <motion.div 
            initial={{ opacity: 0, y: 50 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: "-100px" }} transition={{ duration: 0.6, delay: 0.4 }}
            className="bg-slate-900/40 border border-white/5 p-8 rounded-3xl group hover:border-purple-500/50 transition-colors relative overflow-hidden"
          >
            <div className="absolute top-0 right-0 p-6 opacity-5 group-hover:opacity-20 transition-opacity"><Cpu className="w-32 h-32 text-purple-500" /></div>
            <div className="w-14 h-14 bg-purple-500/10 rounded-2xl flex items-center justify-center mb-6 border border-purple-500/30">
              <Wifi className="w-7 h-7 text-purple-400" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-4">IoT Cloud Uplink</h3>
            <p className="text-slate-400 text-sm leading-relaxed mb-8">
              The ESP32 microcontroller processes data from all sensors and publishes lightweight JSON payloads via MQTT to a central dashboard for global remote monitoring.
            </p>
            <ul className="space-y-3 font-mono text-xs text-purple-400 uppercase tracking-widest border-t border-white/10 pt-6">
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> ESP32 Processing Node</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> MQTT Pub/Sub Protocol</li>
              <li className="flex items-center gap-2"><ShieldCheck className="w-4 h-4"/> OTA Updates Support</li>
            </ul>
          </motion.div>

        </div>
      </section>

    </div>
  );
}