"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { db, auth } from "@/lib/firebase";
import { doc, getDoc, setDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

const videos = [
  {
    id: "video-1",
    title: "Güvenli Şifre Kullanımı",
    desc: "Banka ve e-devlet hesaplarınız için güçlü şifreler oluşturun.",
    lessons: "3 ders",
    time: "10 dakika",
    videoUrl: "https://www.youtube.com/embed/3D9s93Ki3wI", // Örnek video ID (Değiştirilebilir)
    icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16.5 10.5V6.75a4.5 4.5 0 10-9 0v3.75m-.75 11.25h10.5a2.25 2.25 0 002.25-2.25v-6.75a2.25 2.25 0 00-2.25-2.25H6.75a2.25 2.25 0 00-2.25 2.25v6.75a2.25 2.25 0 002.25 2.25z" /></svg>)
  },
  {
    id: "video-2",
    title: "Sahte Mesajlardan Korunma",
    desc: "Sahte banka, kargo ve e-devlet mesajlarını tanıyın.",
    lessons: "4 ders",
    time: "15 dakika",
    videoUrl: "https://www.youtube.com/embed/sample2",
    icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21.75 6.75v10.5a2.25 2.25 0 01-2.25 2.25h-15a2.25 2.25 0 01-2.25-2.25V6.75m19.5 0A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25m19.5 0v.243a2.25 2.25 0 01-1.07 1.916l-7.5 4.615a2.25 2.25 0 01-2.36 0L3.32 8.91a2.25 2.25 0 01-1.07-1.916V6.75" /></svg>)
  },
  {
    id: "video-3",
    title: "Güvenli İnternet Alışverişi",
    desc: "Online alışverişte dolandırıcılıktan nasıl korunursunuz?",
    lessons: "1 ders",
    time: "12 dakika",
    videoUrl: "https://www.youtube.com/embed/sample3",
    icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8.25 18.75a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h6m-9 0H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" /></svg>)
  },
  {
    id: "video-4",
    title: "Kişisel Bilgilerinizi Koruyun",
    desc: "Fotoğraf, kimlik ve kişisel verilerinizi güvende tutun.",
    lessons: "3 ders",
    time: "10 dakika",
    videoUrl: "https://www.youtube.com/embed/sample4",
    icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z" /></svg>)
  },
  {
    id: "video-5",
    title: "Sosyal Medya Güvenliği",
    desc: "Facebook, Instagram ve WhatsApp'ta güvende kalın.",
    lessons: "4 ders",
    time: "15 dakika",
    videoUrl: "https://www.youtube.com/embed/sample5",
    icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" /></svg>)
  },
  {
    id: "video-6",
    title: "Telefon Dolandırıcılığı",
    desc: "Telefon ve SMS ile gelen dolandırıcılıkları tanıyın.",
    lessons: "3 ders",
    time: "12 dakika",
    videoUrl: "https://www.youtube.com/embed/sample6",
    icon: (<svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M10.5 1.5H8.25A2.25 2.25 0 006 3.75v16.5a2.25 2.25 0 002.25 2.25h7.5A2.25 2.25 0 0018 20.25V3.75a2.25 2.25 0 00-2.25-2.25H13.5m-3 0V3h3V1.5m-3 0h3m-3 18.75h3" /></svg>)
  },
];

export default function EgitimPage() {
  const [user, setUser] = useState(null);
  const [completedVideos, setCompletedVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null); // Modal için seçilen video
  const [saving, setSaving] = useState(false);

  // Kullanıcı ve Veri Çekme
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // Kullanıcının tamamladığı videoları çek
        const docRef = doc(db, "users", currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists() && docSnap.data().education) {
          setCompletedVideos(Object.keys(docSnap.data().education));
        }
      }
    });
    return () => unsubscribe();
  }, []);

  // Videoyu Tamamla Fonksiyonu
  const handleCompleteLesson = async () => {
    if (!user) {
        alert("İlerlemeni kaydetmek için lütfen giriş yap.");
        return;
    }
    if (!selectedVideo) return;

    setSaving(true);
    try {
        const userRef = doc(db, "users", user.uid);
        // 'education' nesnesi içine video ID'sini true olarak kaydet
        await setDoc(userRef, {
            education: {
                [selectedVideo.id]: {
                    completed: true,
                    date: new Date().toISOString()
                }
            }
        }, { merge: true });

        // State'i güncelle (Ekranda hemen yeşil olsun)
        if (!completedVideos.includes(selectedVideo.id)) {
            setCompletedVideos([...completedVideos, selectedVideo.id]);
        }
        
        setSelectedVideo(null); // Modalı kapat
        // alert("Ders tamamlandı! 🎉");
    } catch (error) {
        console.error(error);
        alert("Hata oluştu.");
    } finally {
        setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#070913] text-gray-100 font-sans flex flex-col relative overflow-hidden antialiased">
      {/* Ambient background glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute top-[40%] left-[-10%] w-[500px] h-[500px] rounded-full bg-cyan-500/5 blur-[120px] pointer-events-none"></div>

      {/* NAVBAR */}
      <nav className="w-full border-b border-gray-900/60 bg-[#070913]/75 backdrop-blur-md sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <Link href="/" className="flex items-center text-gray-400 hover:text-emerald-400 font-mono text-xs transition-colors cursor-pointer">
            <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
            GERİ DÖN
          </Link>
          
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
          
          <div className="w-16"></div> {/* Spacer for symmetry */}
        </div>
      </nav>

      <main className="flex-grow w-full max-w-6xl mx-auto px-6 pb-20 mt-16 relative z-10">
        
        {/* BAŞLIK */}
        <div className="text-center max-w-2xl mx-auto mb-16">
          <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase mb-6 inline-block">
            📚 EĞİTİM MODÜLLERİ
          </div>
          <h1 className="text-4xl font-bold mb-4 text-white">Eğitim Videoları</h1>
          <p className="text-gray-400 text-base leading-relaxed">
            Kısa ve anlaşılır siber farkındalık videolarıyla kendinizi dijital dünyada korumayı öğrenin.
          </p>
          {/* İlerleme Özeti */}
          {user && (
             <div className="mt-6 inline-flex items-center bg-emerald-500/10 border border-emerald-500/20 rounded-full px-4 py-1.5 text-xs text-emerald-400 font-mono tracking-wide">
                <span className="font-bold mr-2 text-white">{completedVideos.length} / {videos.length}</span> 
                VİDEO TAMAMLANDI
             </div>
          )}
        </div>

        {/* VİDEO KARTLARI */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {videos.map((video) => {
            const isCompleted = completedVideos.includes(video.id);
            return (
              <div 
                key={video.id} 
                onClick={() => setSelectedVideo(video)}
                className={`group border rounded-3xl overflow-hidden hover:shadow-[0_0_30px_rgba(16,185,129,0.06)] transition-all cursor-pointer relative flex flex-col justify-between h-full bg-[#0d1222]/30 border-gray-800/80 hover:border-emerald-500/40`}
              >
                <div>
                  {/* Tamamlandı Badge */}
                  {isCompleted && (
                      <div className="absolute top-4 right-4 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[9px] font-mono font-bold tracking-wider px-2.5 py-1 rounded-md z-10 shadow-sm flex items-center uppercase">
                          <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                          Tamamlandı
                      </div>
                  )}

                  {/* Resim Alanı */}
                  <div className="h-44 bg-gray-950 relative overflow-hidden border-b border-gray-900">
                    <div className="absolute inset-0 flex items-center justify-center bg-gray-950">
                        <div className={`text-emerald-500 opacity-20 transform scale-150 transition-all duration-500 ${!isCompleted && 'group-hover:scale-110 group-hover:opacity-40'}`}>
                            {video.icon}
                        </div>
                        {/* Play Butonu */}
                        {!isCompleted && (
                          <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-black/40">
                              <div className="w-12 h-12 bg-emerald-500 text-black rounded-full flex items-center justify-center shadow-lg transform hover:scale-105 transition-transform duration-300">
                                  <svg className="w-5 h-5 ml-1" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                              </div>
                          </div>
                        )}
                    </div>
                  </div>

                  {/* İçerik */}
                  <div className="p-6">
                    <div className="flex items-center gap-2.5 mb-3 text-white">
                      <div className="text-emerald-400">{video.icon}</div>
                      <h3 className="font-bold text-base leading-snug">{video.title}</h3>
                    </div>
                    <p className="text-gray-400 text-xs mb-6 h-10 overflow-hidden leading-relaxed">{video.desc}</p>
                  </div>
                </div>

                <div className="p-6 pt-0">
                  <div className="flex justify-between items-center text-[10px] font-mono text-gray-500 border-t border-gray-900 pt-4 uppercase tracking-wider">
                    <span>{video.lessons}</span>
                    <span>{video.time}</span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </main>

      {/* --- VİDEO MODALI (POP-UP) --- */}
      {selectedVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-[#0b0e1b] w-full max-w-4xl border border-gray-800 rounded-3xl overflow-hidden shadow-2xl relative">
                
                {/* Kapat Butonu */}
                <button 
                    onClick={() => setSelectedVideo(null)}
                    className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-emerald-500 hover:text-black text-white p-2 rounded-full transition-colors cursor-pointer"
                >
                    <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                </button>

                {/* Video Player */}
                <div className="w-full aspect-video bg-black flex items-center justify-center relative border-b border-gray-900">
                     <div className="text-white text-center">
                        <div className="w-20 h-20 bg-emerald-500 text-black rounded-full flex items-center justify-center mx-auto mb-4 cursor-pointer hover:scale-105 transition-transform shadow-[0_0_30px_rgba(16,185,129,0.3)]">
                            <svg className="w-10 h-10 ml-2" fill="currentColor" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
                        </div>
                        <p className="text-gray-400 font-mono text-xs uppercase tracking-wider">Ders Simülasyonu Yükleniyor...</p>
                     </div>
                </div>

                {/* Modal Alt Kısmı */}
                <div className="p-8 flex flex-col md:flex-row justify-between items-center gap-6 bg-[#070913]/50">
                    <div>
                        <h2 className="text-xl font-bold text-white mb-2">{selectedVideo.title}</h2>
                        <p className="text-gray-400 text-xs">{selectedVideo.desc}</p>
                    </div>

                    <button 
                        onClick={handleCompleteLesson}
                        disabled={saving}
                        className={`px-8 py-3.5 rounded-2xl font-bold font-mono text-xs tracking-wider uppercase transition-all shadow-sm cursor-pointer ${completedVideos.includes(selectedVideo.id) ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default' : 'bg-emerald-500 text-black hover:bg-emerald-400 shadow-[0_0_20px_rgba(16,185,129,0.2)]'}`}
                    >
                        {completedVideos.includes(selectedVideo.id) ? (
                            <span className="flex items-center gap-2">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="3"><path strokeLinecap="round" strokeLinejoin="round" d="M4.5 12.75l6 6 9-13.5" /></svg>
                                Tamamlandı
                            </span>
                        ) : (
                            saving ? "Kaydediliyor..." : "Dersi Tamamla"
                        )}
                    </button>
                </div>
            </div>
        </div>
      )}

      <footer className="py-8 text-center text-[10px] font-mono text-gray-500 border-t border-gray-900/60 mt-auto uppercase tracking-wider bg-gray-950/20">
        © 2026 SiberYA. Siber Güvenlik Farkındalık Projesi.
      </footer>
    </div>
  );
}