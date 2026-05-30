"use client";
import { useState, useEffect } from "react";
import { auth, db } from "@/lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { jsPDF } from "jspdf";


export default function ProfilPage() {
  const [user, setUser] = useState(null);
  const [userData, setUserData] = useState(null);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  // Sertifika Oluşturma Fonksiyonu
  const generateCertificate = () => {
    if (educationProgress < 100) return;

    const doc = new jsPDF({
        orientation: "landscape",
    });

    // Arka Plan Çerçevesi
    doc.setDrawColor(0);
    doc.setFillColor(245, 245, 245);
    doc.rect(0, 0, 297, 210, "F"); // Gri Arka Plan
    doc.setLineWidth(5);
    doc.setDrawColor(50, 50, 50); // Siyah Çerçeve
    doc.rect(10, 10, 277, 190);

    // Başlıklar
    doc.setFont("helvetica", "bold");
    doc.setFontSize(40);
    doc.setTextColor(50, 50, 50);
    doc.text("SİBERYA AKADEMİ", 148, 50, null, null, "center");

    doc.setFontSize(20);
    doc.setFont("helvetica", "normal");
    doc.text("Bu sertifika, başarıyla tamamlayan:", 148, 80, null, null, "center");

    // Kullanıcı Adı (Büyük ve Gösterişli)
    doc.setFont("times", "bolditalic");
    doc.setFontSize(50);
    doc.setTextColor(0, 100, 0); // Koyu Yeşil
    doc.text(user.email, 148, 110, null, null, "center");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(16);
    doc.setTextColor(50, 50, 50);
    doc.text("'Siber Güvenlik Farkındalık Eğitimi'ni", 148, 140, null, null, "center");
    doc.text("başarıyla bitirerek bu belgeyi almaya hak kazanmıştır.", 148, 150, null, null, "center");

    // Alt Bilgi ve Tarih
    doc.setFontSize(12);
    const date = new Date().toLocaleDateString('tr-TR');
    doc.text(`Tarih: ${date}`, 50, 180);
    doc.text("Doğrulama: SIBERYA-SECURE-2025", 200, 180);

    // İndir
    doc.save("Siberya_Sertifika.pdf");
  };

  const gameNames = {
    "sifre-oyunu": "Güvenli Şifre Oluşturma",
    "sahte-mesaj": "Sahte Mesaj Tanıma",
    "guvenli-alisveris": "Güvenli Alışveriş",
    "siber-savunma": "Siber Savunma (Arcade)",
    "dijital-hafiza": "Dijital Hafıza",
    "wifi-avcisi": "Wifi Avcısı"
  };

  // Video başlıklarını ID ile eşleştirmek için
  const videoNames = {
    "video-1": "Güvenli Şifre Kullanımı",
    "video-2": "Sahte Mesajlardan Korunma",
    "video-3": "Güvenli İnternet Alışverişi",
    "video-4": "Kişisel Bilgilerinizi Koruyun",
    "video-5": "Sosyal Medya Güvenliği",
    "video-6": "Telefon Dolandırıcılığı"
  };
  const totalVideosCount = 6;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setUserData(docSnap.data());
        }
      } else {
        router.push("/login");
      }
      setLoading(false);
    });
    return () => unsubscribe();
  }, [router]);

  const calculateTotalScore = () => {
    if (!userData || !userData.games) return 0;
    return Object.values(userData.games).reduce((acc, game) => acc + (game.score || 0), 0);
  };

  const getRank = (score) => {
    const currentEmail = auth.currentUser?.email;
    if (currentEmail === "aegeansunflower@gmail.com") {
        return { title: "YÖNETİCİ (ADMIN) 🔴", color: "text-red-600 font-bold tracking-wider" };
    }
    if (score > 500) return { title: "Siber Efsane 👑", color: "text-yellow-500" };
    if (score > 250) return { title: "Güvenlik Uzmanı 🛡️", color: "text-purple-500" };
    if (score > 100) return { title: "Dijital Muhafız 👮", color: "text-blue-500" };
    
    return { title: "Acemi Kullanıcı 🌱", color: "text-gray-500" };
};

  if (loading) return <div className="min-h-screen flex items-center justify-center">Yükleniyor...</div>;

  const totalScore = calculateTotalScore();
  const rank = getRank(totalScore);

  // Eğitim İstatistikleri
  const completedEducation = userData?.education ? Object.keys(userData.education) : [];
  const educationProgress = Math.round((completedEducation.length / totalVideosCount) * 100);

  return (
    <div className="min-h-screen bg-[#070913] text-gray-100 font-sans flex flex-col relative overflow-hidden antialiased">
      {/* Ambient background glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute top-[40%] left-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none"></div>

      {/* NAVBAR */}
      <nav className="w-full border-b border-gray-900/60 bg-[#070913]/75 backdrop-blur-md sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          {/* Logo */}
          <div className="flex items-center gap-3">
            <div className="relative w-8 h-8 flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 rounded-xl">
              <svg className="w-4.5 h-4.5 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751A11.956 11.956 0 0112 5.714z" />
              </svg>
            </div>
            <span className="font-mono font-bold tracking-[0.25em] text-xs text-white uppercase">
              Siber<span className="text-emerald-400">ya</span>
            </span>
          </div>

          <Link href="/" className="text-xs font-mono font-bold tracking-wide text-gray-400 hover:text-emerald-400 transition-colors uppercase">
            Geri Dön
          </Link>
        </div>
      </nav>

      <main className="max-w-5xl mx-auto px-6 py-12 w-full relative z-10">
        
        {/* Üst Bilgi Kartı */}
        <div className="bg-[#0c0f1d]/50 backdrop-blur-md rounded-3xl border border-gray-800 p-8 mb-10 flex flex-col md:flex-row items-center gap-6 shadow-xl">
            <div className="w-20 h-20 bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 text-emerald-400 rounded-full flex items-center justify-center text-3xl font-black shadow-md">
                {user?.email?.charAt(0).toUpperCase()}
            </div>
            <div className="text-center md:text-left flex-1">
                <h1 className="text-xl font-bold text-white mb-1">Hoş Geldin Ajan,</h1>
                <p className="text-gray-400 text-xs font-mono mb-3">{user?.email}</p>
                <div className={`text-[10px] font-bold font-mono uppercase tracking-widest border px-3 py-1.5 rounded-full inline-block ${rank.color} border-current`}>
                    {rank.title}
                </div>
            </div>
            <div className="text-center bg-[#070913]/60 p-5 rounded-2xl border border-gray-900 min-w-[150px]">
                <div className="text-[10px] text-gray-500 font-mono uppercase tracking-widest mb-1.5">Toplam Skor</div>
                <div className="text-3xl font-black text-emerald-400 font-mono tracking-wide">{totalScore}</div>
            </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            
            {/* Sol Taraf: Oyun İstatistikleri */}
            <div className="lg:col-span-2">
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-emerald-400">🎮</span>
                    Oyun Performansı
                </h2>
                
                <div className="bg-[#0c0f1d]/50 backdrop-blur-md rounded-3xl border border-gray-800 overflow-hidden shadow-xl">
                    {userData?.games ? (
                        <div className="overflow-x-auto">
                            <table className="w-full text-left">
                                <thead className="bg-[#070913]/40 border-b border-gray-900 text-gray-500 text-[10px] font-mono uppercase tracking-wider">
                                    <tr>
                                        <th className="px-6 py-4 font-semibold">Oyun Adı</th>
                                        <th className="px-6 py-4 font-semibold">Tarih</th>
                                        <th className="px-6 py-4 font-semibold text-right">Skor</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-900 text-xs text-gray-300">
                                    {Object.entries(userData.games).map(([gameId, data]) => (
                                        <tr key={gameId} className="hover:bg-gray-950/40 transition-colors">
                                            <td className="px-6 py-4 font-medium text-white">
                                                {gameNames[gameId] || gameId}
                                            </td>
                                            <td className="px-6 py-4 text-gray-500 font-mono">
                                                {new Date(data.date).toLocaleDateString('tr-TR')}
                                            </td>
                                            <td className="px-6 py-4 text-right font-bold text-emerald-400 font-mono">
                                                {data.score} XP
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    ) : (
                        <div className="p-8 text-center text-gray-500 font-mono text-xs leading-relaxed">
                            {`// Henüz hiç siber simülasyon oynamadınız.`} <br/>
                            <Link href="/oyunlar" className="text-emerald-500 font-bold hover:underline mt-4 inline-block">SİMÜLASYONLARA GİT</Link>
                        </div>
                    )}
                </div>
            </div>

            {/* Sağ Taraf: Eğitim Durumu */}
            <div>
                <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
                    <span className="text-emerald-400">🎓</span>
                    Eğitim Durumu
                </h2>
                <div className="bg-[#0c0f1d]/50 backdrop-blur-md rounded-3xl border border-gray-800 p-6 shadow-xl">
                    <div className="mb-6">
                        <div className="flex justify-between text-xs mb-2.5 font-mono text-gray-400">
                            <span>TAMAMLANAN</span>
                            <span className="text-white font-bold">{completedEducation.length}/{totalVideosCount}</span>
                        </div>
                        <div className="w-full bg-gray-950 border border-gray-900 rounded-full h-2.5 overflow-hidden">
                            <div 
                                className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full rounded-full transition-all duration-1000" 
                                style={{ width: `${educationProgress}%` }}
                            ></div>
                        </div>
                    </div>
                    
                    <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
                        {completedEducation.length > 0 ? (
                            completedEducation.map(videoId => (
                                <div key={videoId} className="flex items-center gap-3">
                                    <div className="w-5 h-5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold">✓</div>
                                    <div className="text-xs text-gray-300 font-medium">{videoNames[videoId] || "Bilinmeyen Ders"}</div>
                                </div>
                            ))
                        ) : (
                             <p className="text-[10px] text-gray-500 font-mono text-center py-4">{`// Henüz tamamlanan ders yok.`}</p>
                        )}
                        
                        {completedEducation.length < totalVideosCount && (
                            <Link href="/egitim">
                                <button className="w-full mt-4 py-3 border border-gray-800 hover:border-emerald-500/40 rounded-2xl text-[10px] font-bold font-mono tracking-wider uppercase text-gray-400 hover:text-emerald-400 bg-gray-950/20 hover:bg-emerald-500/5 transition-all cursor-pointer">
                                    Eğitimlere Git
                                </button>
                            </Link>
                        )}
                    </div>
                </div>

                {/* Sertifika Kartı */}
                <div className={`mt-8 rounded-3xl p-6 text-center border relative overflow-hidden transition-all duration-300 ${educationProgress === 100 ? 'bg-gradient-to-br from-[#0c0f1d] to-[#122c22] border-emerald-500/30 shadow-[0_0_30px_rgba(16,185,129,0.06)]' : 'bg-gradient-to-br from-[#0c0f1d] to-[#070913] border-gray-800'}`}>
                    <div className="relative z-10">
                        <h3 className="font-bold text-base text-white mb-1.5">
                            {educationProgress === 100 ? "Sertifikan Hazır! 🎓" : "Sertifikanı Al"}
                        </h3>
                        <p className="text-gray-400 text-xs mb-5 leading-relaxed">
                            {educationProgress === 100 ? "Tebrikler! Siber Akademiyi bitirdin, sertifikan indirilmeyi bekliyor." : "Tüm eğitimleri tamamla, 'Siber Kahraman' sertifikanı hemen kazan."}
                        </p>
                        <button 
                            className={`text-[10px] font-mono font-bold tracking-wider uppercase px-5 py-2.5 rounded-full transition-all ${educationProgress === 100 ? 'bg-emerald-500 hover:bg-emerald-400 text-black cursor-pointer shadow-lg hover:scale-105' : 'bg-gray-900 border border-gray-800 text-gray-600 cursor-not-allowed'}`}
                            onClick={() => educationProgress === 100 && generateCertificate()}
                        >
                            {educationProgress === 100 ? "Sertifikayı İndir" : "KİLİTLİ 🔒"}
                        </button>
                    </div>
                </div>

            </div>
        </div>

      </main>
    </div>
  );
}