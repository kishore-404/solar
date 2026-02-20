import React, { useRef } from 'react';
import { motion, useScroll, useTransform, useInView } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, Cpu, Sun, CloudLightning, Zap, 
  Wifi, Server, Code, ChevronRight, Layers,
  TerminalSquare, RotateCcw, Activity
} from 'lucide-react';
import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

// ============================================================================
// UTILITIES
// ============================================================================
function cn(...inputs) {
  return twMerge(clsx(inputs));
}

// ============================================================================
// DATA SOURCED FOR SOLAR IOT ARCHITECTURE
// ============================================================================
const hardwareSpecs = [
  {
    id: "mcu",
    title: "ESP32 WROOM-32",
    icon: <Cpu className="w-8 h-8 text-purple-400" />,
    specs: ["Dual-Core 240MHz", "Built-in Wi-Fi/BLE", "ADC & PWM Pins"],
    desc: "The central processing node. Handles sensor acquisition, calculates solar trajectories, drives servos, and maintains the MQTT cloud uplink.",
    color: "bg-purple-500",
    border: "border-purple-500/30"
  },
  {
    id: "ldr",
    title: "4x LDR Array",
    icon: <Sun className="w-8 h-8 text-amber-400" />,
    specs: ["Photoresistor Matrix", "Cross-Axis Configuration", "Analog Readout"],
    desc: "Detects light intensity across four quadrants (Top, Bottom, Left, Right) to calculate the precise azimuth and elevation of the sun.",
    color: "bg-amber-500",
    border: "border-amber-500/30"
  },
  {
    id: "power",
    title: "INA219 Sensor",
    icon: <Zap className="w-8 h-8 text-orange-400" />,
    specs: ["I2C Interface", "Voltage & Current", "1% Precision"],
    desc: "Monitors the raw power output of the solar panel in real-time, calculating Wattage to verify tracking efficiency gains.",
    color: "bg-orange-500",
    border: "border-orange-500/30"
  },
  {
    id: "weather",
    title: "DHT22 & GUVA",
    icon: <CloudLightning className="w-8 h-8 text-blue-400" />,
    specs: ["Temp/Humidity", "UV Index Spectrum", "Digital Output"],
    desc: "Provides localized meteorological data. Triggers the 'Auto-Stow' safety protocol to flatten the panel during severe weather.",
    color: "bg-blue-500",
    border: "border-blue-500/30"
  }
];

// ============================================================================
// COMPONENT: 3D HARDWARE CARD
// ============================================================================
const HardwareCard = ({ item, index }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 50 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-50px" }}
      transition={{ duration: 0.6, delay: index * 0.15 }}
      className={cn(
        "group relative bg-slate-900/40 border p-6 md:p-8 hover:bg-slate-900/80 transition-all backdrop-blur-sm overflow-hidden rounded-3xl",
        item.border
      )}
    >
      {/* Background Glow */}
      <div className={cn("absolute -right-10 -top-10 w-32 h-32 rounded-full blur-3xl opacity-10 group-hover:opacity-30 transition-opacity", item.color)} />
      
      <div className="relative z-10">
        <div className="w-16 h-16 bg-slate-950 border border-white/10 rounded-2xl flex items-center justify-center mb-6 shadow-lg group-hover:scale-110 group-hover:-rotate-3 transition-transform duration-500">
          {item.icon}
        </div>
        <h3 className="text-2xl font-bold text-white mb-3">{item.title}</h3>
        <p className="text-slate-400 text-sm leading-relaxed mb-6 h-24">
          {item.desc}
        </p>
        <ul className="space-y-2 border-t border-white/10 pt-4">
          {item.specs.map((spec, i) => (
            <li key={i} className="flex items-center gap-2 text-xs font-mono text-slate-300">
              <div className={cn("w-1.5 h-1.5 rounded-full shadow-[0_0_5px_currentColor]", item.color.replace('bg-', 'text-'))} /> 
              {spec}
            </li>
          ))}
        </ul>
      </div>
    </motion.div>
  );
};

// ============================================================================
// COMPONENT: ANIMATED DATA FLOW SVG
// ============================================================================
const DataPipeline = () => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  return (
    <div ref={ref} className="w-full py-16 overflow-hidden relative">
      <div className="max-w-5xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6 md:gap-0 relative">
        
        {/* Node 1: Sensor Array */}
        <div className="z-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-slate-950 border-2 border-amber-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(245,158,11,0.2)]">
            <Sun className="w-8 h-8 text-amber-400" />
          </div>
          <span className="font-mono text-xs text-slate-400 mt-4 uppercase tracking-widest text-center">LDR & Weather<br/>Sensors</span>
        </div>

        {/* Animated Connecting Line 1 */}
        <div className="hidden md:block flex-1 h-px bg-white/10 relative mx-4">
          {isInView && (
            <motion.div 
              className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-amber-400 to-purple-400 shadow-[0_0_10px_#f59e0b] transform -translate-y-1/2"
              initial={{ width: "0%", left: "0%" }}
              animate={{ width: ["0%", "100%", "0%"], left: ["0%", "0%", "100%"] }}
              transition={{ repeat: Infinity, duration: 2, ease: "easeInOut" }}
            />
          )}
        </div>

        {/* Node 2: ESP32 Processing */}
        <div className="z-10 flex flex-col items-center">
          <div className="w-24 h-24 bg-slate-950 border-2 border-purple-500 rounded-2xl rotate-45 flex items-center justify-center shadow-[0_0_40px_rgba(168,85,247,0.2)]">
             <Cpu className="w-10 h-10 text-purple-400 -rotate-45" />
          </div>
          <span className="font-mono text-xs text-purple-400 mt-6 uppercase tracking-widest text-center">ESP32 Core<br/>Logic</span>
        </div>

        {/* Animated Connecting Line 2 */}
        <div className="hidden md:block flex-1 h-px bg-white/10 relative mx-4">
          {isInView && (
            <motion.div 
              className="absolute top-1/2 left-0 h-1 bg-gradient-to-r from-purple-400 to-blue-400 shadow-[0_0_10px_#a855f7] transform -translate-y-1/2"
              initial={{ width: "0%", left: "0%" }}
              animate={{ width: ["0%", "100%", "0%"], left: ["0%", "0%", "100%"] }}
              transition={{ repeat: Infinity, duration: 2, delay: 0.5, ease: "easeInOut" }}
            />
          )}
        </div>

        {/* Node 3: Cloud MQTT */}
        <div className="z-10 flex flex-col items-center">
          <div className="w-20 h-20 bg-slate-950 border-2 border-blue-500 rounded-full flex items-center justify-center shadow-[0_0_30px_rgba(59,130,246,0.2)]">
            <Wifi className="w-8 h-8 text-blue-400" />
          </div>
          <span className="font-mono text-xs text-slate-400 mt-4 uppercase tracking-widest text-center">MQTT Broker<br/>& Dashboard</span>
        </div>

      </div>
    </div>
  );
};

// ============================================================================
// COMPONENT: SIMULATED FIRMWARE CODE BLOCK
// ============================================================================
const FirmwareBlock = () => {
  const code = `// ESP32 Dual-Axis Solar Tracking Algorithm
void trackSun() {
  int tl = analogRead(LDR_TOP_LEFT);
  int tr = analogRead(LDR_TOP_RIGHT);
  int bl = analogRead(LDR_BOT_LEFT);
  int br = analogRead(LDR_BOT_RIGHT);

  int topAvg = (tl + tr) / 2;
  int botAvg = (bl + br) / 2;
  int leftAvg = (tl + bl) / 2;
  int rightAvg = (tr + br) / 2;

  // Calculate Error Margins
  int diffElev = topAvg - botAvg;
  int diffAzim = leftAvg - rightAvg;

  // Actuate Servos with Deadband Filtering
  if (abs(diffElev) > THRESHOLD) {
    if (topAvg > botAvg) elevationServo.write(++posElev);
    else elevationServo.write(--posElev);
  }
  
  if (abs(diffAzim) > THRESHOLD) {
    if (leftAvg > rightAvg) azimuthServo.write(++posAzim);
    else azimuthServo.write(--posAzim);
  }
}`;

  return (
    <div className="bg-[#0b1120] border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
      <div className="bg-slate-900 px-4 py-3 flex items-center gap-4 border-b border-slate-800">
        <div className="flex gap-2">
          <div className="w-3 h-3 rounded-full bg-red-500/50" />
          <div className="w-3 h-3 rounded-full bg-amber-500/50" />
          <div className="w-3 h-3 rounded-full bg-green-500/50" />
        </div>
        <span className="font-mono text-[10px] text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <Code className="w-3 h-3" /> main.cpp - Tracking Logic
        </span>
      </div>
      <div className="p-6 overflow-x-auto text-sm font-mono text-blue-300 leading-relaxed">
        <pre>
          <code>
            {code.split('\n').map((line, i) => (
              <div key={i} className="flex">
                <span className="w-8 text-slate-700 select-none">{i + 1}</span>
                <span dangerouslySetInnerHTML={{ 
                  __html: line
                    .replace(/void|int|if|else/g, '<span class="text-purple-400">$&</span>')
                    .replace(/\b(trackSun|analogRead|abs|write)\b/g, '<span class="text-blue-400">$&</span>')
                    .replace(/\b(LDR_TOP_LEFT|LDR_TOP_RIGHT|LDR_BOT_LEFT|LDR_BOT_RIGHT|THRESHOLD)\b/g, '<span class="text-amber-400">$&</span>')
                    .replace(/\/\/.*/g, '<span class="text-slate-500">$&</span>')
                }} />
              </div>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
};

// ============================================================================
// MAIN ABOUT PAGE COMPONENT
// ============================================================================
export default function About() {
  const navigate = useNavigate();
  const { scrollYProgress } = useScroll();
  const yBg = useTransform(scrollYProgress, [0, 1], ["0%", "20%"]);

  return (
    <div className="min-h-screen bg-[#020617] text-white selection:bg-amber-500/30 font-sans relative overflow-x-hidden pb-32">
      
      {/* Background Ambient Grid */}
      <motion.div style={{ y: yBg }} className="fixed inset-0 z-0 pointer-events-none opacity-20">
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#f59e0b08_1px,transparent_1px),linear-gradient(to_bottom,#f59e0b08_1px,transparent_1px)] bg-[size:4rem_4rem]" />
        <div className="absolute top-0 right-0 w-[800px] h-[800px] bg-amber-600/5 rounded-full blur-[150px]" />
      </motion.div>

      {/* --- NAVIGATION --- */}
      <nav className="relative z-50 w-full max-w-7xl mx-auto px-6 py-8 flex justify-between items-center">
        <button 
          onClick={() => navigate('/')}
          className="flex items-center gap-2 text-slate-400 hover:text-amber-400 transition-colors font-mono text-xs uppercase tracking-widest"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Dashboard
        </button>
        <div className="flex items-center gap-2 font-mono text-[10px] text-orange-500 uppercase tracking-widest border border-orange-500/30 px-3 py-1 rounded-full bg-orange-500/10 shadow-[0_0_10px_rgba(249,115,22,0.2)]">
          <Layers className="w-3 h-3" /> Blueprint & Architecture
        </div>
      </nav>

      {/* --- HEADER SECTION --- */}
      <header className="relative z-10 max-w-4xl mx-auto px-6 pt-12 pb-24 text-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.8 }}>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-black uppercase tracking-tight leading-tight mb-6">
            Hardware & IoT <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-orange-500">Framework</span>
          </h1>
          <p className="text-lg md:text-xl text-slate-400 leading-relaxed mb-8">
            A comprehensive breakdown of the physical sensors, microcontrollers, and communication protocols driving the dual-axis solar tracker.
          </p>
        </motion.div>
      </header>

      {/* --- HARDWARE ARCHITECTURE CARDS --- */}
      <section className="relative z-10 max-w-7xl mx-auto px-6 pb-32">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white mb-2 flex items-center gap-3">
              Physical <span className="text-amber-500">Components</span>
            </h2>
            <p className="text-slate-400 max-w-xl">
              The embedded systems layer responsible for gathering environmental data and mechanically repositioning the panel.
            </p>
          </div>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
          {hardwareSpecs.map((item, i) => (
            <HardwareCard key={item.id} item={item} index={i} />
          ))}
        </div>
      </section>

      {/* --- DATA PIPELINE & FIRMWARE --- */}
      <section className="relative z-10 bg-[#04091e] border-y border-blue-900/30 py-32 shadow-[inset_0_0_100px_rgba(0,0,0,0.5)]">
        <div className="max-w-7xl mx-auto px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-black uppercase tracking-tight text-white mb-4">
              Logic & <span className="text-blue-400">Telemetry Flow</span>
            </h2>
            <p className="text-slate-400 max-w-2xl mx-auto">
              How analog sensor voltages are digitized, processed into physical movement, and packaged into JSON payloads for the cloud.
            </p>
          </div>

          <MLPipeline />

          <div className="grid lg:grid-cols-2 gap-12 mt-20 max-w-6xl mx-auto items-center">
            {/* Firmware Code Block */}
            <motion.div 
              initial={{ opacity: 0, x: -30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="w-full"
            >
              <FirmwareBlock />
            </motion.div>

            {/* Firmware Explanation */}
            <motion.div 
              initial={{ opacity: 0, x: 30 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}
              className="space-y-8"
            >
              <div className="flex gap-4">
                <div className="mt-1"><RotateCcw className="w-6 h-6 text-amber-500" /></div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">PID-Style Tracking Loop</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    The ESP32 reads the LDR matrix and calculates the differential between opposite sides. If the differential exceeds a predefined deadband threshold, the servos actuate to re-center the light source, mimicking a basic Proportional control loop.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="mt-1"><Activity className="w-6 h-6 text-orange-500" /></div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">Efficiency Tracking</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    While tracking, the INA219 sensor constantly measures the panel's electrical yield. This proves the system's viability by comparing the active-tracking Wattage against a stationary baseline model.
                  </p>
                </div>
              </div>

              <div className="flex gap-4">
                <div className="mt-1"><Server className="w-6 h-6 text-blue-500" /></div>
                <div>
                  <h3 className="text-xl font-bold text-white mb-2">MQTT Pub/Sub Telemetry</h3>
                  <p className="text-slate-400 text-sm leading-relaxed">
                    Data isn't trapped on the device. Every 5 seconds, a lightweight JSON payload containing voltage, current, temperature, and UV index is published to an MQTT broker, feeding remote dashboards.
                  </p>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* --- PROCEED TO SIMULATION --- */}
      <section className="relative z-10 max-w-4xl mx-auto px-6 pt-32 text-center">
        <motion.div initial={{ opacity: 0, scale: 0.9 }} whileInView={{ opacity: 1, scale: 1 }} viewport={{ once: true }} className="bg-gradient-to-b from-amber-900/20 to-transparent border border-amber-500/20 p-12 rounded-3xl">
          <h2 className="text-3xl font-black uppercase text-white mb-4">Ready to test the system?</h2>
          <p className="text-slate-400 mb-8 max-w-lg mx-auto">
            Step into the interactive simulator. Take manual control of the dual-axis tracker, maximize energy output, and brace for extreme weather events.
          </p>
          <button 
            onClick={() => navigate('/simulation')}
            className="inline-flex items-center gap-3 px-8 py-4 bg-amber-500 text-slate-950 font-black uppercase tracking-widest rounded-xl hover:bg-amber-400 hover:shadow-[0_0_30px_rgba(245,158,11,0.5)] transition-all"
          >
            Launch Interactive Engine <ArrowLeft className="w-5 h-5 rotate-180" />
          </button>
        </motion.div>
      </section>

    </div>
  );
}

// Reuse the DataPipeline component mapping to MLPipeline for ease
const MLPipeline = DataPipeline;