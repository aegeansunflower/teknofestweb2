"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { db, auth } from "@/lib/firebase"; 
import { doc, setDoc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

export default function WifiAvcisi() {
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(30); // 30 Saniyelik Oyun
  const [items, setItems] = useState([]);
  const [playerX, setPlayerX] = useState(50); // Yüzde olarak (0-100)
  const [gameState, setGameState] = useState("start"); // start, playing, finished
  const gameLoopRef = useRef();
  const [user, setUser] = useState(null);

  // Kullanıcıyı al
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // Fare/Dokunmatik Hareketi
  const handleMouseMove = (e) => {
    if (gameState !== "playing") return;
    // Ekran genişliğine göre yüzde hesapla
    const percent = (e.clientX / window.innerWidth) * 100;
    setPlayerX(Math.min(90, Math.max(10, percent))); // Kenarlara taşmasın
  };

  // Oyunu Başlat
  const startGame = () => {
    setScore(0);
    setTimeLeft(30);
    setItems([]);
    setGameState("playing");
  };

  // Oyun Döngüsü
  useEffect(() => {
    if (gameState !== "playing") return;

    const spawnInterval = setInterval(() => {
        // Yeni obje düşür (%70 iyi, %30 kötü)
        const isGood = Math.random() > 0.3;
        setItems(prev => [...prev, {
            id: Date.now(),
            x: Math.random() * 90 + 5, // Rastgele yatay konum
            y: -10, // Yukarıdan başla
            type: isGood ? "good" : "bad",
            icon: isGood ? "📶" : "❌"
        }]);
    }, 600); // Obje gelme hızı

    const timerInterval = setInterval(() => {
        setTimeLeft(prev => {
            if (prev <= 1) {
                setGameState("finished");
                return 0;
            }
            return prev - 1;
        });
    }, 1000);

    gameLoopRef.current = setInterval(() => {
        setItems(prevItems => {
            // Hareketi güncelle
            return prevItems.map(item => ({ ...item, y: item.y + 1.5 })) // Düşme hızı
                .filter(item => {
                    // Yere çarpanı sil
                    if (item.y > 95) return false;
                    
                    // Çarpışma Kontrolü (Sepet ile Obje arası)
                    // PlayerY yaklaşık %85-90 arası
                    const playerHitbox = { x: playerX, width: 15 }; // Player genişliği %15 kabul edelim
                    const itemHitbox = { x: item.x, width: 5 };

                    const isCollidingY = item.y > 80 && item.y < 90;
                    const isCollidingX = Math.abs(item.x - playerX) < 10; // Basit mesafe kontrolü

                    if (isCollidingY && isCollidingX) {
                        if (item.type === "good") setScore(s => s + 10);
                        else setScore(s => Math.max(0, s - 20)); // Kötüye çarpınca puan sil
                        return false; // Ekrandan sil
                    }
                    return true;
                });
        });
    }, 20);

    return () => {
        clearInterval(spawnInterval);
        clearInterval(timerInterval);
        clearInterval(gameLoopRef.current);
    };
  }, [gameState, playerX]);

  // Oyun bitince kaydet
  useEffect(() => {
    if (gameState === "finished" && user) {
        const save = async () => {
            const userRef = doc(db, "users", user.uid);
            // Sadece en yüksek skoru tutma mantığı burada da olabilir ama şimdilik direkt yazalım
            // İstersen getDoc ile kontrol edip max yazabilirsin.
            await setDoc(userRef, {
                games: { "wifi-avcisi": { score: score, date: new Date().toISOString() } }
            }, { merge: true });
        };
        save();
    }
  }, [gameState]);

  return (
    <div 
        className="min-h-screen bg-cyan-50 font-sans overflow-hidden relative cursor-crosshair"
        onMouseMove={handleMouseMove}
        onTouchMove={(e) => handleMouseMove(e.touches[0])}
    >
      
      {/* Geri Dön */}
      <div className="absolute top-6 left-6 z-20">
        <Link href="/oyunlar" className="flex items-center text-cyan-600 hover:text-cyan-800 font-bold bg-white/50 px-3 py-1 rounded-full">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Çıkış
        </Link>
      </div>

      {/* Skor ve Süre */}
      <div className="absolute top-6 right-6 z-20 flex gap-4">
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm text-cyan-600 font-bold text-xl">
            Süre: {timeLeft}s
        </div>
        <div className="bg-yellow-400 px-4 py-2 rounded-xl shadow-sm text-white font-bold text-xl">
            Puan: {score}
        </div>
      </div>

      {/* Başlangıç Ekranı */}
      {gameState === "start" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-cyan-100/90 z-30">
            <div className="text-6xl mb-4 animate-pulse">📡</div>
            <h1 className="text-4xl font-bold text-cyan-700 mb-2">Wifi Avcısı</h1>
            <p className="text-cyan-600 mb-8 max-w-md text-center">
                Fareyi hareket ettir, <br/> 📶 Güvenli sinyalleri topla, <br/> ❌ Güvensiz ağlardan kaç!
            </p>
            <button onClick={startGame} className="bg-cyan-500 text-white px-10 py-4 rounded-full text-xl font-bold shadow-lg hover:bg-cyan-600 transition-transform transform hover:scale-105">
                BAŞLAT
            </button>
        </div>
      )}

      {/* Bitiş Ekranı */}
      {gameState === "finished" && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-cyan-900/90 z-30 text-white">
            <h2 className="text-4xl font-bold mb-4">Süre Doldu! ⏱️</h2>
            <div className="text-6xl font-bold text-yellow-400 mb-8">{score} Puan</div>
            <button onClick={startGame} className="bg-white text-cyan-700 px-8 py-3 rounded-full font-bold hover:bg-gray-100">
                Tekrar Dene
            </button>
        </div>
      )}

      {/* OYUNCU (Sepet/Bilgisayar) */}
      <div 
        className="absolute bottom-10 transform -translate-x-1/2 transition-all duration-75 text-5xl pointer-events-none"
        style={{ left: `${playerX}%` }}
      >
        💻
      </div>

      {/* DÜŞEN NESNELER */}
      {items.map(item => (
        <div 
            key={item.id}
            className="absolute text-4xl pointer-events-none"
            style={{ left: `${item.x}%`, top: `${item.y}%` }}
        >
            {item.icon}
        </div>
      ))}

    </div>
  );
}