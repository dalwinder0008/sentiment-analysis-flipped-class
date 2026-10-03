import React, { useState } from "react";
import { Calendar, Hash, Quote, Edit2, Trash2, Loader2, Save, X } from "lucide-react";
import { cn } from "@/src/lib/utils";
import { Review } from "@/src/types";
import { useAuth } from "./AuthProvider";
import { api } from "@/src/lib/api";
import { analyzeSentiment } from "@/src/lib/gemini";
import { GlowCard } from "./ui/spotlight-card";

const ReviewCard: React.FC<{ review: Review; onUpdate?: () => void }> = ({ review, onUpdate }) => {
  const { user } = useAuth();
  const isOwner = user && user.uid === review.uid;
  
  const [isEditing, setIsEditing] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editContent, setEditContent] = useState(review.content);
  const [editRating, setEditRating] = useState(review.rating);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async () => {
    if (!isOwner) return;
    setIsDeleting(true);
    setError(null);
    try {
      await api.deleteReview(review.id);
      onUpdate?.();
    } catch (err: any) {
      console.error("Delete error:", err);
      setError("Failed to delete review. Please try again.");
      setIsDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  const ratingEmojis: Record<number, string> = {
    1: "😠",
    2: "🙁",
    3: "😐",
    4: "🙂",
    5: "😄"
  };

  const handleSave = async () => {
    if (editContent.length < 10) {
      setError("Review must be at least 10 characters long.");
      return;
    }
    setIsSaving(true);
    setError(null);
    try {
      let sentimentData = {
        sentiment: review.sentiment,
        confidence: review.confidence,
        keywords: review.keywords
      };

      if (editContent !== review.content) {
        const analysis = await analyzeSentiment(editContent);
        sentimentData = {
          sentiment: analysis.sentiment,
          confidence: analysis.confidence,
          keywords: analysis.keywords,
          dimensions: analysis.dimensions,
          summary: analysis.summary
        } as any;
      }

      await api.updateReview(review.id, {
        content: editContent,
        rating: editRating,
        ...sentimentData
      });
      
      setIsEditing(false);
      onUpdate?.();
    } catch (err: any) {
      console.error("Update error:", err);
      setError("Failed to update review");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <GlowCard 
      customSize 
      className="flex flex-col h-full group/card overflow-hidden"
      glowColor={review.sentiment === "Positive" ? "green" : review.sentiment === "Negative" ? "red" : "orange"}
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-4 gap-3">
        <div className="flex items-center gap-3 min-w-0 w-full sm:w-auto">
          <div className="w-10 h-10 rounded-xl bg-brand-100 border border-brand-200/80 shrink-0 flex items-center justify-center font-bold text-brand-700 shadow-2xs">
            {review.student_name?.[0] || "?"}
          </div>
          <div className="min-w-0 flex-1">
            <h4 className="font-bold truncate text-sm sm:text-base text-slate-900" title={review.student_name}>
              {review.student_name}
            </h4>
            <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
              <p className="text-[10px] sm:text-xs text-slate-500 truncate" title={review.email}>
                {review.email}
              </p>
              {review.course_name && (
                <div className="flex items-center gap-1 text-[10px] font-semibold text-brand-700 bg-brand-50 border border-brand-200/80 px-1.5 py-0.2 rounded-md">
                  <span>{review.course_name}</span>
                </div>
              )}
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 shrink-0 ml-auto sm:ml-0">
          {isOwner && !isEditing && !showDeleteConfirm && (
            <div className="flex items-center gap-1 sm:opacity-0 sm:group-hover/card:opacity-100 transition-opacity">
              <button 
                onClick={() => setIsEditing(true)}
                className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-brand-600 transition-colors"
                title="Edit Review"
              >
                <Edit2 className="w-3.5 h-3.5" />
              </button>
              <button 
                onClick={() => setShowDeleteConfirm(true)}
                className="p-1.5 rounded-lg hover:bg-rose-50 text-slate-400 hover:text-rose-600 transition-colors"
                title="Delete Review"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
          
          {showDeleteConfirm && (
            <div className="flex items-center gap-1.5 bg-rose-50 border border-rose-200/80 rounded-lg px-2 py-1 shadow-2xs">
              <span className="text-[10px] font-bold text-rose-700 uppercase">Delete?</span>
              <button 
                onClick={handleDelete}
                disabled={isDeleting}
                className="p-1 rounded bg-rose-600 text-white hover:bg-rose-700 transition-colors disabled:opacity-50"
              >
                {isDeleting ? <Loader2 className="w-3 h-3 animate-spin" /> : <Trash2 className="w-3 h-3" />}
              </button>
              <button 
                onClick={() => setShowDeleteConfirm(false)}
                disabled={isDeleting}
                className="p-1 rounded bg-white text-slate-600 hover:bg-slate-100 transition-colors border border-slate-200 disabled:opacity-50"
              >
                <X className="w-3 h-3" />
              </button>
            </div>
          )}
          
          <div className={cn(
            "px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] font-bold uppercase tracking-wider whitespace-nowrap border shadow-2xs",
            review.sentiment === "Positive" ? "bg-emerald-50 text-emerald-700 border-emerald-200/80" : 
            review.sentiment === "Negative" ? "bg-rose-50 text-rose-700 border-rose-200/80" : 
            "bg-amber-50 text-amber-700 border-amber-200/80"
          )}>
            {review.sentiment}
          </div>
        </div>
      </div>

      {isEditing ? (
        <div className="space-y-4 flex-1">
          <div className="flex gap-2">
            {[1, 2, 3, 4, 5].map((num) => (
              <button
                key={num}
                onClick={() => setEditRating(num)}
                className={cn(
                  "w-8 h-8 rounded-lg flex items-center justify-center transition-all text-lg border",
                  num === editRating 
                    ? "bg-brand-600 text-white border-brand-600 shadow-sm scale-105" 
                    : "bg-slate-50 border-slate-200 hover:bg-slate-100"
                )}
              >
                {ratingEmojis[num]}
              </button>
            ))}
          </div>
          <textarea
            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all text-sm text-slate-800 min-h-[100px]"
            value={editContent}
            onChange={(e) => setEditContent(e.target.value)}
            placeholder="Edit your review..."
          />
          {error && <p className="text-rose-600 text-xs font-medium">{error}</p>}
          <div className="flex gap-2">
            <button
              onClick={handleSave}
              disabled={isSaving}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-brand-600 hover:bg-brand-700 text-white text-xs font-bold transition-all disabled:opacity-50 shadow-sm"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Changes
            </button>
            <button
              onClick={() => {
                setIsEditing(false);
                setEditContent(review.content);
                setEditRating(review.rating);
                setError(null);
              }}
              className="px-4 py-2 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-bold transition-all"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xl">{ratingEmojis[review.rating]}</span>
            <div className="flex gap-1.5">
              {[1, 2, 3, 4, 5].map((num) => (
                <div 
                  key={num} 
                  className={cn(
                    "w-2 h-2 rounded-full",
                    num <= review.rating ? "bg-amber-400" : "bg-slate-200"
                  )} 
                />
              ))}
            </div>
          </div>

          <div className="relative mb-5 flex-1">
            <Quote className="w-8 h-8 text-slate-200 absolute -top-2 -left-2 -z-0" />
            <p className="text-slate-700 text-sm leading-relaxed relative z-10 italic">
              "{review.content}"
            </p>
            {review.summary && (
              <div className="mt-3 p-3 rounded-xl bg-brand-50/70 border border-brand-100/80">
                <p className="text-[10px] text-brand-700 font-bold uppercase tracking-wider mb-1">AI Summary</p>
                <p className="text-xs text-slate-600 leading-snug">
                  {review.summary}
                </p>
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 flex flex-wrap gap-1.5 mb-4">
            {(Array.isArray(review.keywords) ? review.keywords : []).map((kw: string) => (
              <span key={kw} className="px-2.5 py-0.5 rounded-md bg-slate-100 text-[10px] font-medium text-slate-600 border border-slate-200/80">
                #{kw}
              </span>
            ))}
          </div>
        </>
      )}

      {error && !isEditing && (
        <p className="text-rose-600 text-xs mb-2 text-center font-medium">{error}</p>
      )}

      <div className="flex justify-between items-center text-[11px] text-slate-400 font-mono pt-3 border-t border-slate-100">
        <div className="flex items-center gap-1 text-slate-500">
          <Hash className="w-3 h-3" />
          {review.id}
        </div>
        <div className="flex items-center gap-1 text-slate-500">
          <Calendar className="w-3 h-3" />
          {new Date(review.created_at).toLocaleDateString()}
        </div>
      </div>
    </GlowCard>
  );
};

export default ReviewCard;
