import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Send, Loader2, CheckCircle2, Copy, BookOpen, ArrowLeft } from "lucide-react";
import { Link } from "react-router-dom";
import { analyzeSentiment } from "@/src/lib/gemini";
import { cn } from "@/src/lib/utils";
import { api } from "@/src/lib/api";
import { useAuth } from "@/src/components/AuthProvider";

export default function SubmitReview() {
  const { user, profile } = useAuth();
  const [step, setStep] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isChecking, setIsChecking] = useState(true);
  const [userReviews, setUserReviews] = useState<any[]>([]);
  const [limitReached, setLimitReached] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [formData, setFormData] = useState({
    student_name: profile?.display_name || user?.displayName || "",
    email: user?.email || "",
    course_name: "",
    rating: 5,
    content: ""
  });

  const ratingEmojis = {
    1: { emoji: "😠", label: "Poor" },
    2: { emoji: "🙁", label: "Fair" },
    3: { emoji: "😐", label: "Good" },
    4: { emoji: "🙂", label: "Very Good" },
    5: { emoji: "😄", label: "Excellent" }
  };
  const [result, setResult] = useState<any>(null);

  useEffect(() => {
    const checkExisting = async () => {
      if (!user || !user.email) {
        setIsChecking(false);
        return;
      }
      try {
        const reviews = await api.getUserReviews(user.email);
        setUserReviews(reviews);
        if (reviews.length >= 3) {
          setLimitReached(true);
          setResult(reviews[0]);
          setStep(3);
        }
      } catch (err) {
        console.error("Error checking user reviews:", err);
      } finally {
        setIsChecking(false);
      }
    };
    checkExisting();
  }, [user]);

  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        student_name: prev.student_name || profile?.display_name || user.displayName || "",
        email: prev.email || user.email || ""
      }));
    }
  }, [user, profile]);

  const generateId = () => {
    const date = new Date().toISOString().slice(2, 10).replace(/-/g, "");
    const random = Math.random().toString(36).substring(2, 6).toUpperCase();
    return `RV${date}-${random}`;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setIsSubmitting(true);
    setError(null);

    try {
      const analysis = await analyzeSentiment(formData.content);
      const reviewId = generateId();
      
      const reviewData = {
        id: reviewId,
        student_name: formData.student_name || user.displayName || user.email?.split('@')[0] || "Student",
        email: formData.email,
        course_name: formData.course_name,
        rating: formData.rating,
        content: formData.content,
        sentiment: analysis.sentiment,
        confidence: analysis.confidence,
        keywords: analysis.keywords,
        dimensions: analysis.dimensions,
        summary: analysis.summary,
        uid: user.uid
      };

      await api.submitReview(reviewData);
      setResult(reviewData);
      const updatedReviews = [...userReviews, reviewData];
      setUserReviews(updatedReviews);
      if (updatedReviews.length >= 3) {
        setLimitReached(true);
      }
      setStep(3);
    } catch (error: any) {
      console.error(error);
      setError(error.message || "An unexpected error occurred.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCopyId = () => {
    if (!result?.id) return;
    navigator.clipboard.writeText(result.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (isChecking) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-3">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
        <p className="text-slate-500 font-medium text-xs tracking-wider uppercase">Verifying submission eligibility...</p>
      </div>
    );
  }

  return (
    <div className="max-w-3xl mx-auto py-10 px-6">
      <div className="mb-10 text-center">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 mb-2 tracking-tight">Submit Feedback</h1>
        <p className="text-slate-600 text-sm sm:text-base">
          Share your candid perspective to help optimize class delivery and instructional clarity.
        </p>
        {!limitReached && (
          <div className="mt-3 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs font-semibold">
            <span>Submissions remaining: {3 - userReviews.length} of 3</span>
          </div>
        )}
      </div>

      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-10 border border-slate-200/90 shadow-[0_10px_35px_-5px_rgba(15,23,42,0.06)] relative overflow-hidden">
        {/* Progress Bar */}
        <div className="absolute top-0 left-0 w-full h-1.5 bg-slate-100">
          <motion.div 
            className="h-full bg-brand-600"
            animate={{ width: `${(step / 3) * 100}%` }}
            transition={{ ease: "easeInOut", duration: 0.3 }}
          />
        </div>

        <AnimatePresence mode="wait">
          {step === 1 && (
            <motion.div
              key="step1"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              className="space-y-6 pt-2"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Full Name</label>
                  <input 
                    type="text" 
                    placeholder="e.g. Alex Morgan"
                    className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all font-medium"
                    value={formData.student_name}
                    onChange={(e) => setFormData({ ...formData, student_name: e.target.value })}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Email Address</label>
                  <input 
                    type="email" 
                    placeholder="alex@institution.edu"
                    className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all font-medium"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Course / Module Name</label>
                <div className="relative">
                  <BookOpen className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input 
                    type="text" 
                    placeholder="e.g. Data Structures & Algorithms"
                    className="w-full bg-slate-50 border border-slate-200/90 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all font-medium"
                    value={formData.course_name}
                    onChange={(e) => setFormData({ ...formData, course_name: e.target.value })}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Overall Rating</label>
                <div className="grid grid-cols-5 gap-2 sm:gap-3">
                  {(Object.keys(ratingEmojis) as unknown as (keyof typeof ratingEmojis)[]).map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setFormData({ ...formData, rating: Number(num) })}
                      className={cn(
                        "h-16 rounded-xl flex flex-col items-center justify-center transition-all gap-1 border",
                        formData.rating === Number(num) 
                          ? "bg-brand-600 text-white border-brand-600 shadow-md shadow-brand-600/20 scale-[1.02]" 
                          : "bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100 hover:border-slate-300"
                      )}
                    >
                      <span className="text-xl">{ratingEmojis[num].emoji}</span>
                      <span className="text-[9px] sm:text-[10px] font-bold uppercase tracking-wider">{ratingEmojis[num].label}</span>
                    </button>
                  ))}
                </div>
              </div>

              <button 
                onClick={() => setStep(2)}
                disabled={!formData.student_name || !formData.email}
                className="btn-primary w-full disabled:opacity-50 disabled:cursor-not-allowed font-semibold text-sm shadow-md"
              >
                Proceed to Feedback
              </button>
            </motion.div>
          )}

          {step === 2 && (
            <motion.form
              key="step2"
              initial={{ opacity: 0, x: 15 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -15 }}
              onSubmit={handleSubmit}
              className="space-y-6 pt-2"
            >
              {error && (
                <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-sm font-medium">
                  {error}
                </div>
              )}

              <div className="space-y-1.5">
                <div className="flex justify-between items-end">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Detailed Feedback</label>
                  <span className="text-xs text-slate-400 font-medium">{formData.content.length} / 500</span>
                </div>
                <textarea 
                  placeholder="Share details regarding lecture preparation, group dynamics, classroom activities, or pacing..."
                  rows={6}
                  maxLength={500}
                  className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-4 py-3 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all resize-none text-slate-900 text-sm leading-relaxed"
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                />
              </div>

              <div className="flex gap-3">
                <button 
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-semibold text-sm transition-all flex items-center gap-1.5 shadow-2xs"
                >
                  <ArrowLeft className="w-4 h-4" /> Back
                </button>
                <button 
                  type="submit"
                  disabled={isSubmitting || formData.content.length < 10}
                  className="btn-primary flex-1 flex items-center justify-center gap-2 disabled:opacity-50 font-semibold text-sm shadow-md"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      Analyzing with AI...
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4" />
                      Submit Review
                    </>
                  )}
                </button>
              </div>
            </motion.form>
          )}

          {step === 3 && result && (
            <motion.div
              key="step3"
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center space-y-6 pt-4"
            >
              <div className="w-16 h-16 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto shadow-sm">
                <CheckCircle2 className="w-8 h-8 text-emerald-600" />
              </div>
              
              <div>
                <h2 className="text-2xl font-bold text-slate-900 mb-1">
                  {limitReached ? "Submission Limit Reached" : "Review Submitted Successfully!"}
                </h2>
                <p className="text-slate-500 text-sm max-w-md mx-auto">
                  {limitReached 
                    ? "You have reached the maximum allocation of 3 reviews for this class." 
                    : `Your perspective has been synthesized. You have ${3 - userReviews.length} submission(s) remaining.`}
                </p>
              </div>

              <div className="bg-slate-50 p-5 rounded-2xl border border-slate-200 max-w-sm mx-auto shadow-2xs">
                <p className="text-[10px] text-brand-700 font-bold uppercase tracking-wider mb-1.5">Verification Receipt ID</p>
                <div className="flex items-center justify-center gap-2">
                  <code className="text-lg font-mono font-bold text-slate-900">{result.id}</code>
                  <button 
                    onClick={handleCopyId}
                    className="p-1.5 hover:bg-slate-200/70 rounded-lg transition-all text-slate-500 hover:text-slate-800"
                    title="Copy ID"
                  >
                    <Copy className="w-4 h-4" />
                  </button>
                </div>
                {copied && <span className="text-[10px] font-semibold text-emerald-600">Copied to clipboard!</span>}
              </div>

              <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-0.5">Sentiment</p>
                  <p className={cn(
                    "font-bold text-sm",
                    result.sentiment === "Positive" ? "text-emerald-600" : 
                    result.sentiment === "Negative" ? "text-rose-600" : "text-amber-600"
                  )}>{result.sentiment}</p>
                </div>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200">
                  <p className="text-[10px] font-semibold uppercase text-slate-400 mb-0.5">Confidence</p>
                  <p className="font-bold text-slate-900 text-sm">{(result.confidence * 100).toFixed(0)}%</p>
                </div>
              </div>

              <div className="flex flex-col gap-3 max-w-sm mx-auto pt-2">
                <Link 
                  to="/dashboard"
                  className="btn-primary w-full flex items-center justify-center gap-2 font-semibold text-sm shadow-md"
                >
                  View Analytics Dashboard
                </Link>
                {!limitReached && (
                  <button 
                    onClick={() => {
                      setStep(1);
                      setFormData({ 
                        student_name: user?.displayName || "", 
                        email: user?.email || "", 
                        course_name: "", 
                        rating: 5, 
                        content: "" 
                      });
                      setResult(null);
                    }}
                    className="text-xs font-medium text-slate-500 hover:text-slate-800 transition-colors py-1"
                  >
                    Submit Another Review ({3 - userReviews.length} left)
                  </button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
