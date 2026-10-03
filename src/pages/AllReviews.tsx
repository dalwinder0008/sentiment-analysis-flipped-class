import { useEffect, useState } from "react";
import { Search, Filter, SlidersHorizontal, Loader2 } from "lucide-react";
import ReviewCard from "@/src/components/ReviewCard";
import { Review } from "@/src/types";
import { cn } from "@/src/lib/utils";
import { api } from "@/src/lib/api";

export default function AllReviews() {
  const [reviews, setReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");

  useEffect(() => {
    const fetchReviews = async () => {
      try {
        const data = await api.getReviews();
        setReviews(data);
      } catch (error) {
        console.error("API Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchReviews();
  }, []);

  const filteredReviews = reviews.filter(r => {
    const matchesSearch = 
      r.student_name.toLowerCase().includes(search.toLowerCase()) ||
      r.content.toLowerCase().includes(search.toLowerCase()) ||
      r.email.toLowerCase().includes(search.toLowerCase()) ||
      r.id.toLowerCase().includes(search.toLowerCase());
    
    const matchesFilter = filter === "All" || r.sentiment === filter;
    
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="p-4 sm:p-8 space-y-6 sm:space-y-8 max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 sm:gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight mb-1">Student Reviews</h1>
          <p className="text-slate-500 text-xs sm:text-sm">Browse, filter, and inspect verified classroom feedback.</p>
        </div>
        
        <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
          <div className="relative group w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-brand-600 transition-colors" />
            <input 
              type="text" 
              placeholder="Search by student, topic, ID..."
              className="w-full bg-white border border-slate-200/90 rounded-xl pl-10 pr-4 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-brand-500/20 focus:border-brand-500 transition-all shadow-2xs"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          
          <div className="flex gap-1.5 overflow-x-auto pb-1 sm:pb-0 no-scrollbar">
            {["All", "Positive", "Neutral", "Negative"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={cn(
                  "px-3.5 py-2 rounded-xl border transition-all text-xs font-semibold whitespace-nowrap shadow-2xs",
                  filter === f 
                    ? "bg-brand-600 border-brand-600 text-white shadow-xs" 
                    : "bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:text-slate-900"
                )}
              >
                {f}
              </button>
            ))}
          </div>
        </div>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center py-24 gap-3">
          <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
          <p className="text-slate-500 font-medium text-xs tracking-wider uppercase">Loading repository...</p>
        </div>
      ) : (
        <>
          <div className="flex justify-between items-center text-xs font-medium text-slate-500">
            <p>Displaying <span className="text-slate-800 font-bold">{filteredReviews.length}</span> feedback records</p>
            <div className="flex items-center gap-1.5 text-slate-500">
              <SlidersHorizontal className="w-3.5 h-3.5" />
              <span>Chronological</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5 sm:gap-6">
            {filteredReviews.map((review) => (
              <ReviewCard key={review.id} review={review} onUpdate={() => {
                const fetchReviews = async () => {
                  try {
                    const data = await api.getReviews();
                    setReviews(data);
                  } catch (error) {
                    console.error("API Error:", error);
                  }
                };
                fetchReviews();
              }} />
            ))}
          </div>

          {filteredReviews.length === 0 && (
            <div className="text-center py-20 bg-white rounded-3xl border border-slate-200/90 shadow-2xs">
              <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mx-auto mb-3">
                <Filter className="w-7 h-7 text-slate-400" />
              </div>
              <h3 className="text-base font-bold text-slate-800 mb-1">No reviews found</h3>
              <p className="text-slate-500 text-xs">Try adjusting your search criteria or sentiment filter.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}
