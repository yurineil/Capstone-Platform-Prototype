import React from 'react';
import { Cabbage, CabbageQuality } from '../types';
import { INSPECTION_POINT, SORT_POINT } from '../constants';
import { Camera, Zap } from 'lucide-react';

interface ConveyorSystemProps {
  cabbages: Cabbage[];
  isInspecting: boolean;
  flashActive: boolean;
}

const CabbageIcon: React.FC<{ quality: CabbageQuality, visualTraits: string }> = ({ quality, visualTraits }) => {
  // Determine color based on traits/quality logic purely for visualization
  // In a real app, this might use the image URL.
  const isBad = visualTraits.toLowerCase().includes('yellow') || visualTraits.toLowerCase().includes('wilt') || quality === 'BAD';
  
  return (
    <div className="relative group cursor-help">
      <div 
        className={`w-12 h-12 rounded-full shadow-lg border-2 flex items-center justify-center
        ${isBad ? 'bg-yellow-700 border-yellow-900' : 'bg-green-500 border-green-800'}
        transform transition-all duration-300
        `}
      >
        <div className="opacity-50 text-xs font-bold text-white/80">
          {isBad ? 'XXX' : '###'}
        </div>
        {/* Leaf details */}
        <div className={`absolute top-1 left-2 w-8 h-8 rounded-full border border-white/20 ${isBad ? 'bg-yellow-600' : 'bg-green-400'}`}></div>
      </div>
      
      {/* Tooltip */}
      <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 bg-black/90 text-white text-xs p-2 rounded opacity-0 group-hover:opacity-100 pointer-events-none z-50 transition-opacity">
        {visualTraits}
      </div>
    </div>
  );
};

export const ConveyorSystem: React.FC<ConveyorSystemProps> = ({ cabbages, isInspecting, flashActive }) => {
  return (
    <div className="relative w-full aspect-[2/1] md:aspect-[2.5/1] bg-amber-50 rounded-xl overflow-hidden border border-gray-200 shadow-xl wood-pattern p-8 flex flex-col items-center justify-center">
      
      {/* Main Machine Frame */}
      <div className="relative w-full max-w-4xl h-48 bg-transparent">
        
        {/* Legs */}
        <div className="absolute bottom-0 left-[10%] w-4 h-full bg-blue-700 rounded-b-md"></div>
        <div className="absolute bottom-0 right-[10%] w-4 h-full bg-blue-700 rounded-b-md"></div>

        {/* Conveyor Bed (Blue Aluminum Profile) */}
        <div className="absolute top-1/2 -translate-y-1/2 w-full h-24 bg-blue-800 rounded-md border-y-4 border-blue-600 shadow-2xl overflow-hidden flex items-center">
           {/* Belt */}
           <div className={`w-full h-16 bg-gray-800 relative overflow-hidden`}>
              {/* Moving Texture */}
              <div className="absolute inset-0 belt-animation opacity-30"></div>
              
              {/* Rollers */}
              <div className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-gray-600 border-2 border-gray-500 shadow-inner"></div>
              <div className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-gray-600 border-2 border-gray-500 shadow-inner"></div>

              {/* Items on Belt */}
              {cabbages.map((cabbage) => {
                // If sorted, we handle visibility differently (maybe animate out)
                if (cabbage.position > 95) return null; 

                return (
                  <div
                    key={cabbage.id}
                    className="absolute top-1/2 -translate-y-1/2 transition-all duration-100 ease-linear z-10"
                    style={{ left: `${cabbage.position}%` }}
                  >
                    <CabbageIcon quality={cabbage.actualQuality} visualTraits={cabbage.visualTraits} />
                    {cabbage.assessedQuality !== 'UNKNOWN' && (
                       <div className={`absolute -top-6 left-1/2 -translate-x-1/2 text-[10px] font-bold px-1 rounded ${cabbage.assessedQuality === 'GOOD' ? 'bg-green-500 text-white' : 'bg-red-500 text-white'}`}>
                         {cabbage.assessedQuality}
                       </div>
                    )}
                  </div>
                );
              })}
           </div>
        </div>

        {/* Gantry / Inspection Zone */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-full pointer-events-none">
           {/* Vertical Posts */}
           <div className="absolute bottom-1/2 left-0 w-4 h-48 bg-blue-700 rounded-t-md origin-bottom scale-y-75"></div>
           <div className="absolute bottom-1/2 right-0 w-4 h-48 bg-blue-700 rounded-t-md origin-bottom scale-y-75"></div>
           {/* Crossbar */}
           <div className="absolute top-[25%] left-0 w-full h-4 bg-blue-600 shadow-md flex justify-center items-center">
              {/* Camera */}
              <div className="relative bg-black w-8 h-8 rounded-full border-2 border-gray-600 flex items-center justify-center shadow-lg mt-8 z-20">
                 <Camera size={16} className="text-gray-400" />
                 {/* Lens Reflection */}
                 <div className="absolute w-2 h-2 bg-blue-400 rounded-full opacity-50 top-1 right-2"></div>
              </div>
           </div>
           
           {/* Flash Light Effect */}
           <div 
             className={`absolute top-[40%] left-1/2 -translate-x-1/2 w-12 h-32 bg-white blur-xl transition-opacity duration-100 z-30 mix-blend-overlay ${flashActive ? 'opacity-80' : 'opacity-0'}`}
           ></div>

           {/* Sensor */}
           <div className="absolute top-[55%] -left-8 bg-blue-500 w-6 h-6 rounded flex items-center justify-center shadow">
             <div className="w-2 h-2 bg-gray-200 rounded-full mr-1"></div>
             <div className="w-2 h-2 bg-gray-200 rounded-full"></div>
           </div>
        </div>

        {/* Sorting Arms */}
        <div className="absolute top-1/2 -translate-y-1/2 right-[10%] w-16 h-24 pointer-events-none">
            {/* Servo Arm 1 (Good Pusher) */}
             <div className={`absolute top-0 right-0 w-2 h-12 bg-gray-400 origin-bottom transition-transform duration-300 ${cabbages.some(c => c.inspectionStatus === 'SORTED_BAD' && c.position > 88) ? 'rotate-[-45deg]' : 'rotate-0'}`}></div>
             
             {/* Servo Arm 2 (Bad Pusher) */}
             <div className={`absolute bottom-0 right-0 w-2 h-12 bg-gray-400 origin-top transition-transform duration-300 ${cabbages.some(c => c.inspectionStatus === 'SORTED_GOOD' && c.position > 88) ? 'rotate-[45deg]' : 'rotate-0'}`}></div>
        </div>
      </div>

      {/* Bins */}
      <div className="absolute bottom-4 right-[5%] flex gap-8 z-0">
          <div className="w-24 h-24 bg-[#d4c5a9] border-4 border-[#c2b295] rounded-sm relative flex items-center justify-center shadow-inner transform rotate-2">
             <span className="text-red-600 font-bold font-marker -rotate-12 text-xl handwriting">BAD</span>
             {/* Filled count visual */}
             <div className="absolute bottom-0 w-full bg-gray-800/10 h-1/2 pointer-events-none"></div>
          </div>
          <div className="w-24 h-24 bg-[#d4c5a9] border-4 border-[#c2b295] rounded-sm relative flex items-center justify-center shadow-inner transform -rotate-2">
             <span className="text-green-600 font-bold font-marker -rotate-6 text-xl handwriting">GOOD</span>
             <div className="absolute bottom-0 w-full bg-gray-800/10 h-1/2 pointer-events-none"></div>
          </div>
      </div>
      
    </div>
  );
};
