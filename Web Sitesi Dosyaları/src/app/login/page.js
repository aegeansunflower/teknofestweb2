"use client";
import { useState } from "react";
// DİKKAT: Giriş sayfası için doğru yol budur (iki nokta)
import { auth } from "../../lib/firebase"; 
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from "firebase/auth";
import { useRouter } from "next/navigation";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isLogin, setIsLogin] = useState(true);
  const [error, setError] = useState("");
  const router = useRouter();

  const handleAuth = async (e) => {
    e.preventDefault();
    setError("");

    try {
      if (isLogin) {
        await signInWithEmailAndPassword(auth, email, password);
        router.push("/"); 
      } else {
        await createUserWithEmailAndPassword(auth, email, password);
        router.push("/");
      }
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-gray-100 font-sans flex flex-col items-center justify-center relative overflow-hidden antialiased">
      {/* Ambient background glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] left-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md p-8 bg-[#0c0f1d]/50 backdrop-blur-md border border-gray-800 rounded-3xl z-10 shadow-2xl">
        <div className="text-center mb-8 flex flex-col items-center">
          {/* Logo */}
          <div className="flex items-center gap-3 mb-6">
            <div className="relative w-8 h-8 flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 rounded-xl">
              <svg className="w-4.5 h-4.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751A11.956 11.956 0 0112 5.714z" />
              </svg>
            </div>
            <span className="font-mono font-bold tracking-[0.25em] text-xs text-white uppercase">
              Siber<span className="text-emerald-400">ya</span>
            </span>
          </div>
          
          <h2 className="text-3xl font-bold text-white tracking-tight">{isLogin ? "Giriş Yap" : "Hesap Oluştur"}</h2>
          <p className="text-gray-400 text-xs mt-1.5 font-mono">// GÜVENLİ ERİŞİM PORTALI</p>
        </div>

        <form onSubmit={handleAuth} className="space-y-6">
          <div>
            <label className="block text-[10px] font-bold text-gray-500 mb-2 uppercase tracking-widest font-mono">E-posta</label>
            <input 
              type="email" 
              className="w-full px-4 py-3 border border-gray-800 focus:border-emerald-500 rounded-2xl focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all bg-gray-950/60 text-white text-xs font-sans" 
              value={email} 
              onChange={(e) => setEmail(e.target.value)} 
              required 
            />
          </div>
          <div>
            <label className="block text-[10px] font-bold text-gray-500 mb-2 uppercase tracking-widest font-mono">Şifre</label>
            <input 
              type="password" 
              className="w-full px-4 py-3 border border-gray-800 focus:border-emerald-500 rounded-2xl focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all bg-gray-950/60 text-white text-xs font-sans" 
              value={password} 
              onChange={(e) => setPassword(e.target.value)} 
              required 
            />
          </div>
          {error && <p className="text-red-400 text-[11px] font-mono leading-relaxed bg-red-950/15 border border-red-900/20 p-3 rounded-xl">{error}</p>}
          
          <button 
            type="submit" 
            className="w-full bg-emerald-500 hover:bg-emerald-400 text-black py-4 rounded-2xl font-bold font-mono text-xs tracking-wider uppercase transition-all cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.15)] hover:shadow-[0_0_25px_rgba(16,185,129,0.3)]"
          >
            {isLogin ? "GİRİŞ YAP" : "KAYIT OL"}
          </button>
        </form>
        
        <div className="text-center mt-6">
            <button 
              onClick={() => setIsLogin(!isLogin)} 
              className="text-gray-400 hover:text-emerald-400 font-mono text-xs tracking-wide hover:underline cursor-pointer"
            >
                {isLogin ? "Kayıt Defterine Ekle (Yeni Hesap)" : "Zaten Bir Hesabım Var →"}
            </button>
        </div>
      </div>
    </div>
  );
}