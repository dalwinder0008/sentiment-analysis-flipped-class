import { LucideIcon } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { GlowCard } from "./ui/spotlight-card";

interface StatCardProps {
  title: string;
  value: string | number;
  icon: LucideIcon;
  trend?: string;
  trendUp?: boolean;
  color: string;
}

export default function StatCard({ title, value, icon: Icon, trend, trendUp, color }: StatCardProps) {
  const getGlowColor = () => {
    if (color.includes('emerald')) return 'green';
    if (color.includes('rose')) return 'red';
    if (color.includes('amber')) return 'orange';
    if (color.includes('indigo')) return 'blue';
    return 'purple';
  };

  return (
    <GlowCard 
      customSize 
      className="p-5 h-auto"
      glowColor={getGlowColor()}
    >
      <div className="flex justify-between items-start mb-3">
        <div className={cn("p-2.5 rounded-xl border transition-transform duration-200 group-hover:scale-105", color)}>
          <Icon className="w-5 h-5" />
        </div>
        {trend && (
          <span className={cn(
            "text-[11px] font-bold px-2 py-0.5 rounded-full border shadow-2xs",
            trendUp 
              ? "bg-emerald-50 text-emerald-700 border-emerald-200/80" 
              : "bg-rose-50 text-rose-700 border-rose-200/80"
          )}>
            {trend}
          </span>
        )}
      </div>
      <p className="text-slate-500 text-xs font-semibold uppercase tracking-wider mb-1">{title}</p>
      <h3 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{value}</h3>
    </GlowCard>
  );
}
