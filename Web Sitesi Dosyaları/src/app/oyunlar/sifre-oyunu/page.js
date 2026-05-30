"use client";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function SifreOyunuPage() {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [score, setScore] = useState(0);
  const [isCompleted, setIsCompleted] = useState(false);

  // Kriterler
  const criteria = [
    { id: 1, text: "En az 8 karakter", valid: password.length >= 8 },
    { id: 2, text: "Büyük harf içeriyor (A-Z)", valid: /[A-Z]/.test(password) },
    { id: 3, text: "Küçük harf içeriyor (a-z)", valid: /[a-z]/.test(password) },
    { id: 4, text: "Rakam içeriyor (0-9)", valid: /[0-9]/.test(password) },
    { id: 5, text: "Özel karakter içeriyor (!@#$)", valid: /[^A-Za-z0-9]/.test(password) },
  ];

  // Her tuşa basıldığında skoru hesapla
  useEffect(() => {
    const validCount = criteria.filter((c) => c.valid).length;
    // Toplam 5 kriter var, her biri 20 puan
    const newScore = validCount * 20; 
    setScore(newScore);

    if (newScore === 100) {
      setIsCompleted(true);
    } else {
      setIsCompleted(false);
    }
  }, [password]);

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans flex flex-col items-center justify-center p-4">
      
      {/* Üst Menü */}
      <div className="absolute top-6 left-6">
        <Link href="/oyunlar" className="flex items-center text-gray-500 hover:text-black transition-colors text-sm">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Oyunlara Dön
        </Link>
      </div>

      <div className="w-full max-w-lg bg-white p-8 rounded-2xl shadow-xl border border-gray-100">
        
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-black text-white rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
          </div>
          <h1 className="text-2xl font-bold mb-2">Güçlü Şifre Oluşturucu</h1>
          <p className="text-gray-500 text-sm">
            Hackerların kırması imkansız bir şifre oluşturabilir misin?
          </p>
        </div>

        {/* Şifre Input Alanı */}
        <div className="relative mb-6">
          <input 
            type={showPassword ? "text" : "password"}
            placeholder="Şifrenizi deneyin..."
            className="w-full p-4 pr-12 text-lg border-2 border-gray-200 rounded-xl focus:outline-none focus:border-black transition-colors"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button 
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-black"
          >
            {showPassword ? (
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3.98 8.223A10.477 10.477 0 001.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.45 10.45 0 0112 4.5c4.756 0 8.773 3.162 10.065 7.498a10.523 10.523 0 01-4.293 5.774M6.228 6.228L3 3m3.228 3.228l3.65 3.65m7.894 7.894L21 21m-3.228-3.228l-3.65-3.65m0 0a3 3 0 10-4.243-4.243m4.242 4.242L9.88 9.88" /></svg>
            ) : (
               <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M2.036 12.322a1.012 1.012 0 010-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            )}
          </button>
        </div>

        {/* İlerleme Çubuğu (Strength Meter) */}
        <div className="mb-6">
            <div className="flex justify-between text-xs font-semibold mb-1 uppercase tracking-wide">
                <span>Şifre Gücü</span>
                <span>%{score}</span>
            </div>
            <div className="w-full h-3 bg-gray-100 rounded-full overflow-hidden">
                <div 
                    className={`h-full transition-all duration-500 ease-out ${
                        score < 40 ? 'bg-red-500' : score < 80 ? 'bg-yellow-400' : 'bg-green-500'
                    }`}
                    style={{ width: `${score}%` }}
                ></div>
            </div>
        </div>

        {/* Kriter Listesi */}
        <div className="space-y-3 mb-8">
            {criteria.map((item) => (
                <div key={item.id} className="flex items-center text-sm">
                    <div className={`w-5 h-5 rounded-full flex items-center justify-center mr-3 transition-colors ${
                        item.valid ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'
                    }`}>
                        {item.valid ? (
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M4.5 12.75l6 6 9-13.5" /></svg>
                        ) : (
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" /></svg>
                        )}
                    </div>
                    <span className={item.valid ? 'text-black font-medium' : 'text-gray-500'}>
                        {item.text}
                    </span>
                </div>
            ))}
        </div>

        {/* Sonuç Butonu */}
        <button 
            disabled={!isCompleted}
            className={`w-full py-4 rounded-xl font-bold text-lg transition-all ${
                isCompleted 
                ? 'bg-black text-white hover:bg-gray-800 shadow-lg cursor-pointer transform hover:-translate-y-1' 
                : 'bg-gray-200 text-gray-400 cursor-not-allowed'
            }`}
        >
            {isCompleted ? "Şifreyi Onayla ve Puanı Kaydet" : "Şifreniz Henüz Zayıf"}
        </button>

      </div>
    </div>
  );
}