import { motion } from "motion/react";
import { ArrowRight, Shield, Zap, BarChart3, MessageSquare, Sparkles } from "lucide-react";
import { Link } from "react-router-dom";
import { useAuth } from "@/src/components/AuthProvider";
import { GlowCard } from "@/src/components/ui/spotlight-card";

export default function Home() {
  const { user } = useAuth();

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative pt-16 sm:pt-20 pb-24 sm:pb-32 px-6 overflow-hidden">
        <div className="max-w-6xl mx-auto text-center relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-50 border border-brand-200/80 text-brand-700 text-xs sm:text-sm font-semibold mb-6 shadow-2xs">
              <Sparkles className="w-3.5 h-3.5 text-brand-600" />
              <span>Next-Gen Flipped Classroom Intelligence</span>
            </div>
            
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-extrabold tracking-tight mb-6 text-slate-900 leading-[1.1]">
              Understand Student Feedback <br className="hidden sm:inline" />
              <span className="bg-gradient-to-r from-brand-600 to-indigo-600 bg-clip-text text-transparent">
                with AI Precision
              </span>
            </h1>
            
            <p className="text-base sm:text-lg md:text-xl text-slate-600 max-w-2xl mx-auto mb-10 leading-relaxed">
              FlipSense employs humane AI sentiment analysis to decode student reviews, 
              track engagement in real time, and empower educators with actionable classroom clarity.
            </p>
            
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/submit" className="btn-primary flex items-center gap-2 w-full sm:w-auto justify-center text-sm font-semibold">
                Submit a Review <ArrowRight className="w-4 h-4" />
              </Link>
              <Link to="/dashboard" className="px-6 py-3 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 font-medium shadow-xs hover:border-slate-300 transition-all w-full sm:w-auto text-sm text-center">
                Explore Analytics
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.3, duration: 0.7 }}
            className="mt-16 sm:mt-20 relative"
          >
            <div className="bg-white/90 backdrop-blur-md rounded-3xl p-3 sm:p-5 shadow-[0_20px_50px_rgba(15,23,42,0.08)] border border-slate-200/90 max-w-5xl mx-auto overflow-hidden">
              <img 
                src="https://images.unsplash.com/photo-1606761568499-6d2451b23c66?w=1200&auto=format&fit=crop&q=80" 
                alt="Students collaborating" 
                className="rounded-2xl w-full shadow-xs object-cover aspect-video"
              />
            </div>
            
            {/* Floating Live Stats Pill */}
            <div className="absolute -top-6 -right-4 hidden lg:block">
              <GlowCard customSize className="p-4 shadow-xl border-slate-200/90 h-auto" glowColor="green">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-50 border border-emerald-200/60 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div className="text-left">
                    <p className="text-xs text-slate-500 font-medium">Real-Time Analysis</p>
                    <p className="font-bold text-slate-900 text-sm">99.2% Accuracy</p>
                  </div>
                </div>
              </GlowCard>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 sm:py-28 px-6 bg-slate-100/50 border-y border-slate-200/70">
        <div className="max-w-6xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-16">
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3 tracking-tight">
              Designed for Human Understanding
            </h2>
            <p className="text-slate-600 text-sm sm:text-base">
              Streamline feedback loops, eliminate subjectivity, and elevate instructional quality.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8">
            {[
              { 
                icon: MessageSquare, 
                title: "AI Sentiment Analysis", 
                desc: "Classify feedback into positive, neutral, and constructive categories using high-fidelity natural language models.", 
                color: "blue" as const 
              },
              { 
                icon: BarChart3, 
                title: "Interactive Analytics", 
                desc: "Track sentiment trends, radar dimensions, and emotion distributions with live interactive visual dashboards.", 
                color: "purple" as const 
              },
              { 
                icon: Shield, 
                title: "Verifiable Tracking", 
                desc: "Every student submission generates an authentic unique receipt ID for accountability and transparency.", 
                color: "green" as const 
              }
            ].map((f, i) => (
              <motion.div
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
              >
                <GlowCard customSize className="h-full flex flex-col p-6 sm:p-8" glowColor={f.color}>
                  <div className="w-12 h-12 rounded-xl bg-brand-50 border border-brand-100 flex items-center justify-center mb-5 shrink-0">
                    <f.icon className="w-6 h-6 text-brand-600" />
                  </div>
                  <h3 className="text-lg font-bold text-slate-900 mb-2">{f.title}</h3>
                  <p className="text-slate-600 text-sm leading-relaxed">{f.desc}</p>
                </GlowCard>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Auth Call-to-action Section */}
      {!user && (
        <section className="py-20 px-6">
          <div className="max-w-3xl mx-auto">
            <GlowCard customSize className="text-center p-8 sm:p-12 h-auto" glowColor="blue">
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 mb-3 tracking-tight">Join the Learning Community</h2>
              <p className="text-slate-600 mb-8 max-w-lg mx-auto text-sm sm:text-base">
                Sign in to manage your submissions, review instructor recommendations, and help shape future lectures.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/login" className="btn-primary inline-flex items-center justify-center gap-2 text-sm font-semibold">
                  Get Started
                </Link>
              </div>
            </GlowCard>
          </div>
        </section>
      )}
    </div>
  );
}
