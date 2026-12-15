"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Eye, EyeOff, Heart, LockKeyhole, Sparkles } from "lucide-react";
import {
  createUserWithEmailAndPassword,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  updateProfile,
} from "firebase/auth";
import { ThemeToggle } from "@/components/theme-toggle";
import { useFirebaseAuth } from "@/components/firebase-auth-provider";
import { getFirebaseAuth, isFirebaseConfigured } from "@/lib/firebase-client";

function getFirebaseErrorMessage(error) {
  const messages = {
    "auth/email-already-in-use": "An account already exists for this email. Sign in instead.",
    "auth/invalid-credential": "Email or password is incorrect.",
    "auth/invalid-login-credentials": "Email or password is incorrect.",
    "auth/invalid-email": "Enter a valid email address.",
    "auth/network-request-failed": "Network error. Check your connection and try again.",
    "auth/too-many-requests": "Too many attempts. Wait a little and try again.",
    "auth/user-not-found": "Email or password is incorrect.",
    "auth/weak-password": "Choose a stronger password.",
    "auth/wrong-password": "Email or password is incorrect.",
  };
  return messages[error?.code] ?? error?.message ?? "Firebase authentication failed.";
}

export function AuthForm({ initialMode }) {
  const router = useRouter();
  const { user, authError: authStateError } = useFirebaseAuth();
  const [mode, setMode] = useState(initialMode);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [message, setMessage] = useState("");
  const [authError, setAuthError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) router.replace("/");
  }, [router, user]);

  async function submit(event) {
    event.preventDefault();
    const nextErrors = {};
    if (mode === "register" && name.trim().length < 2) {
      nextErrors.name = "Please enter your name.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      nextErrors.email = "Enter a valid email address.";
    }
    if (mode !== "forgot" && password.length < 8) {
      nextErrors.password = "Use at least 8 characters.";
    }
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSubmitting(true);
    setMessage("");
    setAuthError("");
    try {
      const auth = getFirebaseAuth();
      if (mode === "forgot") {
        await sendPasswordResetEmail(auth, email.trim());
        setMessage("If there’s an account for that email, a reset link is on its way.");
      } else if (mode === "register") {
        const credential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(credential.user, { displayName: name.trim() });
        router.replace("/");
      } else {
        await signInWithEmailAndPassword(auth, email.trim(), password);
        router.replace("/");
      }
    } catch (error) {
      if (mode === "forgot" && error?.code === "auth/user-not-found") {
        setMessage("If there’s an account for that email, a reset link is on its way.");
      } else {
        setAuthError(getFirebaseErrorMessage(error));
      }
    } finally {
      setSubmitting(false);
    }
  }

  const heading =
    mode === "register"
      ? "A little help for your next chapter."
      : mode === "login"
        ? "Good to see you again."
        : "Let’s get you back in.";

  return (
    <main className="auth-page">
      <section className="auth-story">
        <Link className="public-brand" href="/welcome">
          <span className="brand-mark">
            <span />
            <span />
            <span />
          </span>
          <span>
            resume<span>lens</span>
          </span>
        </Link>
        <Link className="auth-back" href="/welcome">
          <ArrowLeft size={14} /> Back to ResumeLens
        </Link>
        <div className="auth-story__main">
          <span className="public-eyebrow">
            <Heart size={14} /> YOUR EXPERIENCE MATTERS
          </span>
          <h1>{heading}</h1>
          <p>Good careers aren’t built in a day. A thoughtful next step can make all the difference.</p>
          <div className="auth-story__note">
            <span className="auth-story__spark">
              <Sparkles size={17} />
            </span>
            <div>
              <strong>Local Qwen2.5-VL privacy</strong>
              <span>Your resume analysis runs on your own machine using Ollama.</span>
            </div>
          </div>
        </div>
        <div className="auth-story__footer">
          <LockKeyhole size={14} /> Your resume stays yours. Always.
        </div>
        <div className="auth-story__decoration" aria-hidden="true">
          <span />
          <span />
          <span />
        </div>
      </section>

      <section className="auth-form-side">
        <div className="auth-form-wrap">
          <div className="auth-form-tools">
            <div className="auth-mobile-brand">
              <Link className="public-brand" href="/welcome">
                <span className="brand-mark">
                  <span />
                  <span />
                  <span />
                </span>
                <span>
                  resume<span>lens</span>
                </span>
              </Link>
            </div>
            <ThemeToggle />
          </div>
          <span className="eyebrow">
            {mode === "forgot" ? "ACCOUNT RECOVERY" : "YOUR SPACE IS READY"}
          </span>
          <h2>
            {mode === "register"
              ? "Create your account"
              : mode === "login"
                ? "Welcome back"
                : "Reset your password"}
          </h2>
          <p className="auth-form-intro">
            {mode === "register"
              ? "A fresh perspective on your resume is just a few details away."
              : mode === "login"
                ? "Pick up where you left off. Your next step is waiting."
                : "We’ll send a reset link if we find an account for that email."}
          </p>

          {mode !== "forgot" && (
            <div className="auth-mode-tabs" role="tablist" aria-label="Account access">
              <button
                type="button"
                role="tab"
                aria-selected={mode === "register"}
                className={mode === "register" ? "auth-mode-tab auth-mode-tab--active" : "auth-mode-tab"}
                onClick={() => {
                  setMode("register");
                  setErrors({});
                  setMessage("");
                  setAuthError("");
                }}
              >
                Create account
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={mode === "login"}
                className={mode === "login" ? "auth-mode-tab auth-mode-tab--active" : "auth-mode-tab"}
                onClick={() => {
                  setMode("login");
                  setErrors({});
                  setMessage("");
                  setAuthError("");
                }}
              >
                Sign in
              </button>
            </div>
          )}

          <form className="auth-form" onSubmit={submit} noValidate>
            {mode === "register" && (
              <label className="auth-field">
                <span>Your name</span>
                <input
                  autoComplete="name"
                  value={name}
                  onChange={(event) => setName(event.target.value)}
                  placeholder="Your full name"
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "name-error" : undefined}
                />
                {errors.name && (
                  <small id="name-error" className="field-error">
                    {errors.name}
                  </small>
                )}
              </label>
            )}

            <label className="auth-field">
              <span>Email address</span>
              <input
                type="email"
                autoComplete="email"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                placeholder="you@example.com"
                aria-invalid={!!errors.email}
                aria-describedby={errors.email ? "email-error" : undefined}
              />
              {errors.email && (
                <small id="email-error" className="field-error">
                  {errors.email}
                </small>
              )}
            </label>

            {mode !== "forgot" && (
              <label className="auth-field">
                <span>Password</span>
                <div className="auth-password">
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete={mode === "register" ? "new-password" : "current-password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 8 characters"
                    aria-invalid={!!errors.password}
                    aria-describedby={errors.password ? "password-error" : undefined}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword(!showPassword)}
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
                {errors.password && (
                  <small id="password-error" className="field-error">
                    {errors.password}
                  </small>
                )}
              </label>
            )}

            {mode === "login" && (
              <button
                className="auth-forgot"
                type="button"
                onClick={() => {
                  setMode("forgot");
                  setErrors({});
                  setMessage("");
                  setAuthError("");
                }}
              >
                Forgot password?
              </button>
            )}

            {message && (
              <p className="auth-success" role="status">
                {message}
              </p>
            )}

            {(authError || authStateError) && (
              <p className="auth-error" role="alert">
                {authError || authStateError}
              </p>
            )}

            {!isFirebaseConfigured() && (
              <p className="auth-error" role="alert">
                Firebase is not configured. Follow the Firebase setup steps in README.md.
              </p>
            )}

            <button
              className="button button--primary auth-submit"
              type="submit"
              disabled={submitting || !isFirebaseConfigured()}
            >
              {submitting
                ? "Please wait…"
                : mode === "register"
                ? "Create my account"
                : mode === "login"
                  ? "Sign in"
                  : "Send reset link"}
              {!submitting && <ArrowRight size={16} />}
            </button>
          </form>

          {mode === "forgot" && (
            <button
              className="auth-back-to-login"
              type="button"
              onClick={() => {
                setMode("login");
                setMessage("");
                setAuthError("");
              }}
            >
              <ArrowLeft size={14} /> Back to sign in
            </button>
          )}

          {mode === "register" && (
            <p className="auth-terms">
              By creating an account, you agree to our{" "}
              <button type="button">Terms</button> and{" "}
              <button type="button">Privacy Policy</button>.
            </p>
          )}

          <div className="auth-safe-note">
            <LockKeyhole size={14} />
            <span>Firebase secures your account. Resume scans stay in this browser.</span>
          </div>
        </div>
      </section>
    </main>
  );
}
