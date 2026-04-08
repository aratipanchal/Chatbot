"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "./login.module.css";
import Link from "next/link";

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

    // Simulate login logic
    setTimeout(() => {
      localStorage.setItem("isLoggedIn", "true");
      router.push("/"); // Back to the chat dashboard
      setIsLoading(false);
    }, 1000);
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
            Don't have an account? <Link href="/signup" className={styles.link}>Sign Up</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
