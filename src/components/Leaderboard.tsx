import React from 'react';
import { Trophy, Medal, Award, TrendingUp, Users, Target } from 'lucide-react';
import { GovernmentEmployee } from '../types';

interface LeaderboardProps {
  employees: GovernmentEmployee[];
  currentEmployee: GovernmentEmployee;
}

export const Leaderboard: React.FC<LeaderboardProps> = ({ employees, currentEmployee }) => {
  // Filter employees of the same rank/designation group
  const sameRankEmployees = employees
    .filter(e => !e.isVacant && e.designation === currentEmployee.designation)
    .sort((a, b) => (b.reputationPoints || 0) - (a.reputationPoints || 0));

  const rank = sameRankEmployees.findIndex(e => e.id === currentEmployee.id) + 1;

  const getRankIcon = (index: number) => {
    switch (index) {
      case 0: return <Trophy className="w-5 h-5 text-amber-500" />;
      case 1: return <Medal className="w-5 h-5 text-slate-400" />;
      case 2: return <Award className="w-5 h-5 text-amber-700" />;
      default: return <span className="text-xs font-mono font-bold text-slate-400 w-5 text-center">#{index + 1}</span>;
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* My Rank Summary */}
      <div className="bg-indigo-600 rounded-[32px] p-8 text-white shadow-xl shadow-indigo-100 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full blur-3xl -mr-20 -mt-20" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h3 className="text-2xl font-black tracking-tight">Your Performance Standing</h3>
            <p className="text-indigo-100 text-sm font-medium">Ranked against other {currentEmployee.designation}s</p>
          </div>
          <div className="flex items-center gap-8">
            <div className="text-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-1">Current Rank</p>
              <p className="text-4xl font-black">#{rank}</p>
            </div>
            <div className="w-px h-12 bg-indigo-500/50" />
            <div className="text-center">
              <p className="text-[10px] font-black uppercase tracking-widest text-indigo-200 mb-1">Reputation</p>
              <p className="text-4xl font-black">{currentEmployee.reputationPoints || 0}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Leaderboard Table */}
      <div className="bg-white border border-slate-200 rounded-[32px] shadow-sm overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Users className="w-5 h-5 text-indigo-600" />
            <h4 className="text-sm font-black text-slate-900 uppercase tracking-tight">Peer Leaderboard</h4>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 bg-slate-50 rounded-full">
            <TrendingUp className="w-3.5 h-3.5 text-emerald-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Live Ranking</span>
          </div>
        </div>

        <div className="divide-y divide-slate-50">
          {sameRankEmployees.map((emp, index) => {
            const isMe = emp.id === currentEmployee.id;
            return (
              <div 
                key={emp.id} 
                className={`px-8 py-5 flex items-center justify-between transition-colors ${isMe ? 'bg-indigo-50/30' : 'hover:bg-slate-50/50'}`}
              >
                <div className="flex items-center gap-6">
                  <div className="w-8 flex justify-center">
                    {getRankIcon(index)}
                  </div>
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm ${isMe ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-500'}`}>
                      {emp.name[0]}
                    </div>
                    <div>
                      <h5 className="text-sm font-black text-slate-900 leading-none mb-1">
                        {emp.name} {isMe && <span className="text-[9px] bg-indigo-100 text-indigo-600 px-1.5 py-0.5 rounded ml-1.5">YOU</span>}
                      </h5>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{emp.department}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-black text-slate-900 leading-none mb-1">{emp.reputationPoints || 0}</p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest">Points</p>
                  </div>
                  {index < rank - 1 && (
                    <div className="w-8 h-8 rounded-full bg-emerald-50 flex items-center justify-center text-emerald-600">
                      <Target className="w-4 h-4" />
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
        
        {sameRankEmployees.length === 0 && (
          <div className="p-12 text-center">
            <p className="text-sm text-slate-400 font-medium">No peer data available for this designation.</p>
          </div>
        )}
      </div>
    </div>
  );
};
