"use client";

import { useState, useEffect, useRef } from "react";
import Markdown from "react-markdown";
import { Send, User, Sparkles, Moon, Lock, Mail, LogOut, Bot, Menu, X, MessageSquare, History } from "lucide-react";

// --- Auth Types ---
type AuthView = "LOGIN" | "REGISTER" | "RESET";

export default function Page() {
  const [isClient, setIsClient] = useState(false);

  // Auth State
  const [currentUser, setCurrentUser] = useState<string | null>(null);
  const [authView, setAuthView] = useState<AuthView>("LOGIN");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [authError, setAuthError] = useState("");
  const [authMsg, setAuthMsg] = useState("");

  // Chat State
  const [messages, setMessages] = useState<{ role: "user" | "bot"; content: string }[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Layout State
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    setIsClient(true);
    // Check locally stored auth
    const storedUser = localStorage.getItem("htet_active_usr");
    if (storedUser) {
      setCurrentUser(storedUser);
      loadChats(storedUser);
    }
  }, []);

  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages, loading]);

  const loadChats = (userEmail: string) => {
    const savedChats = localStorage.getItem(`htet_chats_${userEmail}`);
    if (savedChats) {
      setMessages(JSON.parse(savedChats));
    } else {
      setMessages([{ role: "bot", content: "မင်္ဂလာပါရှင်။ ကျွန်မကတော့ 'Astrology By Htet' က ဗေဒင်ဆရာမ ထက် ဖြစ်ပါတယ်။ ကံကြမ္မာရဲ့ လမ်းညွှန်မှုတွေကို ရှာဖွေဖို့ ရောက်ရှိလာတဲ့အတွက် ဝမ်းသာပါတယ်ရှင်။\n\nမိတ်ဆွေအနေနဲ့ မိမိရဲ့ မွေးသက္ကရာဇ် (နေ့၊ လ၊ ခုနှစ်) နဲ့ မွေးနေ့ကို ပြောပြပြီး မဟာဘုတ် အဟောတွေ၊ ဇာတာခွင် အခြေအနေတွေ ဒါမှမဟုတ် အခက်အခဲတွေအတွက် ယတြာကောင်းတွေကို မေးမြန်းနိုင်ပါတယ်။\n\nအချစ်ရေး၊ လူမှုရေး၊ စီးပွားရေး ဘယ်အရာကို အဓိက သိချင်ပါသလဲ? ဆရာမက ကူညီလမ်းညွှန်ပေးဖို့ အသင့်ရှိနေပါတယ်ရှင်။ အစစအရာရာ အဆင်ပြေချောမွေ့ပါစေ။" }]);
    }
  };

  const saveChats = (userEmail: string, msgs: any) => {
    localStorage.setItem(`htet_chats_${userEmail}`, JSON.stringify(msgs));
  };

  // --- Auth Handlers (Local JSON System) ---
  const handleAuth = (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError("");
    setAuthMsg("");

    const usersStr = localStorage.getItem("htet_users") || "{}";
    const users = JSON.parse(usersStr);

    if (authView === "REGISTER") {
      if (users[email]) {
        setAuthError("This email is already registered.");
        return;
      }
      users[email] = { password };
      localStorage.setItem("htet_users", JSON.stringify(users));
      setAuthMsg("Registration successful! Please login.");
      setAuthView("LOGIN");
      setPassword("");
    } else if (authView === "LOGIN") {
      if (users[email] && users[email].password === password) {
        localStorage.setItem("htet_active_usr", email);
        setCurrentUser(email);
        loadChats(email);
      } else {
        setAuthError("Invalid credentials.");
      }
    } else if (authView === "RESET") {
      if (users[email]) {
        users[email].password = password; // Direct reset for simulation
        localStorage.setItem("htet_users", JSON.stringify(users));
        setAuthMsg("Password reset successful! Please login.");
        setAuthView("LOGIN");
        setPassword("");
      } else {
        setAuthError("Email not found.");
      }
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("htet_active_usr");
    setCurrentUser(null);
    setMessages([]);
    setEmail("");
    setPassword("");
    setIsSidebarOpen(false);
  };

  const handleClearChat = () => {
    if (currentUser) {
      const initMsg = [{ role: "bot", content: "စကားပြောဆိုမှုများကို ရှင်းလင်းလိုက်ပါပြီရှင်။ ဘာများ သိလိုပါသလဲ?" }];
      setMessages(initMsg as any);
      saveChats(currentUser, initMsg);
      setIsSidebarOpen(false);
    }
  };

  // --- Chat Handlers ---
  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    const newMessages = [...messages, { role: "user" as const, content: input }];
    setMessages(newMessages);
    setInput("");
    setLoading(true);
    
    if (currentUser) saveChats(currentUser, newMessages);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: newMessages }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed");

      const msgsWithReply = [...newMessages, { role: "bot" as const, content: data.reply }];
      setMessages(msgsWithReply);
      if (currentUser) saveChats(currentUser, msgsWithReply);
    } catch (err) {
      console.error(err);
      setMessages([...newMessages, { role: "bot", content: "တောင်းပန်ပါတယ်။ အခုချိန်မှာ ဖြေကြားလို့မရသေးပါ။ ခဏနေမှ ထပ်မေးပေးပါ။ (Network Error)" }]);
    } finally {
      setLoading(false);
    }
  };

  if (!isClient) return null; // Prevent hydration mismatch

  // --- Auth View ---
  if (!currentUser) {
    return (
      <main className="min-h-[100dvh] bg-purple-100 flex items-center justify-center p-0 md:p-4 font-sans">
        <div className="w-full h-[100dvh] md:h-auto md:max-w-md bg-white md:rounded-[2rem] shadow-2xl p-8 border border-purple-100 flex flex-col justify-center">
          <div className="text-center mb-10">
            <div className="w-20 h-20 bg-gradient-to-tr from-purple-500 to-purple-700 rounded-3xl flex items-center justify-center mx-auto mb-6 shadow-xl shadow-purple-200 rotate-3">
              <Moon className="text-white w-10 h-10 -rotate-3" />
            </div>
            <h1 className="text-3xl font-black text-purple-950 tracking-tight">Astrology By Htet</h1>
            <p className="text-purple-600/80 text-sm mt-2 font-medium">Cosmic Wisdom in your Pocket</p>
          </div>

          <form onSubmit={handleAuth} className="space-y-5">
            {authMsg && <div className="p-4 bg-green-50 text-green-700 text-sm rounded-xl font-medium border border-green-100">{authMsg}</div>}
            {authError && <div className="p-4 bg-red-50 text-red-700 text-sm rounded-xl font-medium border border-red-100">{authError}</div>}

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-purple-900/60 uppercase tracking-wider ml-1">Email</label>
              <div className="relative group">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400 group-focus-within:text-purple-600 transition-colors" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-purple-50/50 border-2 border-purple-100 rounded-2xl py-3.5 pl-12 pr-4 text-purple-950 font-medium focus:outline-none focus:border-purple-500 transition-all placeholder:text-purple-300"
                  placeholder="Enter your email"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold text-purple-900/60 uppercase tracking-wider ml-1">
                {authView === "RESET" ? "New Password" : "Password"}
              </label>
              <div className="relative group">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-purple-400 group-focus-within:text-purple-600 transition-colors" />
                <input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-purple-50/50 border-2 border-purple-100 rounded-2xl py-3.5 pl-12 pr-4 text-purple-950 font-medium focus:outline-none focus:border-purple-500 transition-all placeholder:text-purple-300"
                  placeholder={authView === "RESET" ? "Enter new password" : "Enter password"}
                />
              </div>
            </div>

            <button type="submit" className="w-full bg-gradient-to-r from-purple-600 to-purple-800 hover:from-purple-700 hover:to-purple-900 text-white font-bold rounded-2xl py-4 transition-all shadow-[0_8px_30px_rgb(147,51,234,0.2)] hover:shadow-[0_8px_30px_rgb(147,51,234,0.3)] active:scale-[0.98] mt-6">
              {authView === "LOGIN" ? "Sign In" : authView === "REGISTER" ? "Create Account" : "Reset Password"}
            </button>
          </form>

          <div className="mt-8 flex flex-col items-center gap-3 text-sm text-purple-600">
            {authView === "LOGIN" ? (
              <>
                <button onClick={() => setAuthView("REGISTER")} className="hover:text-purple-900 font-bold transition-colors">Need an account? Register</button>
                <button onClick={() => setAuthView("RESET")} className="hover:text-purple-900 transition-colors">Forgot Password?</button>
              </>
            ) : (
              <button onClick={() => setAuthView("LOGIN")} className="hover:text-purple-900 font-bold transition-colors">Back to Login</button>
            )}
          </div>
        </div>
      </main>
    );
  }

  // --- Chat View (Responsive Web Version) ---
  return (
    <div className="flex h-[100dvh] bg-purple-50 font-sans overflow-hidden">
      {/* Sidebar Overlay (Mobile) */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-purple-900/20 backdrop-blur-sm z-30 md:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside 
        className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-purple-100 transform transition-transform duration-300 ease-in-out md:relative md:translate-x-0 flex flex-col ${isSidebarOpen ? "translate-x-0" : "-translate-x-full"}`}
      >
        <div className="p-6 border-b border-purple-50 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-700 rounded-xl flex items-center justify-center shadow-lg">
              <Moon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h2 className="font-bold text-gray-900 leading-tight">Astrology By Htet</h2>
              <p className="text-[10px] uppercase tracking-widest text-purple-500 font-bold">App Version</p>
            </div>
          </div>
          <button 
            onClick={() => setIsSidebarOpen(false)}
            className="md:hidden p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-50 rounded-full"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-4">
          <div className="px-4 mb-2">
            <p className="text-xs font-bold text-gray-400 uppercase tracking-widest px-2 mb-2">Menu</p>
            <button 
              className="w-full flex items-center gap-3 px-4 py-3 bg-purple-50 text-purple-700 rounded-xl font-medium transition-colors"
            >
              <MessageSquare className="w-5 h-5" />
              Current Chat
            </button>
            <button 
               onClick={handleClearChat}
              className="w-full flex items-center gap-3 px-4 py-3 text-gray-600 hover:bg-gray-50 hover:text-gray-900 rounded-xl font-medium transition-colors mt-1"
            >
              <History className="w-5 h-5" />
              New Chat / Clear Chat
            </button>
          </div>
        </div>

        <div className="p-4 border-t border-purple-50">
          <div className="flex items-center gap-3 mb-4 px-2">
            <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center text-purple-600 font-bold overflow-hidden">
               {currentUser?.charAt(0).toUpperCase()}
            </div>
            <div className="flex-1 overflow-hidden text-left">
              <p className="text-sm font-bold text-gray-900 truncate">{currentUser}</p>
              <p className="text-xs text-gray-500 truncate">Logged in</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-white border border-gray-200 hover:bg-gray-50 text-red-600 rounded-xl font-bold transition-all"
          >
            <LogOut className="w-4 h-4" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col min-w-0 relative bg-white md:bg-transparent">
        {/* Header */}
        <header className="bg-white/80 backdrop-blur-xl border-b border-purple-100 px-5 py-4 flex items-center justify-between shrink-0 z-20 shadow-sm md:shadow-none md:bg-white md:border-b-0 md:border-purple-50">
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsSidebarOpen(true)}
              className="md:hidden p-2 -ml-2 text-gray-600 hover:bg-purple-50 rounded-xl transition-colors"
            >
              <Menu className="w-6 h-6" />
            </button>
            <div className="md:hidden flex items-center gap-2">
              <Moon className="w-5 h-5 text-purple-600" />
              <h1 className="text-lg font-bold text-gray-900">Astrology By Htet</h1>
            </div>
            <div className="hidden md:flex items-center gap-2">
              <h1 className="text-xl font-black text-gray-900">Chat</h1>
            </div>
          </div>
          
          <div className="flex items-center gap-1">
             <span className="px-2.5 py-1 bg-green-100 text-green-700 text-[10px] font-bold uppercase tracking-widest rounded-full flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span> Online
              </span>
          </div>
        </header>

        {/* Chat Area */}
        <div className="flex-1 overflow-y-auto p-4 md:p-8 space-y-6 pb-32 md:pb-8 flex flex-col md:items-center">
          <div className="text-center my-4 md:my-6 w-full max-w-3xl">
            <span className="px-3 py-1 bg-purple-50 md:bg-white md:border md:border-gray-100 text-purple-400 text-xs font-bold uppercase tracking-widest rounded-full">Today</span>
          </div>

          <div className="w-full max-w-3xl space-y-6">
            {messages.map((msg, i) => (
              <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] md:max-w-[75%] flex gap-3 ${msg.role === "user" ? "flex-row-reverse" : "flex-row"} items-end`}>
                  
                  {/* Avatar (only for bot) */}
                  {msg.role === "bot" && (
                    <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center shrink-0 mb-1 shadow-md">
                      <Bot className="w-4 h-4 md:w-5 md:h-5 text-white" />
                    </div>
                  )}

                  {/* Bubble */}
                  <div className={`
                    px-5 py-3.5 shadow-sm text-[15px] leading-relaxed
                    ${msg.role === "user" 
                      ? "bg-purple-600 text-white rounded-3xl rounded-br-sm shadow-purple-200" 
                      : "bg-white border border-gray-100 md:border-purple-50 text-gray-800 rounded-3xl rounded-bl-sm"}
                  `}>
                    <div className={`prose prose-sm md:prose-base max-w-none ${msg.role === "user" ? "prose-invert" : "prose-purple"}`}>
                      <Markdown>{msg.content}</Markdown>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            {loading && (
              <div className="flex justify-start">
                <div className="max-w-[85%] flex gap-3 items-end">
                  <div className="w-8 h-8 md:w-10 md:h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-full flex items-center justify-center shrink-0 mb-1 shadow-md">
                    <Sparkles className="w-4 h-4 md:w-5 md:h-5 text-white animate-spin" />
                  </div>
                  <div className="bg-white border border-gray-100 rounded-3xl rounded-bl-sm px-5 py-4 shadow-sm flex items-center gap-1.5">
                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce"></span>
                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-100"></span>
                    <span className="w-2 h-2 bg-purple-400 rounded-full animate-bounce delay-200"></span>
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="absolute bottom-0 left-0 right-0 md:relative bg-white/90 backdrop-blur-xl border-t border-purple-50 p-4 md:px-8 md:py-6 shrink-0 pb-safe z-20">
          <form onSubmit={handleSend} className="relative flex items-center mx-auto max-w-3xl w-full">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 hover:border-purple-200 text-gray-900 text-[15px] font-medium rounded-2xl md:rounded-full py-4 pl-6 pr-16 focus:outline-none focus:ring-4 focus:ring-purple-500/10 focus:border-purple-500 transition-all placeholder:text-gray-400 shadow-inner"
              placeholder="မေးခွန်းရိုက်ထည့်ပါ..."
              disabled={loading}
            />
            <button
              type="submit"
              disabled={!input.trim() || loading}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-11 h-11 bg-purple-600 text-white rounded-xl md:rounded-full flex items-center justify-center hover:bg-purple-700 transition-transform active:scale-95 shadow-md disabled:opacity-50 disabled:active:scale-100 disabled:cursor-not-allowed"
            >
              <Send className="w-5 h-5 ml-1" />
            </button>
          </form>
          <div className="text-center mt-3 hidden md:block">
            <p className="text-[11px] text-gray-400 font-medium">Astrology By Htet - AI can make mistakes. Consider verifying important information.</p>
          </div>
        </div>
      </main>
      
      {/* Global CSS for Tailwind Typography overriding & layout adjustments */}
      <style jsx global>{`
        .pb-safe { padding-bottom: env(safe-area-inset-bottom, 1rem); }
        .prose-purple p { color: inherit; margin-top: 0.25em; margin-bottom: 0.25em; }
        .prose-purple p:first-child { margin-top: 0; }
        .prose-purple p:last-child { margin-bottom: 0; }
        .prose-purple h1, .prose-purple h2, .prose-purple h3, .prose-purple h4 { color: #581c87; margin-bottom: 0.5em; font-weight: 800; }
        .prose-purple strong { color: #6b21a8; font-weight: 700; }
        .prose-purple a { color: #9333ea; text-decoration: underline; }
        .prose-invert p { color: inherit; margin: 0; }
        
        /* Scrollbar styling */
        ::-webkit-scrollbar { width: 6px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: rgba(147, 51, 234, 0.15); border-radius: 10px; }
        ::-webkit-scrollbar-thumb:hover { background: rgba(147, 51, 234, 0.3); }
      `}</style>
    </div>
  );
}

