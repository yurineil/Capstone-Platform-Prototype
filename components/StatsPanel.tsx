import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';
import { SortLog, SystemState } from '../types';

interface StatsPanelProps {
  logs: SortLog[];
  stats: SystemState;
}

const COLORS = ['#22c55e', '#ef4444'];

export const StatsPanel: React.FC<StatsPanelProps> = ({ logs, stats }) => {
  const pieData = [
    { name: 'Good', value: stats.goodCount },
    { name: 'Bad', value: stats.badCount },
  ];

  // Group logs by minute for a "live" feel (mocking time buckets)
  const recentLogs = logs.slice(-10);

  return (
    <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 flex flex-col h-full">
      <h2 className="text-lg font-bold text-gray-800 mb-4 flex items-center gap-2">
        <span className="w-2 h-6 bg-blue-600 rounded-full"></span>
        Production Analytics
      </h2>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
        <div className="h-48">
          <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Yield Distribution</h3>
          {stats.totalSorted > 0 ? (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={40}
                  outerRadius={60}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend verticalAlign="bottom" height={36}/>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex items-center justify-center h-full text-gray-400 text-sm">No data yet</div>
          )}
        </div>

        <div className="flex flex-col gap-3">
          <div className="bg-green-50 p-3 rounded-lg border border-green-100">
             <div className="text-green-800 text-xs font-bold uppercase">Accepted</div>
             <div className="text-2xl font-mono font-bold text-green-600">{stats.goodCount}</div>
          </div>
          <div className="bg-red-50 p-3 rounded-lg border border-red-100">
             <div className="text-red-800 text-xs font-bold uppercase">Rejected</div>
             <div className="text-2xl font-mono font-bold text-red-600">{stats.badCount}</div>
          </div>
          <div className="bg-blue-50 p-3 rounded-lg border border-blue-100">
             <div className="text-blue-800 text-xs font-bold uppercase">Total Sorted</div>
             <div className="text-2xl font-mono font-bold text-blue-600">{stats.totalSorted}</div>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-hidden flex flex-col">
        <h3 className="text-xs font-semibold text-gray-500 uppercase mb-2">Inspection Log</h3>
        <div className="overflow-y-auto flex-1 pr-2 space-y-2 text-sm">
          {recentLogs.slice().reverse().map((log) => (
            <div key={log.id} className="flex items-start gap-2 p-2 bg-gray-50 rounded border border-gray-100">
              <span className={`px-1.5 py-0.5 rounded text-[10px] font-bold ${log.result === 'GOOD' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
                {log.result}
              </span>
              <div className="flex-1 min-w-0">
                <p className="text-gray-600 text-xs truncate font-medium">{log.reasoning}</p>
                <p className="text-gray-400 text-[10px] truncate">{log.traits}</p>
              </div>
              <span className="text-gray-300 text-[10px] font-mono whitespace-nowrap">
                {log.timestamp.toLocaleTimeString([], { second: '2-digit', minute: '2-digit' })}
              </span>
            </div>
          ))}
          {recentLogs.length === 0 && (
             <p className="text-gray-400 italic text-center py-4">Waiting for incoming cabbages...</p>
          )}
        </div>
      </div>
    </div>
  );
};
