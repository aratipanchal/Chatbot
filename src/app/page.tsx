"use client";

import { useState, useRef, useEffect } from "react";
import styles from "./page.module.css";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { auth, db } from "@/lib/firebase";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";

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
  const [isGuest, setIsGuest] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();

  useEffect(() => {
    const guest = sessionStorage.getItem("isGuest") === "true";
    setIsGuest(guest);

    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setIsLoggedIn(!!user);
    });
    return () => unsubscribe();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isLoading]);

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

  const handleLogout = async () => {
    if (isGuest) {
      sessionStorage.removeItem("isGuest");
      setIsGuest(false);
    } else {
      await signOut(auth);
    }
    setMessages([]);
  };

  const saveChatToFirestore = async (msgs: Message[]) => {
    if (msgs.length === 0) return;
    try {
      const user = auth.currentUser;
      const collectionPath = user
        ? `users/${user.uid}/chats`
        : "guests/anonymous/chats";
      await addDoc(collection(db, collectionPath), {
        messages: msgs,
        createdAt: serverTimestamp(),
        title: msgs[0]?.content?.slice(0, 60) ?? "Chat",
      });
    } catch (err) {
      console.error("Failed to save chat:", err);
    }
  };

  const handleNewChat = () => {
    if (messages.length > 0) {
      const confirmed = window.confirm("Start a new chat? This will clear the current conversation.");
      if (!confirmed) return;
      saveChatToFirestore(messages);
    }
    setMessages([]);
    setInput("");
  };

  if (isLoggedIn === null) return null; // Avoid flicker

  if (!isLoggedIn && !isGuest) {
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
            <div className={styles.headerActions}>
              <button className={styles.newChatBtn} onClick={handleNewChat} title="New Chat">
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 5v14M5 12h14"/>
                </svg>
                New Chat
              </button>
              <button className={styles.logoutBtn} onClick={handleLogout}>Logout</button>
            </div>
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
