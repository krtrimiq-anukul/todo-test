import { CheckCircle, Clock, AlertCircle, Award } from "lucide-react";
import { Stats } from "../types";

interface TodoStatsProps {
  stats: Stats;
}

export default function TodoStats({ stats }: TodoStatsProps) {
  const { total, completed, pending, highPriority, completionRate } = stats;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8" id="stats-dashboard">
      {/* Total Tasks Card */}
      <div 
        id="stat-card-total"
        className="relative overflow-hidden bg-white border border-[#E8E8DF] rounded-[24px] p-6 shadow-xs transition-all duration-300 hover:shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-sans font-medium uppercase tracking-widest opacity-60">Total Tasks</p>
            <h3 className="text-3xl font-serif font-bold text-[#333322] mt-1">{total}</h3>
          </div>
          <div className="p-3 bg-[#F5F5F0] rounded-full text-[#5A5A40] border border-[#E8E8DF]">
            <Award className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-xs font-sans opacity-70 gap-1.5">
          <span className="font-semibold text-[#333322]">{completed}</span>
          <span>completed •</span>
          <span className="font-semibold text-[#333322]">{pending}</span>
          <span>pending</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#F5F5F0]">
          <div 
            className="h-full bg-[#5A5A40] transition-all duration-500" 
            style={{ width: `${total > 0 ? (completed / total) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* Completion Rate Card */}
      <div 
        id="stat-card-completion"
        className="relative overflow-hidden bg-white border border-[#E8E8DF] rounded-[24px] p-6 shadow-xs transition-all duration-300 hover:shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-sans font-medium uppercase tracking-widest opacity-60">Completion</p>
            <h3 className="text-3xl font-serif font-bold text-[#333322] mt-1">{completionRate}%</h3>
          </div>
          <div className="p-3 bg-[#E8E8DF] rounded-full text-[#5A5A40]">
            <CheckCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-5 flex items-center">
          <div className="w-full bg-[#F5F5F0] rounded-full h-1">
            <div 
              className="bg-[#5A5A40] h-1 rounded-full transition-all duration-500" 
              style={{ width: `${completionRate}%` }}
            />
          </div>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#F5F5F0]">
          <div 
            className="h-full bg-[#5A5A40] transition-all duration-500" 
            style={{ width: `${completionRate}%` }}
          />
        </div>
      </div>

      {/* Pending Tasks Card */}
      <div 
        id="stat-card-pending"
        className="relative overflow-hidden bg-white border border-[#E8E8DF] rounded-[24px] p-6 shadow-xs transition-all duration-300 hover:shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-sans font-medium uppercase tracking-widest opacity-60">Active Tasks</p>
            <h3 className="text-3xl font-serif font-bold text-[#333322] mt-1">{pending}</h3>
          </div>
          <div className="p-3 bg-[#F5F5F0] rounded-full text-[#5A5A40] border border-[#E8E8DF]">
            <Clock className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-xs font-sans opacity-70">
          <span>Resolve priorities mindful of your time.</span>
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#F5F5F0]">
          <div 
            className="h-full bg-[#5A5A40] transition-all duration-500" 
            style={{ width: `${total > 0 ? (pending / total) * 100 : 0}%` }}
          />
        </div>
      </div>

      {/* High Priority Warning Card */}
      <div 
        id="stat-card-priority"
        className="relative overflow-hidden bg-white border border-[#E8E8DF] rounded-[24px] p-6 shadow-xs transition-all duration-300 hover:shadow-sm"
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-sans font-medium uppercase tracking-widest opacity-60">Urgent Focus</p>
            <h3 className="text-3xl font-serif font-bold text-[#333322] mt-1">{highPriority}</h3>
          </div>
          <div className={`p-3 rounded-full border ${highPriority > 0 ? "bg-[#F5EBE6] text-[#A0522D] border-[#EADAD1] animate-pulse" : "bg-[#F5F5F0] text-[#5A5A40]/40 border-[#E8E8DF]"}`}>
            <AlertCircle className="w-5 h-5" />
          </div>
        </div>
        <div className="mt-4 flex items-center text-xs font-sans">
          {highPriority > 0 ? (
            <span className="text-[#A0522D] font-medium">Critical items require attention.</span>
          ) : (
            <span className="opacity-70">All targets currently on track.</span>
          )}
        </div>
        <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-[#F5F5F0]">
          <div 
            className={`h-full transition-all duration-500 ${highPriority > 0 ? "bg-[#A0522D]" : "bg-[#5A5A40]"}`} 
            style={{ width: `${highPriority > 0 ? 100 : 0}%` }}
          />
        </div>
      </div>
    </div>
  );
}
