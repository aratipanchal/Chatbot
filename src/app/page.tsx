"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./page.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";

type Message = {
  role: "user" | "assistant";
  content: string;
};

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState<boolean | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const loggedIn = localStorage.getItem("isLoggedIn") === "true";
    setIsLoggedIn(loggedIn);
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isLoggedIn) {
      scrollToBottom();
    }
  }, [messages, isLoading, isLoggedIn]);

  const handleSendMessage = async () => {
    if (!input.trim() || isLoading) return;

    const userMessage: Message = { role: "user", content: input };
    const newMessages = [...messages, userMessage];
    
    setMessages(newMessages);
    setInput("");
    setIsLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });

      const data = await res.json();
      
      if (data.answer) {
        setMessages([...newMessages, { role: "assistant", content: data.answer }]);
      } else if (data.error) {
        setMessages([...newMessages, { role: "assistant", content: `Error: ${data.error}` }]);
      }
    } catch (error) {
      setMessages([...newMessages, { role: "assistant", content: "Failed to connect to the server." }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("isLoggedIn");
    setIsLoggedIn(false);
    setMessages([]);
  };

  if (isLoggedIn === null) return null; // Avoid flicker

  if (!isLoggedIn) {
    return (
      <main className={styles.main}>
        <div className={styles.landingCard}>
          <div className={styles.header}>
            <h1 className={styles.title}>
              Welcome to <span className={styles.gradientText}>Nexus AI</span>
            </h1>
            <p className={styles.subtitle}>Log in to experience the future of conversation.</p>
          </div>
          <div className={styles.landingActions}>
            <Link href="/login" className={styles.primaryLink}>Get Started</Link>
            <Link href="/signup" className={styles.secondaryLink}>Create Account</Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className={styles.main}>
      <div className={styles.chatContainer}>
        <div className={styles.header}>
          <div className={styles.headerTop}>
            <h1 className={styles.titleSmall}>
              Ask <span className={styles.gradientText}>Anything</span>
            </h1>
            <button className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
          </div>
          <p className={styles.subtitleSmall}>Chat with your digital companion.</p>
        </div>

        <div className={styles.messagesList}>
          {messages.length === 0 && (
            <div className={styles.emptyState}>
              <p>Start a conversation to see the magic happen!</p>
            </div>
          )}
          {messages.map((msg, index) => (
            <div 
              key={index} 
              className={`${styles.messageWrapper} ${msg.role === "user" ? styles.userRow : styles.assistantRow}`}
            >
              <div className={`${styles.bubble} ${msg.role === "user" ? styles.userBubble : styles.assistantBubble}`}>
                {msg.content}
              </div>
            </div>
          ))}
          {isLoading && (
            <div className={styles.assistantRow}>
              <div className={`${styles.bubble} ${styles.assistantBubble}`}>
                <span className={styles.typingDot}>.</span>
                <span className={styles.typingDot}>.</span>
                <span className={styles.typingDot}>.</span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        <div className={styles.inputArea}>
          <div className={`${styles.searchBox} ${isFocused ? styles.focused : ""}`}>
            <input
              type="text"
              className={styles.input}
              placeholder="How can I help you today?"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
              disabled={isLoading}
            />
            <button 
              className={`${styles.button} ${isLoading ? styles.loading : ""}`}
              onClick={handleSendMessage}
              disabled={isLoading || !input.trim()}
            >
              <span>{isLoading ? "Wait..." : "Send"}</span>
              <div className={styles.buttonGradient}></div>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
