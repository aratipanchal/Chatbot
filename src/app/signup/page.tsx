"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import styles from "../login/login.module.css";
import Link from "next/link";

export default function SignUp() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();

  const handleSignUp = (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");

    // Simulate signup logic
    setTimeout(() => {
      localStorage.setItem("isLoggedIn", "true");
      router.push("/"); // Back to the chat dashboard
      setIsLoading(false);
    }, 1500);
  };

  return (
    <main className={styles.main}>
      <div className={styles.authContainer}>
        <div className={styles.header}>
          <h1 className={styles.title}>
            Join the <span className={styles.gradientText}>Revolution</span>
          </h1>
          <p className={styles.subtitle}>Create your account to start chatting with AI.</p>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        <form className={styles.form} onSubmit={handleSignUp}>
          <div className={styles.inputGroup}>
            <label>Name</label>
            <input 
              type="text" 
              placeholder="Arati" 
              required 
              value={name}
              onChange={(e) => setName(e.target.value)}
            />
          </div>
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
            <span>{isLoading ? "Creating Account..." : "Create Account"}</span>
            <div className={styles.buttonGradient}></div>
          </button>
        </form>

        <div className={styles.footer}>
          <p>
            Already have an account? <Link href="/login" className={styles.link}>Sign In</Link>
          </p>
        </div>
      </div>
    </main>
  );
}
