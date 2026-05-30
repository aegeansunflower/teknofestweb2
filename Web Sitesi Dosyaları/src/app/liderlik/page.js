"use client";
import { useState, useEffect } from "react";
import { db } from "@/lib/firebase";
import { collection, getDocs } from "firebase/firestore";
import Link from "next/link";

export default function LeaderboardPage() {
  const [leaders, setLeaders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLeaders = async () => {
      try {
        const querySnapshot = await getDocs(collection(db, "users"));
        const usersData = [];

        querySnapshot.forEach((doc) => {
          const data = doc.data();
          // Toplam puanı hesapla
          const totalScore = data.games 
            ? Object.values(data.games).reduce((acc, game) => acc + (game.score || 0), 0) 
            : 0;

          // Sadece puanı 0'dan büyük olanları al ve emaili maskele
          if (totalScore > 0) {
            // Email maskeleme (ahmet@gmail.com -> ah***@gmail.com)
            const emailParts = data.email ? data.email.split("@") : ["user", "mail.com"];
            const maskedName = emailParts[0].substring(0, 2) + "***@" + emailParts[1];

            usersData.push({
              id: doc.id,
              name: maskedName,
              score: totalScore,
              badge: getRankBadge(totalScore)
            });
          }
        });

        // Puana göre sırala ve ilk 10'u al
        usersData.sort((a, b) => b.score - a.score);
        setLeaders(usersData.slice(0, 10));
      } catch (error) {
        console.error("Liderlik tablosu hatası:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLeaders();
  }, []);

  const getRankBadge = (score) => {
    if (score > 500) return "👑";
    if (score > 250) return "🛡️";
    return "🌱";
  };

  return (
    <div className="min-h-screen bg-black text-white font-sans flex flex-col items-center py-10">
      
      {/* Navbar Link */}
      <div className="absolute top-6 left-6">
        <Link href="/" className="text-gray-400 hover:text-white flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
            Ana Sayfa
        </Link>
      </div>

      <div className="text-center mb-10">
        <h1 className="text-4xl font-bold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 to-yellow-600">
            Liderlik Tablosu
        </h1>
        <p className="text-gray-400">Siber dünyanın en güçlü kahramanları</p>
      </div>

      <div className="w-full max-w-2xl px-4">
        {loading ? (
            <div className="text-center text-gray-500 animate-pulse">Veriler çekiliyor...</div>
        ) : (
            <div className="bg-gray-900 rounded-2xl border border-gray-800 overflow-hidden shadow-2xl">
                {leaders.map((user, index) => (
                    <div 
                        key={user.id} 
                        className={`flex items-center justify-between p-4 border-b border-gray-800 hover:bg-gray-800/50 transition-colors
                            ${index === 0 ? 'bg-yellow-900/20' : ''}
                            ${index === 1 ? 'bg-gray-800/20' : ''}
                            ${index === 2 ? 'bg-orange-900/10' : ''}
                        `}
                    >
                        <div className="flex items-center gap-4">
                            <div className={`w-10 h-10 flex items-center justify-center font-bold text-lg rounded-full 
                                ${index === 0 ? 'bg-yellow-500 text-black' : 
                                  index === 1 ? 'bg-gray-400 text-black' : 
                                  index === 2 ? 'bg-orange-500 text-black' : 'bg-gray-700 text-gray-300'}
                            `}>
                                {index + 1}
                            </div>
                            <div>
                                <div className="font-bold flex items-center gap-2">
                                    {user.name}
                                    <span className="text-xs">{user.badge}</span>
                                </div>
                                <div className="text-xs text-gray-500">Siber Kahraman</div>
                            </div>
                        </div>
                        <div className="font-mono text-xl text-green-400 font-bold">
                            {user.score} P
                        </div>
                    </div>
                ))}
            </div>
        )}
      </div>

    </div>
  );
}