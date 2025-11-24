import React from 'react';

interface LcdDisplayProps {
  line1: string;
  line2: string;
  backlight?: 'blue' | 'green' | 'red';
}

export const LcdDisplay: React.FC<LcdDisplayProps> = ({ line1, line2, backlight = 'blue' }) => {
  const bgColors = {
    blue: 'bg-blue-900',
    green: 'bg-green-900',
    red: 'bg-red-900',
  };

  const textColors = {
    blue: 'text-blue-100',
    green: 'text-green-100',
    red: 'text-red-100',
  };

  return (
    <div className={`border-4 border-gray-700 rounded-lg p-1 w-full max-w-xs shadow-inner bg-gray-800`}>
      <div className={`${bgColors[backlight]} ${textColors[backlight]} p-2 rounded lcd-font shadow-[inset_0_0_10px_rgba(0,0,0,0.5)]`}>
        <div className="whitespace-pre overflow-hidden h-6 leading-6 tracking-widest uppercase truncate">{line1}</div>
        <div className="whitespace-pre overflow-hidden h-6 leading-6 tracking-widest uppercase truncate">{line2}</div>
      </div>
    </div>
  );
};
