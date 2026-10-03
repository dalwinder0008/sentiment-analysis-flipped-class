import { useState, useEffect } from "react";
import { GoogleGenAI } from "@google/genai";
import { Review } from "@/src/types";
import { Sparkles, Brain, AlertCircle, CheckCircle2, Lightbulb, Loader2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { GlowCard } from "./ui/spotlight-card";

interface InstructorInsightsProps {
  reviews: Review[];
}

interface InsightData {
  summary: string;
  strengths: string[];
  weaknesses: string[];
  actionPlan: string[];
}

export default function InstructorInsights({ reviews }: InstructorInsightsProps) {
  const [insights, setInsights] = useState<InsightData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);

  const generateInsights = async () => {
    if (reviews.length === 0) return;
    
    setLoading(true);
    setError(null);
    
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });
      
      const recentReviews = reviews.slice(0, 50);
      const reviewsText = recentReviews.map(r => 
        `Rating: ${r.rating}/5, Sentiment: ${r.sentiment}, Content: ${r.content}`
      ).join("\n---\n");

      const prompt = `
        Analyze the following student feedback from a Flipped Classroom environment and provide strategic instructor insights.
        
        Feedback Data (Recent 50 reviews):
        ${reviewsText}
        
        Return the analysis in a strict JSON format with the following structure:
        {
          "summary": "A 2-3 sentence overview of the general student sentiment and major themes.",
          "strengths": ["List 3 specific things that are working well based on positive feedback"],
          "weaknesses": ["List 3 specific areas of concern or friction points based on negative/neutral feedback"],
          "actionPlan": ["List 3-4 concrete, actionable steps the instructor can take next week to improve the learning experience"]
        }
      `;

      const response = await ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: prompt,
        config: {
          responseMimeType: "application/json",
        }
      });

      const text = response.text;
      if (text) {
        setInsights(JSON.parse(text));
        setLastUpdated(new Date());
      }
    } catch (err) {
      console.error("Gemini Error:", err);
      setError("Failed to generate AI insights. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (reviews.length > 0) {
      generateInsights();
    }
  }, [reviews.length]);

  if (reviews.length === 0) return null;

  return (
    <GlowCard customSize className="overflow-hidden relative group p-6 sm:p-8 h-auto" glowColor="purple">
      <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
        <Brain className="w-28 h-28 text-brand-600" />
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 relative z-10 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-brand-50 border border-brand-200/80 flex items-center justify-center shrink-0 shadow-2xs">
            <Sparkles className="w-5 h-5 text-brand-600" />
          </div>
          <div>
            <h3 className="text-xl font-bold text-slate-900 tracking-tight">AI Pedagogical Insights</h3>
            <div className="flex items-center gap-2">
              <p className="text-xs sm:text-sm text-slate-500">Real-time instructional synthesis</p>
              {lastUpdated && !loading && (
                <span className="text-[10px] text-emerald-600 font-mono font-medium">
                  • Refreshed {lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </span>
              )}
            </div>
          </div>
        </div>
        <button 
          onClick={generateInsights}
          disabled={loading}
          className="self-start sm:self-auto px-4 py-2 rounded-xl bg-white hover:bg-slate-50 border border-slate-200 text-xs sm:text-sm font-semibold text-slate-700 transition-all flex items-center gap-2 disabled:opacity-50 shadow-2xs"
        >
          {loading ? <Loader2 className="w-4 h-4 animate-spin text-brand-600" /> : <Sparkles className="w-4 h-4 text-brand-600" />}
          Regenerate Insights
        </button>
      </div>

      <AnimatePresence mode="wait">
        {loading ? (
          <motion.div 
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="py-12 flex flex-col items-center justify-center space-y-3"
          >
            <div className="relative">
              <div className="w-10 h-10 border-3 border-brand-200 rounded-full" />
              <div className="absolute top-0 left-0 w-10 h-10 border-3 border-brand-600 border-t-transparent rounded-full animate-spin" />
            </div>
            <p className="text-slate-500 text-xs sm:text-sm font-medium animate-pulse">
              Synthesizing student sentiment patterns...
            </p>
          </motion.div>
        ) : error ? (
          <motion.div 
            key="error"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="p-5 bg-rose-50 border border-rose-200/80 rounded-2xl text-center"
          >
            <AlertCircle className="w-6 h-6 text-rose-600 mx-auto mb-2" />
            <p className="text-rose-700 text-sm font-medium">{error}</p>
          </motion.div>
        ) : insights ? (
          <motion.div 
            key="content"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6 relative z-10"
          >
            <div className="p-4 bg-brand-50/70 border border-brand-100 rounded-2xl">
              <p className="text-slate-700 italic leading-relaxed text-sm sm:text-base">
                "{insights.summary}"
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="flex items-center gap-2 font-bold text-emerald-700 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                  Demonstrated Strengths
                </h4>
                <ul className="space-y-2">
                  {insights.strengths.map((s, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mt-1.5 shrink-0" />
                      <span>{s}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="space-y-3">
                <h4 className="flex items-center gap-2 font-bold text-rose-700 text-sm">
                  <AlertCircle className="w-4 h-4 text-rose-600" />
                  Areas for Improvement
                </h4>
                <ul className="space-y-2">
                  {insights.weaknesses.map((w, i) => (
                    <li key={i} className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-600">
                      <span className="w-1.5 h-1.5 rounded-full bg-rose-500 mt-1.5 shrink-0" />
                      <span>{w}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="pt-5 border-t border-slate-100">
              <h4 className="flex items-center gap-2 font-bold text-slate-900 mb-4 text-sm">
                <Lightbulb className="w-4 h-4 text-brand-600" />
                Strategic Action Plan
              </h4>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                {insights.actionPlan.map((plan, i) => (
                  <div key={i} className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl text-xs sm:text-sm text-slate-700 flex gap-3 shadow-2xs">
                    <span className="flex items-center justify-center w-6 h-6 rounded-lg bg-brand-100 text-brand-700 font-bold shrink-0 text-xs">
                      {i + 1}
                    </span>
                    <span className="leading-snug">{plan}</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </GlowCard>
  );
}
