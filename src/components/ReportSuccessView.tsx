import React from 'react';
import { 
  CheckCircle2, 
  Sparkles, 
  ArrowRight, 
  MapPin, 
  Layers, 
  Building2, 
  AlertTriangle 
} from 'lucide-react';
import { motion } from 'motion/react';
import { CivicIncident } from '../types';

interface ReportSuccessViewProps {
  incident: CivicIncident | null;
  onTrackReports: () => void;
  onReset: () => void;
}

export function ReportSuccessView({ 
  incident, 
  onTrackReports,
  onReset
}: ReportSuccessViewProps) {
  if (!incident) return null;

  const severityColors = {
    low: { bg: 'bg-green-50 text-green-700 border-green-150', text: 'Low' },
    medium: { bg: 'bg-blue-50 text-blue-700 border-blue-150', text: 'Medium' },
    high: { bg: 'bg-amber-50 text-amber-700 border-amber-250', text: 'High' },
    critical: { bg: 'bg-rose-50 text-rose-700 border-rose-250 animate-pulse', text: 'Critical' },
  };

  const currentSeverity = (incident.severity?.toLowerCase() || 'medium') as keyof typeof severityColors;
  const severityStyle = severityColors[currentSeverity] || severityColors.medium;

  return (
    <motion.div 
      initial={{ scale: 0.98, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className="relative w-full max-w-sm mx-auto rounded-[24px] bg-white border border-slate-150 shadow-2xl p-5 text-left my-6"
    >
      {/* AI Sparkles & Success Header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="p-3 bg-indigo-50 text-indigo-600 rounded-2xl relative">
          <CheckCircle2 className="w-6 h-6" />
          <Sparkles className="w-3.5 h-3.5 absolute -top-1 -right-1 text-amber-500 fill-amber-500 animate-pulse" />
        </div>
        <div>
          <span className="text-[10px] font-mono font-bold text-indigo-600 uppercase tracking-widest block">REPORT FILED SECURELY</span>
          <h3 className="text-lg font-black text-slate-900 leading-tight">CivicPulse AI Triage Routing</h3>
        </div>
      </div>

      {/* Incident Summary Card */}
      <div className="bg-slate-50 border border-slate-150 p-4 rounded-2xl space-y-2 mb-6">
        <div className="flex items-center justify-between">
          <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-wider">{incident.id}</span>
          <span className="text-[10px] font-mono text-slate-400">{incident.timestamp.split('T')[0]}</span>
        </div>
        <h4 className="text-sm font-extrabold text-slate-900 leading-snug">{incident.title}</h4>
        <div className="flex items-center gap-1 text-slate-500 text-[10px] font-semibold uppercase">
          <MapPin className="w-3.5 h-3.5 shrink-0 text-slate-400" />
          <span>{incident.ward}</span>
        </div>
      </div>

      {/* AI Analysis Outcomes */}
      <div className="space-y-5">
        
        {/* 1. Criticality & Routing Status */}
        <div className="grid grid-cols-2 gap-3">
          <div className="border border-slate-150 p-3 rounded-xl bg-white space-y-1">
            <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider block">Assessed Criticality</span>
            <div className="flex items-center gap-1.5">
              <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${severityStyle.bg}`}>
                {severityStyle.text}
              </span>
            </div>
          </div>

          <div className="border border-slate-150 p-3 rounded-xl bg-white space-y-1 flex flex-col">
            <span className="text-[8px] font-mono font-bold text-slate-400 uppercase tracking-wider block">AI Dispatch Choice</span>
            <span className={`text-[9px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full w-fit ${
              incident.aiAnalysis?.decision === 'Government' 
                ? 'bg-blue-50 text-blue-700 border border-blue-150' 
                : 'bg-yellow-50 text-yellow-700 border border-yellow-150'
            }`}>
              {incident.aiAnalysis?.decision === 'Government' ? 'GOV DISPATCH' : 'NEIGHBOR VOTE'}
            </span>
          </div>
        </div>

        {/* 2. What did the AI say? (AI Reason & Logic) */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1 text-slate-400">
            <Building2 className="w-3.5 h-3.5 text-indigo-500" />
            <span className="text-[9px] font-mono font-bold uppercase tracking-widest">AI Agent Analysis & Justification</span>
          </div>
          <div className="bg-indigo-50/50 border border-indigo-100 p-4 rounded-2xl">
            <p className="text-xs text-slate-700 leading-relaxed font-sans font-medium">
              {incident.aiAnalysis?.reason || "Incident registered in global civic registry. Awaiting neighborhood verification to route to active dispatch desks."}
            </p>
          </div>
        </div>

        {/* 3. Automatic Department routing */}
        {incident.aiAnalysis?.assignedDepartments && incident.aiAnalysis.assignedDepartments.length > 0 && (
          <div className="space-y-1.5">
            <span className="text-[9px] font-mono font-bold text-slate-400 uppercase tracking-widest block">TARGET DEPARTMENTS DISPATCHED</span>
            <div className="flex flex-wrap gap-1.5">
              {incident.aiAnalysis.assignedDepartments.map((office, index) => (
                <span 
                  key={index} 
                  className="text-[9px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 px-2 py-0.5 rounded-lg"
                >
                  🏢 {office}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Feedback to Reporter */}
        {incident.aiAnalysis?.feedbackToReporter && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-slate-400">
              <Sparkles className="w-3.5 h-3.5 text-indigo-500" />
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest">Message for You</span>
            </div>
            <div className="bg-indigo-50 border border-indigo-100 p-4 rounded-2xl">
              <p className="text-xs text-indigo-900 leading-relaxed font-sans font-medium">
                {incident.aiAnalysis.feedbackToReporter}
              </p>
            </div>
          </div>
        )}

        {/* 4. Safety Action Guidelines */}
        {incident.aiAnalysis?.precautions && incident.aiAnalysis.precautions.length > 0 && (
          <div className="space-y-1.5">
            <div className="flex items-center gap-1 text-slate-400">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-500" />
              <span className="text-[9px] font-mono font-bold uppercase tracking-widest">Safety Precautions</span>
            </div>
            <ul className="list-disc list-inside text-[11px] text-slate-600 font-medium space-y-0.5 pl-0.5">
              {incident.aiAnalysis.precautions.map((rec, idx) => (
                <li key={idx} className="font-sans">{rec}</li>
              ))}
            </ul>
          </div>
        )}

      </div>

      {/* CTA Actions */}
      <div className="flex flex-col sm:flex-row gap-2 mt-8 pt-4 border-t border-slate-100">
        <button
          onClick={onTrackReports}
          className="w-full sm:flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-black text-xs uppercase tracking-widest py-3 px-4 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md cursor-pointer"
        >
          Track Resolution Timeline
          <ArrowRight className="w-4 h-4" />
        </button>
        
        <button
          onClick={onReset}
          className="w-full sm:w-auto bg-slate-100 hover:bg-slate-200 text-slate-700 font-black text-xs uppercase tracking-widest py-3 px-6 rounded-2xl transition-all cursor-pointer"
        >
          Report Another
        </button>
      </div>
    </motion.div>
  );
}
