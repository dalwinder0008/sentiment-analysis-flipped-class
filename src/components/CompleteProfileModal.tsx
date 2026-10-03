import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Phone, Loader2, CheckCircle2 } from "lucide-react";
import { useAuth } from "./AuthProvider";
import { api } from "@/src/lib/api";

export default function CompleteProfileModal() {
  const { user, profile, refreshProfile } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [phoneNumber, setPhoneNumber] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user && !profile?.phone_number) {
      setIsOpen(true);
    } else {
      setIsOpen(false);
    }
  }, [user, profile]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    setIsSubmitting(true);
    setError(null);

    try {
      await api.updateProfile({
        uid: user.uid,
        email: user.email,
        display_name: user.displayName,
        photo_url: user.photoURL,
        phone_number: phoneNumber,
        bio: profile?.bio || "",
        location: profile?.location || ""
      });
      
      setIsSuccess(true);
      await refreshProfile();
      setTimeout(() => {
        setIsOpen(false);
      }, 1800);
    } catch (err: any) {
      setError(err.message || "Failed to update profile");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 15 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 15 }}
          className="bg-white rounded-3xl border border-slate-200 shadow-2xl p-6 sm:p-8 w-full max-w-md relative overflow-hidden text-slate-900"
        >
          <div className="absolute top-0 right-0 w-32 h-32 bg-brand-500/10 rounded-full blur-3xl -mr-16 -mt-16 pointer-events-none" />
          
          {!isSuccess ? (
            <div className="relative z-10 space-y-6">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 bg-brand-50 border border-brand-200/80 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-2xs">
                  <Phone className="w-7 h-7 text-brand-600" />
                </div>
                <h2 className="text-2xl font-bold text-slate-900">Welcome, {user?.displayName || "Student"}!</h2>
                <p className="text-slate-500 text-sm">Please provide your contact number to finalize your member profile.</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                {error && (
                  <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs text-center font-medium">
                    {error}
                  </div>
                )}
                
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-slate-700 uppercase tracking-wider">Mobile Number</label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input 
                      type="tel" 
                      required
                      placeholder="+1 (555) 000-0000"
                      className="w-full bg-slate-50 border border-slate-200/90 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all font-medium"
                      value={phoneNumber}
                      onChange={(e) => setPhoneNumber(e.target.value)}
                    />
                  </div>
                </div>

                <button 
                  type="submit"
                  disabled={isSubmitting || phoneNumber.length < 5}
                  className="btn-primary w-full flex items-center justify-center gap-2 disabled:opacity-50 font-semibold text-sm shadow-md"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-white" />
                      Saving Details...
                    </>
                  ) : (
                    "Complete Profile"
                  )}
                </button>
              </form>
            </div>
          ) : (
            <div className="relative z-10 text-center py-6 space-y-3">
              <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-full flex items-center justify-center mx-auto shadow-2xs">
                <CheckCircle2 className="w-7 h-7 text-emerald-600" />
              </div>
              <h2 className="text-xl font-bold text-slate-900">Profile Initialized</h2>
              <p className="text-slate-500 text-sm">Thank you! Directing you to your workspace...</p>
            </div>
          )}
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
