"use client";
import { useState } from "react";
import Link from "next/link";

// Alışveriş Senaryoları
const scenarios = [
  {
    id: 1,
    siteName: "TeknoMarkt",
    url: "http://tekno-indirim-firsati.net", // HTTP ve şüpheli domain
    secure: false, // Kilit ikonu yok
    product: "iPhone 15 Pro Max",
    price: "15.000 TL", // İnanılmaz ucuz (Dolandırıcılık)
    image: "📱",
    isSafe: false,
    explanation: "Dikkat! Web sitesi 'https' değil (kilit yok) ve fiyat gerçek olamayacak kadar ucuz. Bu bir dolandırıcılık sitesi."
  },
  {
    id: 2,
    siteName: "HepsiBurada", // Güvenilir marka taklidi değil, gerçek
    url: "https://www.hepsiburada.com/magaza/apple",
    secure: true,
    product: "Apple AirPods Pro 2",
    price: "8.499 TL", // Normal piyasa fiyatı
    image: "🎧",
    isSafe: true,
    explanation: "Güvenli bağlantı (https) var, URL doğru ve fiyat piyasa normallerinde. Güvenle alışveriş yapabilirsiniz."
  },
  {
    id: 3,
    siteName: "Amaz0n", // Typosquatting (Benzer isim)
    url: "https://www.amaz0n-tr.shop", 
    secure: true, // HTTPS olabilir ama site sahte
    product: "PlayStation 5 Oyun Konsolu",
    price: "9.999 TL", // Şüpheli ucuzluk
    image: "🎮",
    isSafe: false,
    explanation: "Tuzak! Adres çubuğuna dikkatli bakın: 'Amazon' yerine 'Amaz0n' yazıyor. HTTPS olması sitenin güvenilir olduğu anlamına gelmez, sahte site olabilir."
  },
  {
    id: 4,
    siteName: "Resmi Mağaza",
    url: "https://www.nike.com.tr/t-shirt",
    secure: true,
    product: "Spor Ayakkabı",
    price: "3.200 TL",
    image: "👟",
    isSafe: true,
    explanation: "Resmi marka sitesi, URL doğru ve bağlantı güvenli."
  }
];

export default function GuvenliAlisverisOyunu() {
  const [currentScenario, setCurrentScenario] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [isCorrect, setIsCorrect] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);

  const handleDecision = (decision) => {
    // decision: true (Satın Al / Güvenli) - false (Uzak Dur / Tehlikeli)
    const scenario = scenarios[currentScenario];
    const correct = (decision === scenario.isSafe);
    
    setIsCorrect(correct);
    if (correct) setScore(score + 1);
    setShowResult(true);
  };

  const nextScenario = () => {
    setShowResult(false);
    if (currentScenario + 1 < scenarios.length) {
      setCurrentScenario(currentScenario + 1);
    } else {
      setGameFinished(true);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 text-black font-sans flex flex-col items-center justify-center p-4">
      
      {/* Üst Menü */}
      <div className="absolute top-6 left-6">
        <Link href="/oyunlar" className="flex items-center text-gray-500 hover:text-black transition-colors text-sm">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Oyunlara Dön
        </Link>
      </div>

      <div className="w-full max-w-lg">
        
        <div className="text-center mb-6">
            <h1 className="text-2xl font-bold mb-2">Alışveriş Dedektifi 🛍️</h1>
            <p className="text-gray-500 text-sm">Bu siteden alışveriş yapmak güvenli mi?</p>
        </div>

        {!gameFinished ? (
            <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden relative">
                
                {/* Sahte Tarayıcı Barı */}
                <div className="bg-gray-100 border-b border-gray-200 p-3 flex items-center gap-3">
                    <div className="flex gap-1.5">
                        <div className="w-3 h-3 rounded-full bg-red-400"></div>
                        <div className="w-3 h-3 rounded-full bg-yellow-400"></div>
                        <div className="w-3 h-3 rounded-full bg-green-400"></div>
                    </div>
                    {/* Adres Çubuğu */}
                    <div className="flex-1 bg-white rounded-md px-3 py-1.5 text-xs flex items-center text-gray-600 overflow-hidden border border-gray-300">
                        {scenarios[currentScenario].secure ? (
                            <svg className="w-3 h-3 text-green-600 mr-2 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z" clipRule="evenodd" /></svg>
                        ) : (
                            <div className="flex items-center text-red-500 mr-2 flex-shrink-0 font-bold">
                                <span>!</span>
                                <span className="ml-1 text-[10px]">Güvenli Değil</span>
                            </div>
                        )}
                        <span className="truncate">{scenarios[currentScenario].url}</span>
                    </div>
                </div>

                {/* Web Sitesi İçeriği */}
                <div className="p-8 text-center">
                    <div className="text-sm text-gray-400 mb-4 tracking-widest uppercase font-bold">{scenarios[currentScenario].siteName}</div>
                    
                    <div className="w-32 h-32 bg-gray-50 rounded-2xl mx-auto flex items-center justify-center text-6xl shadow-inner mb-6">
                        {scenarios[currentScenario].image}
                    </div>
                    
                    <h3 className="text-xl font-bold mb-2">{scenarios[currentScenario].product}</h3>
                    <div className="text-3xl font-black text-black mb-6">{scenarios[currentScenario].price}</div>

                    {!showResult ? (
                        <div className="grid grid-cols-2 gap-4 mt-8">
                            <button 
                                onClick={() => handleDecision(true)}
                                className="py-3 px-4 bg-black text-white rounded-xl font-bold hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                                Satın Al
                            </button>
                            <button 
                                onClick={() => handleDecision(false)}
                                className="py-3 px-4 bg-gray-200 text-gray-700 rounded-xl font-bold hover:bg-gray-300 transition-colors flex items-center justify-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" /></svg>
                                Uzak Dur
                            </button>
                        </div>
                    ) : (
                        <div className="mt-6 animate-fade-in text-left bg-gray-50 p-4 rounded-xl border border-gray-200">
                             <div className={`font-bold mb-1 ${isCorrect ? 'text-green-600' : 'text-red-600'}`}>
                                {isCorrect ? "Doğru Karar! ✅" : "Yanlış Karar! ❌"}
                            </div>
                            <p className="text-sm text-gray-600 mb-4 leading-relaxed">
                                {scenarios[currentScenario].explanation}
                            </p>
                            <button 
                                onClick={nextScenario}
                                className="w-full bg-black text-white py-3 rounded-lg text-sm font-bold hover:bg-gray-900"
                            >
                                Devam Et
                            </button>
                        </div>
                    )}
                </div>
            </div>
        ) : (
             <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center">
                <div className="w-20 h-20 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                    🛍️
                </div>
                <h2 className="text-2xl font-bold mb-2">Alışveriş Tamamlandı!</h2>
                <p className="text-gray-500 mb-6">
                    Toplam Skorun: <span className="font-bold text-black text-lg">{score} / {scenarios.length}</span>
                </p>
                
                <div className="space-y-3">
                    <button 
                        onClick={() => window.location.reload()}
                        className="w-full border-2 border-black text-black py-3 rounded-xl font-bold hover:bg-gray-50 transition-colors"
                    >
                        Tekrar Oyna
                    </button>
                    <Link href="/oyunlar">
                        <button className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors">
                            Oyunlara Dön
                        </button>
                    </Link>
                </div>
            </div>
        )}
      </div>
    </div>
  );
}