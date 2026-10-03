import * as React from "react";
import { Component, ErrorInfo, ReactNode } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import Layout from "./components/Layout";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import SubmitReview from "./pages/SubmitReview";
import AllReviews from "./pages/AllReviews";
import Profile from "./pages/Profile";
import Login from "./pages/Login";
import { AuthProvider, useAuth } from "./components/AuthProvider";
import CompleteProfileModal from "./components/CompleteProfileModal";

const ProtectedRoute = ({ children }: { children: React.ReactNode }) => {
  const { user, loading } = useAuth();
  
  if (loading) return (
    <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center">
      <div className="flex flex-col items-center gap-3">
        <div className="w-10 h-10 border-3 border-brand-200 border-t-brand-600 rounded-full animate-spin" />
        <p className="text-slate-500 font-mono text-xs uppercase tracking-widest">
          Authenticating Session...
        </p>
      </div>
    </div>
  );
  if (!user) return <Navigate to="/login" />;
  
  return (
    <>
      <CompleteProfileModal />
      {children}
    </>
  );
};

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = {
      hasError: false,
      error: null
    };
  }

  public static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAFAFC] flex items-center justify-center p-8 text-center text-slate-900">
          <div className="max-w-md space-y-4 bg-white p-8 rounded-3xl border border-slate-200 shadow-xl">
            <h1 className="text-2xl font-bold text-rose-600">Something went wrong</h1>
            <p className="text-slate-600 text-sm">{this.state.error?.message || "An unexpected error occurred."}</p>
            <button 
              onClick={() => window.location.reload()}
              className="btn-primary w-full text-sm font-semibold"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route
              path="/*"
              element={
                <ProtectedRoute>
                  <Layout>
                    <Routes>
                      <Route path="/" element={<Home />} />
                      <Route path="/dashboard" element={<Dashboard />} />
                      <Route path="/submit" element={<SubmitReview />} />
                      <Route path="/reviews" element={<AllReviews />} />
                      <Route path="/profile" element={<Profile />} />
                    </Routes>
                  </Layout>
                </ProtectedRoute>
              }
            />
          </Routes>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}
