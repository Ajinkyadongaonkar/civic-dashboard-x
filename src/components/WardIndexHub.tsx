import React from 'react';
import { ArrowLeft, ShieldAlert } from 'lucide-react';

export function WardIndexHub({ setActiveTab }: { setActiveTab: (tab: string) => void }) {
  const parameters = [
    { name: 'Cleanliness', score: 85 },
    { name: 'Crime', score: 92 },
    { name: 'Roads', score: 78 },
    { name: 'Streetlights', score: 88 },
    { name: 'Animal Safety', score: 75 },
    { name: 'Waste Management', score: 82 },
    { name: 'Water Management', score: 79 },
    { name: 'Greenery & Ecology', score: 90 },
    { 
      name: 'Public Safety', 
      score: 87,
      subCategories: [
        { name: 'Women\'s Safety', score: 89 }
      ]
    },
  ];

  return (
    <div className="p-6 space-y-6" id="ward-index-hub">
      <div className="flex items-center space-x-3">
        <button
          onClick={() => setActiveTab('home')}
          className="p-2 bg-slate-100 rounded-full hover:bg-slate-200 cursor-pointer"
        >
          <ArrowLeft className="w-5 h-5 text-slate-600" />
        </button>
        <h2 className="text-xl font-extrabold text-slate-900">Ward Index</h2>
      </div>

      <div className="space-y-4">
        {parameters.map((param) => (
          <div key={param.name} className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
            <div className="flex justify-between items-center mb-2">
              <span className="font-bold text-slate-700">{param.name}</span>
              <span className="font-mono text-lg font-extrabold text-indigo-600">{param.score}/100</span>
            </div>
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
              <div className="h-full bg-indigo-500" style={{ width: `${param.score}%` }} />
            </div>
            
            {param.subCategories && (
              <div className="mt-4 pt-4 border-t border-slate-100 space-y-2">
                {param.subCategories.map((sub) => (
                  <div key={sub.name} className="flex justify-between items-center">
                    <span className="text-sm font-semibold text-slate-600 pl-4">• {sub.name}</span>
                    <span className="font-mono text-sm font-bold text-indigo-500">{sub.score}/100</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
