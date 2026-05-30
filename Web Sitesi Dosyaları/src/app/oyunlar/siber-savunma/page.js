"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { db, auth } from "@/lib/firebase"; 
import { doc, setDoc, getDoc, updateDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function SiberSavunmaOyunu() {
  // --- OYUN STATE'LERİ ---
  const [gameStatus, setGameStatus] = useState("start"); // start, playing, gameover
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [playerLane, setPlayerLane] = useState(1); // 0: Sol, 1: Orta, 2: Sağ
  const [enemies, setEnemies] = useState([]);
  const [speed, setSpeed] = useState(500); // Düşman gelme sıklığı (ms)
  
  // --- DB STATE'LERİ ---
  const [user, setUser] = useState(null);
  const [saving, setSaving] = useState(false);

  // Oyun alanı referansı (Döngü için)
  const gameLoopRef = useRef(null);
  const scoreIntervalRef = useRef(null);

  // 1. Kullanıcıyı ve Eski Rekoru Çek
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Kullanıcı varsa rekorunu getir
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().games?.["siber-savunma"]) {
          setHighScore(docSnap.data().games["siber-savunma"].score || 0);
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // 2. Klavye Kontrolleri
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameStatus !== "playing") return;
      if (e.key === "ArrowLeft") moveLeft();
      if (e.key === "ArrowRight") moveRight();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [gameStatus, playerLane]);

  // --- HAREKET FONKSİYONLARI ---
  const moveLeft = () => setPlayerLane((prev) => (prev > 0 ? prev - 1 : 0));
  const moveRight = () => setPlayerLane((prev) => (prev < 2 ? prev + 1 : 2));

  // --- OYUNU BAŞLAT ---
  const startGame = () => {
    setGameStatus("playing");
    setScore(0);
    setEnemies([]);
    setPlayerLane(1);
    setSpeed(500); // Başlangıç hızı
    
    // Skor sayacı
    if (scoreIntervalRef.current) clearInterval(scoreIntervalRef.current);
    scoreIntervalRef.current = setInterval(() => {
      setScore((prev) => prev + 1);
    }, 100); // Her 100ms'de 1 puan
  };

  // --- OYUN DÖNGÜSÜ (Game Loop) ---
  useEffect(() => {
    if (gameStatus !== "playing") return;

    const loop = setInterval(() => {
      // 1. Düşmanları aşağı indir
      setEnemies((prevEnemies) => {
        // Ekrandan çıkanları sil, kalanların Y pozisyonunu artır
        const movedEnemies = prevEnemies
          .map((e) => ({ ...e, y: e.y + 10 })) // Düşman hızı
          .filter((e) => e.y < 600); // 600px yükseklikten çıkan silinsin

        return movedEnemies;
      });

      // 2. Yeni Düşman Ekle (Rastgele)
      if (Math.random() < 0.15) { // %15 şansla yeni düşman
        const lanes = [0, 1, 2];
        const randomLane = lanes[Math.floor(Math.random() * lanes.length)];
        setEnemies((prev) => [
          ...prev, 
          { id: Date.now(), lane: randomLane, y: -50, type: Math.random() > 0.5 ? 'virus' : 'bug' }
        ]);
      }

    }, 50); // 50ms'de bir ekranı güncelle

    gameLoopRef.current = loop;
    return () => clearInterval(loop);
  }, [gameStatus]);

  // --- ÇARPIŞMA KONTROLÜ (Collision Detection) ---
  useEffect(() => {
    if (gameStatus !== "playing") return;

    // Oyuncu Y pozisyonu (Sabit altta) = 450px civarı
    // Düşman Y pozisyonu o aralığa gelirse ve Şerit (Lane) aynıysa -> GÜM
    enemies.forEach((enemy) => {
      if (enemy.y > 430 && enemy.y < 500 && enemy.lane === playerLane) {
        gameOver();
      }
    });
  }, [enemies, playerLane, gameStatus]);

  // --- OYUN BİTTİ ---
  const gameOver = () => {
    setGameStatus("gameover");
    clearInterval(gameLoopRef.current);
    clearInterval(scoreIntervalRef.current);
  };

  // --- REKOR KAYDETME ---
  const saveHighScore = async () => {
    if (!user) {
        alert("Skor kaydetmek için giriş yapmalısın.");
        return;
    }
    
    // Eğer yeni skor eskisinden düşükse kaydetme
    if (score <= highScore) {
        alert("Bu skor mevcut rekorundan düşük, kaydedilmedi.");
        return;
    }

    setSaving(true);
    try {
        const userRef = doc(db, "users", user.uid);
        await setDoc(userRef, {
            games: {
                "siber-savunma": {
                    score: score, // Sadece en yüksek skoru tutuyoruz
                    date: new Date().toISOString()
                }
            }
        }, { merge: true });
        
        setHighScore(score); // Ekrandaki rekoru güncelle
        alert("Yeni Rekor Kaydedildi! 🏆");
    } catch (error) {
        console.error("Hata:", error);
    } finally {
        setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans flex flex-col items-center justify-center p-4 overflow-hidden relative">
      
      {/* Arka Plan Efekti (Matrix Style Grid) */}
      <div className="absolute inset-0 opacity-10 pointer-events-none" 
           style={{backgroundImage: 'linear-gradient(#333 1px, transparent 1px), linear-gradient(90deg, #333 1px, transparent 1px)', backgroundSize: '20px 20px'}}>
      </div>

      {/* Üst Menü */}
      <div className="absolute top-6 left-6 z-10">
        <Link href="/oyunlar" className="flex items-center text-gray-400 hover:text-white transition-colors text-sm">
          <svg className="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Oyunlara Dön
        </Link>
      </div>

      {/* SKOR TABLOSU */}
      <div className="absolute top-6 right-6 z-10 text-right">
        <div className="text-gray-400 text-xs uppercase tracking-widest">En Yüksek Skor</div>
        <div className="text-2xl font-bold text-yellow-400 font-mono">{highScore}</div>
      </div>

      {/* OYUN ALANI */}
      <div className="relative w-full max-w-md h-[600px] bg-black border-4 border-gray-800 rounded-2xl overflow-hidden shadow-2xl">
        
        {/* Şerit Çizgileri */}
        <div className="absolute inset-0 flex">
            <div className="w-1/3 border-r border-gray-800 border-dashed opacity-30"></div>
            <div className="w-1/3 border-r border-gray-800 border-dashed opacity-30"></div>
            <div className="w-1/3"></div>
        </div>

        {/* --- OYUN DURUMLARI --- */}

        {/* 1. BAŞLANGIÇ EKRANI */}
        {gameStatus === "start" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/80 z-20 text-center p-6">
                <div className="w-20 h-20 bg-blue-500 rounded-full flex items-center justify-center mb-4 animate-pulse">
                    <svg className="w-10 h-10 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
                </div>
                <h1 className="text-3xl font-bold mb-2">Siber Savunma</h1>
                <p className="text-gray-400 mb-8 text-sm">Gelen virüslerden kaçmak için <br/>sağa veya sola git!</p>
                <button onClick={startGame} className="bg-blue-600 hover:bg-blue-500 text-white px-8 py-3 rounded-full font-bold transition-all transform hover:scale-105">
                    BAŞLAT 🚀
                </button>
            </div>
        )}

        {/* 2. OYUN BİTTİ EKRANI */}
        {gameStatus === "gameover" && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-red-900/90 z-20 text-center p-6">
                <h2 className="text-4xl font-bold text-white mb-2">HACKLENDİN! 💀</h2>
                <div className="text-6xl font-mono font-bold text-yellow-300 mb-6">{score}</div>
                
                <div className="space-y-3 w-full max-w-xs">
                    <button onClick={saveHighScore} disabled={saving || score <= highScore} className={`w-full py-3 rounded-xl font-bold transition-colors ${score > highScore ? 'bg-green-500 hover:bg-green-600 text-white' : 'bg-gray-600 text-gray-300 cursor-not-allowed'}`}>
                        {saving ? "Kaydediliyor..." : (score > highScore ? "🏆 Yeni Rekoru Kaydet" : "Rekor Kırılmadı")}
                    </button>
                    <button onClick={startGame} className="w-full bg-white text-black py-3 rounded-xl font-bold hover:bg-gray-200">
                        Tekrar Dene 🔄
                    </button>
                </div>
            </div>
        )}

        {/* --- OYUN NESNELERİ --- */}

        {/* Aktif Skor (Oyun Sırasında) */}
        <div className="absolute top-4 left-0 w-full text-center z-10">
            <span className="bg-gray-800/80 px-4 py-1 rounded-full text-xl font-mono font-bold border border-gray-600">
                {score}
            </span>
        </div>

        {/* OYUNCU (Kalkan) */}
        <div 
            className="absolute bottom-20 transition-all duration-200 ease-out"
            style={{ 
                left: `${playerLane * 33.33}%`, 
                width: '33.33%', 
                display: 'flex', 
                justifyContent: 'center' 
            }}
        >
            <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center shadow-[0_0_15px_rgba(59,130,246,0.5)] border-2 border-blue-300">
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
            </div>
        </div>

        {/* DÜŞMANLAR */}
        {enemies.map((enemy) => (
            <div 
                key={enemy.id}
                className="absolute w-1/3 flex justify-center"
                style={{ 
                    left: `${enemy.lane * 33.33}%`, 
                    top: `${enemy.y}px` 
                }}
            >
                <div className={`w-10 h-10 rounded-full flex items-center justify-center shadow-lg ${enemy.type === 'virus' ? 'bg-red-500 shadow-red-500/50' : 'bg-purple-500 shadow-purple-500/50'}`}>
                    {enemy.type === 'virus' ? (
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                    ) : (
                        <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" /></svg>
                    )}
                </div>
            </div>
        ))}

      </div>

      {/* Mobilde Kontrol İçin Butonlar (Sadece mobilde görünür yapabiliriz ama şimdilik altta dursun) */}
      <div className="mt-8 grid grid-cols-2 gap-4 w-full max-w-md md:hidden">
         <button onPointerDown={moveLeft} className="bg-gray-800 p-6 rounded-2xl active:bg-gray-700">SOL</button>
         <button onPointerDown={moveRight} className="bg-gray-800 p-6 rounded-2xl active:bg-gray-700">SAĞ</button>
      </div>

      <div className="mt-4 text-xs text-gray-500">
        Klavye: ⬅️ Sol Ok | ➡️ Sağ Ok
      </div>

    </div>
  );
}