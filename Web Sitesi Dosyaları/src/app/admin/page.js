"use client";
import { useState, useEffect } from "react";
// DİKKAT: firebase.js dosyanın yolu farklıysa burayı güncelle (örn: '../firebase')
import { db, auth } from "@/lib/firebase"; 
import { collection, getDocs, deleteDoc, doc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import { useRouter } from "next/navigation";
import Link from "next/link";

// YÖNETİCİ LİSTESİ: Buraya kendi emailini yazdığından emin ol.
const ADMIN_EMAILS = ["aegeansunflower@gmail.com"]; 

export default function AdminPage() {
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState({ totalUsers: 0, totalGames: 0, totalScore: 0 });
  const [loading, setLoading] = useState(true);
  const [isAdmin, setIsAdmin] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      // Kullanıcı giriş yapmış mı VE email listesinde var mı?
      if (currentUser && ADMIN_EMAILS.includes(currentUser.email)) {
        setIsAdmin(true);
        fetchData();
      } else {
        // Yetkisiz giriş denemesi
        alert("Erişim Reddedildi: Bu alana sadece yetkili personel girebilir. ⛔");
        router.push("/");
      }
    });
    return () => unsubscribe();
  }, [router]);

  const fetchData = async () => {
    try {
      const querySnapshot = await getDocs(collection(db, "users"));
      const usersList = [];
      let gamesCount = 0;
      let scoreSum = 0;

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        
        // Veritabanında 'games' alanı bir Map/Obje ise değerleri topla
        // Eğer 'games' alanı yoksa 0 kabul et
        const userTotalScore = data.games 
            ? Object.values(data.games).reduce((acc, game) => acc + (game.score || 0), 0) 
            : 0;
        
        if (data.games) gamesCount += Object.keys(data.games).length;
        scoreSum += userTotalScore;

        usersList.push({
          id: doc.id,
          email: data.email || "Anonim",
          score: userTotalScore,
          gamesPlayed: data.games ? Object.keys(data.games).length : 0,
          // joinedAt verisi yoksa şimdiki zamanı göstermemek için kontrol ekledik
          joinedAt: data.createdAt ? new Date(data.createdAt.seconds * 1000).toLocaleDateString("tr-TR") : "-"
        });
      });

      // Puan sıralamasına göre listeyi düzenle (En yüksek en üstte)
      usersList.sort((a, b) => b.score - a.score);

      setUsers(usersList);
      setStats({
        totalUsers: usersList.length,
        totalGames: gamesCount,
        totalScore: scoreSum
      });
      setLoading(false);
    } catch (error) {
      console.error("Veri çekme hatası:", error);
      setLoading(false);
    }
  };

  const handleDeleteUser = async (userId) => {
    if (confirm("DİKKAT: Bu kullanıcıyı veritabanından kalıcı olarak silmek üzeresin. Onaylıyor musun? ⚠️")) {
        try {
            await deleteDoc(doc(db, "users", userId));
            // Silinen kullanıcıyı yerel listeden (state) çıkar
            setUsers(users.filter(user => user.id !== userId));
            setStats(prev => ({...prev, totalUsers: prev.totalUsers - 1})); // Sayacı düşür
            alert("Kullanıcı başarıyla silindi.");
        } catch (error) {
            console.error(error);
            alert("Silme işlemi sırasında bir hata oluştu.");
        }
    }
  };

  // Yetkisiz veya yükleniyor durumu
  if (loading) return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-black text-green-500 font-mono">
        <div className="animate-pulse text-2xl">SİSTEM KONTROL EDİLİYOR...</div>
    </div>
  );

  if (!isAdmin) return null; 

  return (
    <div className="min-h-screen bg-gray-900 text-white font-sans p-8 selection:bg-green-500 selection:text-black">
      
      <div className="max-w-6xl mx-auto">
        {/* Üst Başlık */}
        <div className="flex justify-between items-center mb-10 border-b border-gray-800 pb-6">
            <div>
                <h1 className="text-3xl font-bold flex items-center gap-3 text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-blue-500">
                    🛠️ Yönetici Konsolu
                </h1>
                <p className="text-gray-400 text-sm mt-1 font-mono">root@siberya:~/admin#</p>
            </div>
            <Link href="/" className="bg-gray-800 hover:bg-gray-700 px-5 py-2.5 rounded-lg text-sm font-medium transition-all border border-gray-700 hover:border-gray-500">
                ← Siteye Dön
            </Link>
        </div>

        {/* İstatistik Kartları */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-blue-500/30 p-6 rounded-2xl shadow-lg shadow-blue-900/10">
                <div className="text-blue-400 text-xs uppercase font-bold tracking-widest mb-2">Toplam Ajan</div>
                <div className="text-4xl font-mono font-bold text-white">{stats.totalUsers}</div>
            </div>
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-green-500/30 p-6 rounded-2xl shadow-lg shadow-green-900/10">
                <div className="text-green-400 text-xs uppercase font-bold tracking-widest mb-2">Tamamlanan Görev</div>
                <div className="text-4xl font-mono font-bold text-white">{stats.totalGames}</div>
            </div>
            <div className="bg-gradient-to-br from-gray-800 to-gray-900 border border-purple-500/30 p-6 rounded-2xl shadow-lg shadow-purple-900/10">
                <div className="text-purple-400 text-xs uppercase font-bold tracking-widest mb-2">Dağıtılan XP</div>
                <div className="text-4xl font-mono font-bold text-white">{stats.totalScore}</div>
            </div>
        </div>

        {/* Kullanıcı Tablosu */}
        <div className="bg-gray-800/50 backdrop-blur rounded-2xl overflow-hidden border border-gray-700 shadow-2xl">
            <div className="p-6 border-b border-gray-700 flex justify-between items-center bg-gray-800">
                <h2 className="text-xl font-bold text-gray-100">Kayıtlı Ajanlar</h2>
                <span className="text-xs font-mono text-gray-500">{users.length} kayıt listelendi</span>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-900 text-gray-400 uppercase font-mono text-xs">
                        <tr>
                            <th className="px-6 py-4">Kullanıcı</th>
                            <th className="px-6 py-4">Oyun</th>
                            <th className="px-6 py-4">Skor (XP)</th>
                            <th className="px-6 py-4">Kayıt Tarihi</th>
                            <th className="px-6 py-4 text-right">Eylem</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-700">
                        {users.map((user) => (
                            <tr key={user.id} className="hover:bg-gray-700/40 transition-colors group">
                                <td className="px-6 py-4">
                                    <div className="font-medium text-white">{user.email}</div>
                                    <div className="text-xs text-gray-500 font-mono mt-0.5 opacity-50 group-hover:opacity-100 transition-opacity">
                                        ID: {user.id}
                                    </div>
                                </td>
                                <td className="px-6 py-4 text-gray-300 font-mono">{user.gamesPlayed}</td>
                                <td className="px-6 py-4">
                                    <span className="bg-green-900/30 text-green-400 px-2 py-1 rounded border border-green-500/20 font-bold font-mono">
                                        {user.score}
                                    </span>
                                </td>
                                <td className="px-6 py-4 text-gray-400 text-xs">{user.joinedAt}</td>
                                <td className="px-6 py-4 text-right">
                                    <button 
                                        onClick={() => handleDeleteUser(user.id)}
                                        className="bg-red-500/10 hover:bg-red-600 hover:text-white text-red-500 px-3 py-1.5 rounded transition-all text-xs font-bold border border-red-500/20"
                                    >
                                        SİL
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>

      </div>
    </div>
  );
}