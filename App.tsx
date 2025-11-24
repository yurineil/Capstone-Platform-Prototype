import React, { useState, useEffect, useRef, useCallback } from 'react';
import { ConveyorSystem } from './components/ConveyorSystem';
import { LcdDisplay } from './components/LcdDisplay';
import { StatsPanel } from './components/StatsPanel';
import { inspectCabbage } from './services/geminiService';
import { Cabbage, CabbageQuality, SortLog, SystemState } from './types';
import { BELT_LENGTH_CM, INSPECTION_POINT, SAMPLE_CABBAGES, SORT_POINT } from './constants';
import { Play, Pause, Plus, RefreshCw, Settings, Info } from 'lucide-react';

const App: React.FC = () => {
  // --- State ---
  const [cabbages, setCabbages] = useState<Cabbage[]>([]);
  const [logs, setLogs] = useState<SortLog[]>([]);
  const [systemState, setSystemState] = useState<SystemState>({
    isRunning: false,
    isInspecting: false,
    conveyorSpeed: 3, // Speed multiplier
    autoSpawn: false,
    totalSorted: 0,
    goodCount: 0,
    badCount: 0,
  });
  
  const [lcdMessage, setLcdMessage] = useState({ line1: "SYSTEM READY", line2: "WAITING..." });
  const [flashActive, setFlashActive] = useState(false);
  const [showApiKeyModal, setShowApiKeyModal] = useState(false);
  
  // Refs for loop management
  const lastTickRef = useRef<number>(0);
  const animationFrameRef = useRef<number>(0);

  // --- Logic ---

  const spawnCabbage = useCallback(() => {
    const template = SAMPLE_CABBAGES[Math.floor(Math.random() * SAMPLE_CABBAGES.length)];
    const newCabbage: Cabbage = {
      id: Math.random().toString(36).substr(2, 9),
      position: 0,
      visualTraits: template.traits,
      actualQuality: template.quality,
      assessedQuality: 'UNKNOWN',
      inspectionStatus: 'PENDING',
    };
    setCabbages(prev => [...prev, newCabbage]);
    setLcdMessage({ line1: "NEW ITEM", line2: "DETECTED" });
  }, []);

  const handleInspection = async (cabbage: Cabbage) => {
    // Pause belt ideally, but for smooth UI we just set inspecting flag
    setSystemState(prev => ({ ...prev, isInspecting: true }));
    setLcdMessage({ line1: "INSPECTING...", line2: "ANALYZING IMG" });
    setFlashActive(true);
    setTimeout(() => setFlashActive(false), 200);

    // Call Gemini
    const result = await inspectCabbage(cabbage.visualTraits);

    // Update Cabbage
    setCabbages(prev => prev.map(c => {
        if (c.id === cabbage.id) {
            return {
                ...c,
                assessedQuality: result.classification,
                inspectionStatus: result.classification === 'GOOD' ? 'SORTED_GOOD' : 'SORTED_BAD' // Logic handled at sort point usually, but simplified here
            };
        }
        return c;
    }));

    // Update Logs
    const newLog: SortLog = {
        id: Math.random().toString(36),
        timestamp: new Date(),
        result: result.classification,
        reasoning: result.reasoning,
        traits: cabbage.visualTraits
    };
    setLogs(prev => [...prev, newLog]);

    // Update LCD
    setLcdMessage({ 
        line1: `RESULT: ${result.classification}`, 
        line2: result.reasoning.toUpperCase().substring(0, 16) 
    });

    setSystemState(prev => ({ ...prev, isInspecting: false }));
  };

  const updatePhysics = (timestamp: number) => {
    if (!lastTickRef.current) lastTickRef.current = timestamp;
    const delta = timestamp - lastTickRef.current;
    lastTickRef.current = timestamp;

    if (!systemState.isRunning) return;

    setCabbages(prevCabbages => {
      const nextCabbages: Cabbage[] = [];
      let updatedStats = { ...systemState };
      let statsChanged = false;

      prevCabbages.forEach(cabbage => {
        let newPos = cabbage.position + (0.01 * delta * systemState.conveyorSpeed);

        // Inspection Logic
        const wasBeforeInspection = cabbage.position < INSPECTION_POINT;
        const isAfterInspection = newPos >= INSPECTION_POINT;
        
        if (wasBeforeInspection && isAfterInspection && cabbage.inspectionStatus === 'PENDING') {
            // Trigger inspection
            // We set status to inspecting immediately so we don't trigger again
            cabbage.inspectionStatus = 'INSPECTING'; 
            handleInspection(cabbage); 
        }

        // Sorting Logic (Visual removal)
        if (cabbage.position > 110) {
            // Remove from belt, update counts
            if (cabbage.assessedQuality === 'GOOD') {
                updatedStats.goodCount++;
                updatedStats.totalSorted++;
                statsChanged = true;
            } else if (cabbage.assessedQuality === 'BAD') {
                updatedStats.badCount++;
                updatedStats.totalSorted++;
                statsChanged = true;
            }
            return; // Don't add back to array (remove)
        }

        nextCabbages.push({ ...cabbage, position: newPos });
      });

      if (statsChanged) {
        setSystemState(prev => ({ 
            ...prev, 
            goodCount: updatedStats.goodCount, 
            badCount: updatedStats.badCount, 
            totalSorted: updatedStats.totalSorted 
        }));
      }

      return nextCabbages;
    });
  };

  const tick = (timestamp: number) => {
    updatePhysics(timestamp);
    animationFrameRef.current = requestAnimationFrame(tick);
  };

  useEffect(() => {
    animationFrameRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(animationFrameRef.current);
  }, [systemState.isRunning, systemState.conveyorSpeed]);

  // Auto Spawn Logic
  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (systemState.isRunning && systemState.autoSpawn) {
        interval = setInterval(() => {
            if (cabbages.length < 5) { // Limit max items
                spawnCabbage();
            }
        }, 3000);
    }
    return () => clearInterval(interval);
  }, [systemState.isRunning, systemState.autoSpawn, cabbages.length, spawnCabbage]);


  // --- UI Handlers ---

  const toggleSystem = () => {
    setSystemState(prev => {
        const newState = !prev.isRunning;
        setLcdMessage(newState ? { line1: "SYSTEM ACTIVE", line2: "CONVEYOR ON" } : { line1: "SYSTEM PAUSED", line2: "CONVEYOR HALT" });
        return { ...prev, isRunning: newState };
    });
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-100">
      
      {/* Header / Navbar */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center text-white font-bold font-mono">
                    A
                </div>
                <div>
                    <h1 className="text-xl font-bold tracking-tight text-gray-900">ACCS Control Deck</h1>
                    <p className="text-xs text-gray-500 font-medium">Automated Cabbage Classifier & Sorter</p>
                </div>
            </div>
            
            <div className="flex items-center gap-4">
               {!process.env.API_KEY && (
                   <span className="text-xs font-semibold text-amber-600 bg-amber-50 px-2 py-1 rounded border border-amber-200">
                      Demo Mode (No API Key)
                   </span>
               )}
               <button className="text-gray-400 hover:text-gray-600 transition-colors">
                   <Settings size={20} />
               </button>
            </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
         <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            
            {/* Left Column: Controls & Hardware Status */}
            <div className="lg:col-span-3 space-y-6">
               
               {/* LCD Panel */}
               <section className="bg-gray-900 p-4 rounded-xl border border-gray-800 shadow-xl">
                  <h3 className="text-gray-400 text-xs font-bold uppercase mb-3 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                    Hardware Monitor
                  </h3>
                  <div className="flex justify-center mb-4">
                    <LcdDisplay line1={lcdMessage.line1} line2={lcdMessage.line2} backlight={systemState.isInspecting ? 'green' : 'blue'} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-xs text-gray-500 font-mono">
                     <div className="flex justify-between"><span>MOTOR:</span> <span className={systemState.isRunning ? 'text-green-400' : 'text-red-400'}>{systemState.isRunning ? 'ON' : 'OFF'}</span></div>
                     <div className="flex justify-between"><span>SERVO:</span> <span className="text-blue-400">RDY</span></div>
                     <div className="flex justify-between"><span>CAM:</span> <span className={flashActive ? 'text-white' : 'text-gray-400'}>{flashActive ? 'ACT' : 'IDLE'}</span></div>
                     <div className="flex justify-between"><span>AI:</span> <span className="text-purple-400">V2.5</span></div>
                  </div>
               </section>

               {/* Manual Controls */}
               <section className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
                  <h3 className="text-gray-800 font-bold mb-4">Manual Override</h3>
                  
                  <div className="space-y-4">
                     <button 
                        onClick={toggleSystem}
                        className={`w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg font-bold transition-all shadow-sm ${
                            systemState.isRunning 
                            ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 border border-amber-300' 
                            : 'bg-green-600 text-white hover:bg-green-700 hover:shadow-md'
                        }`}
                     >
                        {systemState.isRunning ? <Pause size={18} /> : <Play size={18} />}
                        {systemState.isRunning ? 'STOP CONVEYOR' : 'START CONVEYOR'}
                     </button>

                     <button 
                        onClick={spawnCabbage}
                        disabled={!systemState.isRunning}
                        className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-lg bg-gray-100 text-gray-700 font-semibold hover:bg-gray-200 border border-gray-200 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                     >
                        <Plus size={18} />
                        SPAWN CABBAGE
                     </button>

                     <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                        <label className="text-sm font-medium text-gray-600">Auto-Feed Mode</label>
                        <button 
                            onClick={() => setSystemState(s => ({ ...s, autoSpawn: !s.autoSpawn }))}
                            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${systemState.autoSpawn ? 'bg-blue-600' : 'bg-gray-200'}`}
                        >
                            <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${systemState.autoSpawn ? 'translate-x-6' : 'translate-x-1'}`} />
                        </button>
                     </div>
                     
                     <div className="pt-2">
                         <label className="text-xs font-bold text-gray-400 uppercase">Belt Speed</label>
                         <input 
                            type="range" 
                            min="1" 
                            max="10" 
                            value={systemState.conveyorSpeed}
                            onChange={(e) => setSystemState(s => ({ ...s, conveyorSpeed: parseInt(e.target.value) }))}
                            className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer mt-2 accent-blue-600"
                         />
                     </div>
                  </div>
               </section>
            </div>

            {/* Middle Column: The Digital Twin */}
            <div className="lg:col-span-9 flex flex-col gap-6">
                <ConveyorSystem 
                    cabbages={cabbages} 
                    isInspecting={systemState.isInspecting} 
                    flashActive={flashActive}
                />
                
                {/* Analytics Panel takes remaining height */}
                <div className="flex-1 min-h-[300px]">
                    <StatsPanel logs={logs} stats={systemState} />
                </div>
            </div>

         </div>
      </main>
      
      {/* Key Selection Modal would go here if needed, but per instructions we assume env var */}
    </div>
  );
};

export default App;