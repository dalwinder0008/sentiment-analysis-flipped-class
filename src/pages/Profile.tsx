import { useEffect, useState } from "react";
import { User as UserIcon, Mail, Phone, MapPin, Calendar, Star, MessageSquare, Award, Edit3, Save, X, Loader2 } from "lucide-react";
import { Review } from "@/src/types";
import ReviewCard from "@/src/components/ReviewCard";
import { useAuth } from "@/src/components/AuthProvider";
import { api } from "@/src/lib/api";

export default function Profile() {
  const { user, profile, refreshProfile } = useAuth();
  const [userReviews, setUserReviews] = useState<Review[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [editData, setEditData] = useState({
    display_name: "",
    phone_number: "",
    bio: "",
    location: ""
  });

  useEffect(() => {
    if (profile) {
      setEditData({
        display_name: profile.display_name || user?.displayName || "",
        phone_number: profile.phone_number || "",
        bio: profile.bio || "",
        location: profile.location || ""
      });
    }
  }, [profile, user]);

  useEffect(() => {
    const fetchUserReviews = async () => {
      if (!user?.email) return;
      try {
        const reviews = await api.getUserReviews(user.email);
        setUserReviews(reviews);
      } catch (error) {
        console.error("API Error:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchUserReviews();
  }, [user]);

  const handleSave = async () => {
    if (!user) return;
    setIsSaving(true);
    try {
      await api.updateProfile({
        uid: user.uid,
        email: user.email,
        display_name: editData.display_name,
        phone_number: editData.phone_number,
        photo_url: user.photoURL,
        bio: editData.bio,
        location: editData.location
      });
      await refreshProfile();
      setIsEditing(false);
    } catch (error) {
      console.error("Save Error:", error);
    } finally {
      setIsSaving(false);
    }
  };

  if (!user) return null;

  const avgRating = userReviews.length > 0 
    ? (userReviews.reduce((acc, r) => acc + r.rating, 0) / userReviews.length).toFixed(1) 
    : "0.0";

  return (
    <div className="p-4 sm:p-8 max-w-6xl mx-auto space-y-6 sm:space-y-8">
      {/* Profile Header */}
      <div className="bg-white/95 backdrop-blur-md rounded-3xl p-6 sm:p-8 border border-slate-200/90 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500/5 rounded-full blur-[80px] -mr-32 -mt-32 pointer-events-none" />
        
        <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-center md:items-start relative z-10">
          <div className="relative shrink-0">
            <div className="w-28 h-28 sm:w-32 sm:h-32 rounded-2xl overflow-hidden border-4 border-slate-100 shadow-md bg-slate-100 flex items-center justify-center">
              {user.photoURL ? (
                <img src={user.photoURL} alt={user.displayName || ""} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              ) : (
                <UserIcon className="w-14 h-14 text-slate-400" />
              )}
            </div>
            <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-brand-600 rounded-lg flex items-center justify-center border-2 border-white shadow-sm">
              <Award className="w-4 h-4 text-white" />
            </div>
          </div>

          <div className="flex-1 text-center md:text-left space-y-3 sm:space-y-4">
            <div className="flex flex-col md:flex-row items-center md:items-start justify-between gap-3">
              <div>
                {isEditing ? (
                  <input 
                    className="text-2xl sm:text-3xl font-extrabold text-slate-900 bg-slate-50 border border-slate-200 rounded-xl px-3 py-1 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                    value={editData.display_name}
                    onChange={(e) => setEditData({ ...editData, display_name: e.target.value })}
                  />
                ) : (
                  <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">{profile?.display_name || user.displayName}</h1>
                )}
                <p className="text-brand-600 font-semibold text-xs sm:text-sm mt-0.5">Verified Student Contributor</p>
              </div>
              
              <div className="flex gap-2">
                {isEditing ? (
                  <>
                    <button 
                      onClick={handleSave}
                      disabled={isSaving}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold transition-all disabled:opacity-50 shadow-2xs"
                    >
                      {isSaving ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Save className="w-3.5 h-3.5" />}
                      Save
                    </button>
                    <button 
                      onClick={() => setIsEditing(false)}
                      className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 text-xs font-semibold transition-all shadow-2xs"
                    >
                      <X className="w-3.5 h-3.5" />
                      Cancel
                    </button>
                  </>
                ) : (
                  <button 
                    onClick={() => setIsEditing(true)}
                    className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-brand-50 text-brand-700 border border-brand-200/80 hover:bg-brand-100 transition-all text-xs font-semibold shadow-2xs"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    Edit Profile
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3 text-xs sm:text-sm text-slate-600">
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Mail className="w-4 h-4 text-slate-400" />
                <span className="truncate">{user.email}</span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Calendar className="w-4 h-4 text-slate-400" />
                <span>Joined {profile?.joined ? new Date(profile.joined).toLocaleDateString() : "Active Member"}</span>
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <MapPin className="w-4 h-4 text-slate-400" />
                {isEditing ? (
                  <input 
                    className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5 text-xs text-slate-800 focus:bg-white"
                    placeholder="Location"
                    value={editData.location}
                    onChange={(e) => setEditData({ ...editData, location: e.target.value })}
                  />
                ) : (
                  <span>{profile?.location || "Campus"}</span>
                )}
              </div>
              <div className="flex items-center justify-center md:justify-start gap-2">
                <Phone className="w-4 h-4 text-slate-400" />
                {isEditing ? (
                  <input 
                    className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-0.5 text-xs text-slate-800 focus:bg-white"
                    placeholder="Phone Number"
                    value={editData.phone_number}
                    onChange={(e) => setEditData({ ...editData, phone_number: e.target.value })}
                  />
                ) : (
                  <span>{profile?.phone_number || "Not provided"}</span>
                )}
              </div>
            </div>

            {isEditing ? (
              <textarea 
                className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs sm:text-sm text-slate-800 focus:bg-white focus:outline-none focus:ring-2 focus:ring-brand-500/20"
                placeholder="Write a brief bio..."
                rows={2}
                value={editData.bio}
                onChange={(e) => setEditData({ ...editData, bio: e.target.value })}
              />
            ) : (
              profile?.bio && <p className="text-xs sm:text-sm text-slate-600 leading-relaxed italic">"{profile.bio}"</p>
            )}
          </div>

          <div className="flex gap-3 shrink-0">
            <div className="bg-slate-50 border border-slate-200/80 px-5 py-3 rounded-2xl text-center shadow-2xs">
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{userReviews.length}</p>
              <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">Reviews</p>
            </div>
            <div className="bg-slate-50 border border-slate-200/80 px-5 py-3 rounded-2xl text-center shadow-2xs">
              <p className="text-xl sm:text-2xl font-extrabold text-slate-900">{avgRating}</p>
              <p className="text-[10px] text-slate-500 uppercase font-semibold tracking-wider">Avg Rating</p>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8">
        {/* Stats Column */}
        <div className="space-y-6">
          <div className="bg-white/95 rounded-3xl border border-slate-200/90 p-5 sm:p-6 shadow-sm">
            <h3 className="text-base font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Star className="w-4 h-4 text-amber-500" />
              Badges & Milestones
            </h3>
            <div className="space-y-2.5">
              {[
                { name: "First Review", date: "Initial Contribution", icon: "🌱" },
                { name: "Constructive Critic", date: "Detailed Insight", icon: "✍️" },
                { name: "Classroom Advocate", date: "Continuous Feedback", icon: "🏆" }
              ].map((a, i) => (
                <div key={i} className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200/70">
                  <span className="text-2xl">{a.icon}</span>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-slate-900">{a.name}</p>
                    <p className="text-[10px] text-slate-500">{a.date}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews Column */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base sm:text-lg font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-4 h-4 text-brand-600" />
              My Submitted Reviews
            </h3>
            <span className="text-xs text-slate-500 font-medium">{userReviews.length} total</span>
          </div>

          <div className="grid grid-cols-1 gap-4">
            {userReviews.map((review) => (
              <ReviewCard key={review.id} review={review} onUpdate={() => {
                const fetchUserReviews = async () => {
                  if (!user?.email) return;
                  try {
                    const reviews = await api.getUserReviews(user.email);
                    setUserReviews(reviews);
                  } catch (error) {
                    console.error("API Error:", error);
                  }
                };
                fetchUserReviews();
              }} />
            ))}
            {userReviews.length === 0 && !loading && (
              <div className="text-center py-12 bg-white rounded-3xl border border-slate-200 p-8 shadow-2xs">
                <p className="text-slate-500 text-sm">You haven't submitted any reviews yet.</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
