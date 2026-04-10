"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";
import Link from "next/link";
import { auth } from "@/lib/firebase";
import { signInWithEmailAndPassword } from "firebase/auth";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    try {
      await signInWithEmailAndPassword(auth, email, password);
      router.push("/");
    } catch (err: unknown) {
      const code = (err as { code?: string }).code;
      if (code === "auth/user-not-found" || code === "auth/wrong-password" || code === "auth/invalid-credential") {
        setError("Invalid email or password. Please try again.");
      } else if (code === "auth/too-many-requests") {
        setError("Too many failed attempts. Please try again later.");
      } else {
        setError("Login failed. Please check your credentials.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleSkip = () => {
    sessionStorage.setItem("isGuest", "true");
    router.push("/");
  };

  return (
    <main className={styles.main}>
      <div className={styles.authContainer}>
        <div className={styles.header}>
          <h1 className={styles.title}>
            Welcome <span className={styles.gradientText}>Back</span>
          </h1>
          <p className={styles.subtitle}>Enter your details to continue your journey.</p>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <form className={styles.form} onSubmit={handleLogin}>
          <div className={styles.inputGroup}>
            <label>Email</label>
            <input 
              type="email" 
              placeholder="hello@example.com" 
              required 
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className={styles.inputGroup}>
            <label>Password</label>
            <input 
              type="password" 
              placeholder="••••••••" 
              required 
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          
          <button type="submit" className={styles.button} disabled={isLoading}>
            <span>{isLoading ? "Signing In..." : "Sign In"}</span>
            <div className={styles.buttonGradient}></div>
          </button>
        </form>

        <div className={styles.footer}>
          <p>
            Don&apos;t have an account? <Link href="/signup" className={styles.link}>Sign Up</Link>
          </p>
        </div>

        <div className={styles.divider}>
          <span>or</span>
        </div>

        <button className={styles.skipButton} onClick={handleSkip}>
          Continue as Guest
        </button>
      </div>
    </main>
  );
}
