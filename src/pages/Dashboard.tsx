import { useEffect, useState, useMemo } from "react";
import { 
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip, 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Legend,
  RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, Radar
} from "recharts";
import { Users, Star, MessageSquare, TrendingUp, Smile, Frown, Filter, Calendar, Search, SlidersHorizontal } from "lucide-react";
import StatCard from "@/src/components/StatCard";
import ReviewCard from "@/src/components/ReviewCard";
import InstructorInsights from "@/src/components/InstructorInsights";
import { Stats, Review, Sentiment } from "@/src/types";
import { api } from "@/src/lib/api";
import { motion, AnimatePresence } from "motion/react";
import { GlowCard } from "@/src/components/ui/spotlight-card";

export default function Dashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [allReviews, setAllReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [searchQuery, setSearchQuery] = useState("");
  const [sentimentFilter, setSentimentFilter] = useState<Sentiment | "All">("All");
  const [courseFilter, setCourseFilter] = useState<string>("All");

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsData, reviewsData] = await Promise.all([
          api.getStats(),
          api.getReviews()
        ]);
        setStats(statsData);
        setAllReviews(reviewsData);
      } catch (error: any) {
        console.error("API Error:", error);
        setError(error.message || "Failed to connect to the database. Please ensure your Firebase configuration is correct.");
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    // Auto-refresh every 60 seconds
    const interval = setInterval(fetchData, 60000);
    return () => clearInterval(interval);
  }, []);

  const courses = useMemo(() => {
    const uniqueCourses = Array.from(new Set(allReviews.map(r => r.course_name).filter(Boolean)));
    return ["All", ...uniqueCourses];
  }, [allReviews]);

  const filteredReviews = useMemo(() => {
    return allReviews.filter(review => {
      const matchesSearch = review.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
                           review.student_name.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSentiment = sentimentFilter === "All" || review.sentiment === sentimentFilter;
      const matchesCourse = courseFilter === "All" || review.course_name === courseFilter;
      
      return matchesSearch && matchesSentiment && matchesCourse;
    });
  }, [allReviews, searchQuery, sentimentFilter, courseFilter]);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] gap-3">
        <div className="relative">
          <div className="w-12 h-12 border-3 border-brand-200 rounded-full" />
          <div className="absolute top-0 left-0 w-12 h-12 border-3 border-brand-600 border-t-transparent rounded-full animate-spin" />
        </div>
        <p className="text-slate-500 font-medium text-xs tracking-wider uppercase">Loading analytics...</p>
      </div>
    );
  }

  if (error || !stats) {
    return (
      <div className="flex flex-col items-center justify-center h-[80vh] p-8 text-center space-y-4">
        <div className="w-16 h-16 bg-rose-50 rounded-2xl flex items-center justify-center border border-rose-200/80">
          <Frown className="w-8 h-8 text-rose-500" />
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Database Connection Notice</h2>
        <p className="text-slate-600 max-w-md text-sm leading-relaxed">
          {error || "We couldn't retrieve the analytics data. Please ensure your database connection is active."}
        </p>
        <div className="p-4 bg-white rounded-xl border border-slate-200 text-xs text-slate-600 shadow-xs">
          Tip: Verify your <code className="text-brand-600 font-semibold">Firebase Configuration</code> credentials.
        </div>
      </div>
    );
  }

  const pieData = [
    { name: "Positive", value: stats.sentiments.Positive || 0, color: "#10b981" },
    { name: "Neutral", value: stats.sentiments.Neutral || 0, color: "#f59e0b" },
    { name: "Negative", value: stats.sentiments.Negative || 0, color: "#f43f5e" }
  ];

  const trendData = stats.trendData;
  const radarData = stats.radarData;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 15 },
    visible: { opacity: 1, y: 0 }
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="p-4 sm:p-8 space-y-8 max-w-7xl mx-auto"
    >
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
        <div>
          <motion.h1 variants={itemVariants} className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-1">
            Analytics Dashboard
          </motion.h1>
          <motion.p variants={itemVariants} className="text-slate-500 text-sm">
            Real-time student feedback intelligence and instructional metrics.
          </motion.p>
        </div>
        <motion.div variants={itemVariants} className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200/80 shadow-2xs">
          <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
          <p className="text-xs font-semibold text-emerald-700">Live Updates Enabled</p>
        </motion.div>
      </div>

      {/* Stats Grid */}
      <motion.div variants={containerVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4 sm:gap-5">
        <StatCard 
          title="Total Reviews" 
          value={stats.total} 
          icon={MessageSquare} 
          trend="+12%" 
          trendUp 
          color="bg-brand-50 text-brand-600 border-brand-100" 
        />
        <StatCard 
          title="Avg Rating" 
          value={stats.avgRating.toFixed(1)} 
          icon={Star} 
          trend="+0.2" 
          trendUp 
          color="bg-amber-50 text-amber-600 border-amber-100" 
        />
        <StatCard 
          title="Positive" 
          value={stats.sentiments.Positive || 0} 
          icon={Smile} 
          trend="+5%" 
          trendUp 
          color="bg-emerald-50 text-emerald-600 border-emerald-100" 
        />
        <StatCard 
          title="Negative" 
          value={stats.sentiments.Negative || 0} 
          icon={Frown} 
          trend="-2%" 
          trendUp={false} 
          color="bg-rose-50 text-rose-600 border-rose-100" 
        />
        <StatCard 
          title="Active Students" 
          value={stats.activeStudents.toString()} 
          icon={Users} 
          color="bg-indigo-50 text-indigo-600 border-indigo-100" 
        />
        <StatCard 
          title="Growth" 
          value="24%" 
          icon={TrendingUp} 
          trend="+8%" 
          trendUp 
          color="bg-violet-50 text-violet-600 border-violet-100" 
        />
      </motion.div>

      {/* AI Insights Section */}
      <motion.div variants={itemVariants}>
        <InstructorInsights reviews={allReviews} />
      </motion.div>

      {/* Filters Section */}
      <motion.div variants={itemVariants}>
        <GlowCard customSize className="p-5 sm:p-6 space-y-4 h-auto" glowColor="blue">
          <div className="flex items-center gap-2 mb-1">
            <SlidersHorizontal className="w-4 h-4 text-brand-600" />
            <h3 className="font-bold text-slate-900 text-sm sm:text-base">Advanced Filters</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input 
                type="text"
                placeholder="Search feedback content or student..."
                className="w-full bg-slate-50 border border-slate-200/90 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            <div className="relative">
              <select 
                className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all appearance-none text-slate-800 cursor-pointer font-medium"
                value={sentimentFilter}
                onChange={(e) => setSentimentFilter(e.target.value as any)}
              >
                <option value="All">All Sentiments</option>
                <option value="Positive">Positive</option>
                <option value="Neutral">Neutral</option>
                <option value="Negative">Negative</option>
              </select>
              <Filter className="absolute right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
            <div className="relative">
              <select 
                className="w-full bg-slate-50 border border-slate-200/90 rounded-xl px-4 py-2.5 text-sm focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all appearance-none text-slate-800 cursor-pointer font-medium"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value)}
              >
                {courses.map(course => (
                  <option key={course} value={course}>
                    {course === "All" ? "All Courses" : course}
                  </option>
                ))}
              </select>
              <Filter className="absolute right-3.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400 pointer-events-none" />
            </div>
            <div className="flex items-center gap-2 px-4 py-2.5 bg-slate-50 border border-slate-200/90 rounded-xl text-sm text-slate-600 font-medium">
              <Calendar className="w-4 h-4 text-slate-400" />
              <span>Last 30 Days</span>
            </div>
          </div>
        </GlowCard>
      </motion.div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 sm:gap-8">
        {/* Sentiment Donut */}
        <motion.div variants={itemVariants}>
          <GlowCard customSize className="h-full p-6" glowColor="green">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Sentiment Distribution</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    cx="50%"
                    cy="50%"
                    innerRadius={75}
                    outerRadius={95}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#ffffff', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.08)' 
                    }}
                    itemStyle={{ color: '#0f172a', fontWeight: 600 }}
                  />
                  <Legend verticalAlign="bottom" height={36}/>
                </PieChart>
              </ResponsiveContainer>
            </div>
          </GlowCard>
        </motion.div>

        {/* Sentiment Trend */}
        <motion.div variants={itemVariants}>
          <GlowCard customSize className="h-full p-6" glowColor="blue">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Sentiment Trend (Weekly)</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={trendData}>
                  <defs>
                    <linearGradient id="colorPosLight" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.25}/>
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.2)" />
                  <XAxis dataKey="name" stroke="#64748b" fontSize={12} tickLine={false} />
                  <YAxis stroke="#64748b" fontSize={12} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#ffffff', 
                      border: '1px solid #e2e8f0', 
                      borderRadius: '12px',
                      boxShadow: '0 10px 25px -5px rgba(0,0,0,0.08)' 
                    }}
                    itemStyle={{ color: '#0f172a' }}
                  />
                  <Area type="monotone" dataKey="positive" stroke="#10b981" strokeWidth={2} fillOpacity={1} fill="url(#colorPosLight)" />
                  <Area type="monotone" dataKey="negative" stroke="#f43f5e" strokeWidth={2} fill="transparent" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </GlowCard>
        </motion.div>

        {/* Emotion Radar */}
        <motion.div variants={itemVariants}>
          <GlowCard customSize className="h-full p-6" glowColor="purple">
            <h3 className="text-lg font-bold text-slate-900 mb-6">Feedback Dimensions</h3>
            <div className="h-[280px]">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="rgba(148, 163, 184, 0.25)" />
                  <PolarAngleAxis dataKey="subject" stroke="#475569" fontSize={12} />
                  <PolarRadiusAxis stroke="rgba(148, 163, 184, 0.25)" />
                  <Radar
                    name="Current Term"
                    dataKey="A"
                    stroke="#7c3aed"
                    fill="#7c3aed"
                    fillOpacity={0.4}
                  />
                  <Radar
                    name="Previous Term"
                    dataKey="B"
                    stroke="#94a3b8"
                    fill="#94a3b8"
                    fillOpacity={0.2}
                  />
                  <Legend />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </GlowCard>
        </motion.div>

        {/* Recent Feed */}
        <motion.div variants={itemVariants}>
          <GlowCard customSize className="h-full p-6" glowColor="orange">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-lg font-bold text-slate-900">Live Review Feed</h3>
              <span className="text-xs font-semibold text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full border border-slate-200">
                {filteredReviews.length} results
              </span>
            </div>
            <div className="space-y-4 max-h-[600px] overflow-y-auto pr-1.5 custom-scrollbar">
              <AnimatePresence mode="popLayout">
                {filteredReviews.slice(0, 10).map((review) => (
                  <motion.div
                    key={review.id}
                    initial={{ opacity: 0, x: -15 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    layout
                  >
                    <ReviewCard 
                      review={review} 
                      onUpdate={async () => {
                        try {
                          const [statsData, reviewsData] = await Promise.all([
                            api.getStats(),
                            api.getReviews()
                          ]);
                          setStats(statsData);
                          setAllReviews(reviewsData);
                        } catch (error) {
                          console.error("Refresh error:", error);
                        }
                      }}
                    />
                  </motion.div>
                ))}
              </AnimatePresence>
              {filteredReviews.length === 0 && (
                <div className="text-center py-12">
                  <p className="text-slate-400 text-sm">No reviews match your filters.</p>
                </div>
              )}
            </div>
          </GlowCard>
        </motion.div>

        {/* Top Keywords */}
        <motion.div variants={itemVariants} className="lg:col-span-2">
          <GlowCard customSize className="h-auto p-6" glowColor="blue">
            <h3 className="text-lg font-bold text-slate-900 mb-5">Common Feedback Themes</h3>
            <div className="flex flex-wrap gap-2.5">
              {Array.from(new Set(allReviews.flatMap(r => r.keywords || []))).slice(0, 25).map((kw) => (
                <motion.span 
                  key={kw} 
                  whileHover={{ scale: 1.04 }}
                  className="px-3.5 py-1.5 rounded-xl bg-slate-100 hover:bg-brand-50 text-slate-700 hover:text-brand-700 border border-slate-200/80 hover:border-brand-200 text-xs sm:text-sm font-medium cursor-default transition-colors shadow-2xs"
                >
                  #{kw}
                </motion.span>
              ))}
              {allReviews.length === 0 && (
                <p className="text-center text-slate-400 w-full py-6 text-sm">No keywords analyzed yet.</p>
              )}
            </div>
          </GlowCard>
        </motion.div>
      </div>
    </motion.div>
  );
}
