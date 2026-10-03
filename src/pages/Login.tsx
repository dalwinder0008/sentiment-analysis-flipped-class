import React from "react";
import {
  auth,
  googleProvider,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  browserPopupRedirectResolver,
  OAuthProvider
} from "@/src/lib/firebase";
import { AuthComponent } from "@/src/components/ui/sign-up";
import { useAuth } from "@/src/components/AuthProvider";
import { Navigate } from "react-router-dom";

export default function Login() {
  const { user, loading } = useAuth();

  if (user && !loading) {
    return <Navigate to="/" replace />;
  }

  const handleGoogleLogin = async () => {
    await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
  };

  const handleAppleLogin = async () => {
    const appleProvider = new OAuthProvider('apple.com');
    await signInWithPopup(auth, appleProvider, browserPopupRedirectResolver);
  };

  const handleEmailLogin = async (email: string, password: string) => {
    await signInWithEmailAndPassword(auth, email, password);
  };

  const handleEmailSignup = async (email: string, password: string) => {
    await createUserWithEmailAndPassword(auth, email, password);
  };

  const CustomLogo = () => (
    <div className="bg-brand-600 text-white rounded-xl p-1.5 flex items-center justify-center w-10 h-10 shadow-lg shadow-brand-600/40">
      <span className="text-xl font-bold">F</span>
    </div>
  );

  return (
    <AuthComponent
      logo={<CustomLogo />}
      brandName="FlipSense"
      initialMode="login"
      onGoogleLogin={handleGoogleLogin}
      onAppleLogin={handleAppleLogin}
      onEmailLogin={handleEmailLogin}
      onEmailSignup={handleEmailSignup}
    />
  );
}
