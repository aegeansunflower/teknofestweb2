"use client";
import { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { auth, db } from "../lib/firebase"; 
import { onAuthStateChanged, signOut } from "firebase/auth";
import { collection, query, orderBy, limit, getDocs } from "firebase/firestore";
import { fetchSurveys, submitVote } from "../lib/api";

export default function Home() {
  const containerRef = useRef(null);
  const [user, setUser] = useState(null);
  const [topUsers, setTopUsers] = useState([]);
  const router = useRouter();

  const [surveys, setSurveys] = useState([]);
  const [selectedChoices, setSelectedChoices] = useState({}); // { surveyId: choiceId }
  const [votedSurveys, setVotedSurveys] = useState({}); // { surveyId: true }
  const [surveyLoading, setSurveyLoading] = useState(true);
  const [surveyError, setSurveyError] = useState(null);


  // Kullanıcı ve Liderlik Tablosu Verisini Çek
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    // Liderlik tablosu için basit veri çekme
    const fetchLeaderboard = async () => {
        try {
            const q = query(collection(db, "users"), orderBy("score", "desc"), limit(3));
            const querySnapshot = await getDocs(q);
            const usersList = [];
            querySnapshot.forEach((doc) => {
                usersList.push({ id: doc.id, ...doc.data() });
            });
            setTopUsers(usersList);
        } catch (error) {
            console.log("Liderlik tablosu çekilemedi (henüz veri yok olabilir).");
        }
    };
    fetchLeaderboard();

    return () => unsubscribe();
  }, []);

  // Fetch active surveys on mount
  useEffect(() => {
    const loadSurveys = async () => {
      try {
        setSurveyLoading(true);
        setSurveyError(null);
        const data = await fetchSurveys();
        setSurveys(data);
      } catch (err) {
        console.error("Django sunucusu çevrimdışı veya hata verdi:", err);
        setSurveyError("Anket yüklenemedi. Lütfen Django backend sunucusunun (localhost:8000) çalıştığından emin olun.");
      } finally {
        setSurveyLoading(false);
      }
    };
    loadSurveys();
    
    // Load voted status from localStorage
    try {
      const saved = localStorage.getItem("siberya_voted_surveys");
      if (saved) {
        setVotedSurveys(JSON.parse(saved));
      }
    } catch (e) {
      console.error(e);
    }
  }, []);

  // Handle Vote
  const handleVote = async (surveyId) => {
    const choiceId = selectedChoices[surveyId];
    if (!choiceId) return;

    try {
      const updatedSurvey = await submitVote(surveyId, [choiceId]);
      setSurveys(prev => prev.map(s => s.id === surveyId ? updatedSurvey : s));
      const newVoted = { ...votedSurveys, [surveyId]: true };
      setVotedSurveys(newVoted);
      localStorage.setItem("siberya_voted_surveys", JSON.stringify(newVoted));
    } catch (err) {
      alert("Oy gönderilirken bir hata oluştu: " + err.message);
    }
  };

  // Track mouse coordinates for interactive background glow
  useEffect(() => {
    const handleMouseMove = (e) => {
      if (containerRef.current) {
        const rect = containerRef.current.getBoundingClientRect();
        const x = e.clientX - rect.left;
        const y = e.clientY - rect.top;
        containerRef.current.style.setProperty("--mouse-x", `${x}px`);
        containerRef.current.style.setProperty("--mouse-y", `${y}px`);
      }
    };

    window.addEventListener("mousemove", handleMouseMove);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
    };
  }, []);

  const handleLogout = async () => {
    await signOut(auth);
    router.refresh();
  };

  return (
    <div ref={containerRef} className="min-h-screen bg-[#070913] text-gray-100 font-sans flex flex-col relative overflow-hidden antialiased">
      {/* Ambient background glows */}
      <div className="absolute top-[-10%] right-[-10%] w-[500px] h-[500px] rounded-full bg-emerald-500/5 blur-[120px] pointer-events-none"></div>
      <div className="absolute top-[30%] left-[-10%] w-[600px] h-[600px] rounded-full bg-cyan-500/5 blur-[150px] pointer-events-none"></div>
      <div className="absolute bottom-[10%] right-[10%] w-[450px] h-[450px] rounded-full bg-emerald-500/3 blur-[130px] pointer-events-none"></div>

      {/* Interactive mouse glow & grid */}
      <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
        {/* Dot pattern overlay */}
        <div 
          className="absolute inset-0 opacity-[0.05]"
          style={{
            backgroundImage: `radial-gradient(rgba(16, 185, 129, 0.15) 1px, transparent 1px), radial-gradient(rgba(6, 182, 212, 0.15) 1px, transparent 1px)`,
            backgroundSize: '32px 32px',
            backgroundPosition: '0 0, 16px 16px',
          }}
        />
        
        {/* Mouse interactive glow */}
        <div 
          className="absolute inset-0 transition-opacity duration-300"
          style={{
            background: `radial-gradient(700px circle at var(--mouse-x, -999px) var(--mouse-y, -999px), rgba(16, 185, 129, 0.08) 0%, rgba(6, 182, 212, 0.03) 40%, transparent 80%)`
          }}
        />
      </div>

      {/* Navigation */}
      <nav className="w-full border-b border-gray-900/60 bg-[#070913]/75 backdrop-blur-md sticky top-0 z-50 transition-all">
        <div className="max-w-7xl mx-auto px-6 py-4 flex justify-between items-center">
          {/* Logo */}
          <div className="flex items-center gap-3 group cursor-pointer">
            <div className="relative w-9 h-9 flex items-center justify-center bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 rounded-xl shadow-[0_0_15px_rgba(16,185,129,0.15)] group-hover:border-emerald-400 group-hover:shadow-[0_0_20px_rgba(16,185,129,0.3)] transition-all">
              <svg className="w-5 h-5 text-emerald-400 group-hover:text-emerald-300 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75m-3-7.036A11.959 11.959 0 013.598 6 11.99 11.99 0 003 9.749c0 5.592 3.824 10.29 9 11.623 5.176-1.332 9-6.03 9-11.622 0-1.31-.21-2.57-.598-3.751A11.956 11.956 0 0112 5.714z" />
              </svg>
              <div className="absolute inset-0 bg-emerald-400 rounded-xl opacity-0 group-hover:opacity-10 transition-opacity blur-sm"></div>
            </div>
            <span className="font-mono font-bold tracking-[0.25em] text-sm text-white group-hover:text-emerald-400 transition-colors uppercase">
              Siber<span className="text-emerald-400">ya</span>
            </span>
          </div>

          <div>
            {user ? (
              <div className="flex items-center gap-4">
                <Link href="/profil" className="flex items-center gap-2.5 group cursor-pointer">
                  <div className="w-8 h-8 bg-gray-900 border border-gray-800 rounded-full flex items-center justify-center text-xs font-bold text-emerald-400 group-hover:bg-emerald-500 group-hover:text-black transition-all">
                      {user.email ? user.email.charAt(0).toUpperCase() : "U"}
                  </div>
                  <span className="text-xs text-gray-400 hidden sm:block group-hover:text-white transition-colors font-mono tracking-wide">
                      Profilim
                  </span>
                </Link>
                <div className="h-4 w-px bg-gray-800 mx-2"></div>
                <button onClick={handleLogout} className="text-xs text-gray-500 hover:text-red-400 font-mono tracking-wide transition-colors cursor-pointer">Çıkış</button>
              </div>
            ) : (
              <Link href="/login">
                <button className="px-5 py-2 text-xs font-bold font-mono tracking-wide text-white border border-gray-800 bg-gray-900/50 hover:bg-emerald-500 hover:text-black hover:border-emerald-500 rounded-full transition-all cursor-pointer shadow-sm">Giriş Yap</button>
              </Link>
            )}
          </div>
        </div>
      </nav>

      <main className="flex-grow flex flex-col items-center pt-16 pb-24 px-6 relative z-10">
        {/* Hero Section */}
        <div className="text-center max-w-3xl mx-auto mb-20">
          <div className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase mb-6 inline-block">
            🛡️ Siber Güvenlik Akademisi & Lab
          </div>
          <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold tracking-tight mb-6 leading-tight text-white">
            İnternette Güvende Kalmanın <br />
            <span className="bg-clip-text text-transparent bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400">Kolay Yolu</span>
          </h1>
          <p className="text-gray-400 text-base md:text-lg leading-relaxed max-w-xl mx-auto">
            Dolandırıcılıkları önceden tanıyın, simülasyonlarla siber saldırı türlerini eğlenerek keşfedin.
          </p>
        </div>

        {/* --- KARTLAR (Feature Cards) --- */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-6xl mx-auto w-full mb-24">
            <Link href="/oyunlar" className="group bg-[#0d1222]/30 backdrop-blur-md border border-gray-800/80 hover:border-emerald-500/40 rounded-3xl p-5 hover:shadow-[0_0_30px_rgba(16,185,129,0.06)] hover:-translate-y-1 transition-all duration-300 cursor-pointer block">
                <div className="relative h-44 w-full mb-5 rounded-2xl overflow-hidden bg-gray-950 border border-gray-900">
                    <img src="https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80" alt="Oyunlar" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"/>
                    <div className="absolute inset-0 bg-gradient-to-t from-gray-950 to-transparent opacity-60"></div>
                </div>
                <div className="flex justify-between items-center px-1">
                  <h3 className="font-bold text-lg text-white group-hover:text-emerald-400 transition-colors">Oyunlar</h3>
                  <span className="text-emerald-500 group-hover:translate-x-1 transition-transform font-mono">→</span>
                </div>
            </Link>

            <Link href="/egitim" className="group bg-[#0d1222]/30 backdrop-blur-md border border-gray-800/80 hover:border-emerald-500/40 rounded-3xl p-5 hover:shadow-[0_0_30px_rgba(16,185,129,0.06)] hover:-translate-y-1 transition-all duration-300 cursor-pointer block">
                <div className="relative h-44 w-full mb-5 rounded-2xl overflow-hidden bg-gray-950 border border-gray-900">
                     <img src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=800&q=80" alt="Eğitim" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"/>
                     <div className="absolute inset-0 bg-gradient-to-t from-gray-950 to-transparent opacity-60"></div>
                </div>
                <div className="flex justify-between items-center px-1">
                  <h3 className="font-bold text-lg text-white group-hover:text-emerald-400 transition-colors">Eğitim</h3>
                  <span className="text-emerald-500 group-hover:translate-x-1 transition-transform font-mono">→</span>
                </div>
            </Link>

            <Link href="/soru-cevap" className="group bg-[#0d1222]/30 backdrop-blur-md border border-gray-800/80 hover:border-emerald-500/40 rounded-3xl p-5 hover:shadow-[0_0_30px_rgba(16,185,129,0.06)] hover:-translate-y-1 transition-all duration-300 cursor-pointer block">
                <div className="relative h-44 w-full mb-5 rounded-2xl overflow-hidden bg-gray-950 border border-gray-900">
                     <img src="https://images.unsplash.com/photo-1534972195531-d756b9bfa9f2?auto=format&fit=crop&w=800&q=80" alt="Soru Cevap" className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"/>
                     <div className="absolute inset-0 bg-gradient-to-t from-gray-950 to-transparent opacity-60"></div>
                </div>
                <div className="flex justify-between items-center px-1">
                  <h3 className="font-bold text-lg text-white group-hover:text-emerald-400 transition-colors">Soru-Cevap</h3>
                  <span className="text-emerald-500 group-hover:translate-x-1 transition-transform font-mono">→</span>
                </div>
            </Link>
        </div>

        {/* --- LİDERLİK TABLOSU --- */}
        <section className="w-full max-w-4xl mx-auto bg-[#0a0d18]/80 backdrop-blur-md border border-gray-800/90 rounded-3xl p-8 md:p-12 mb-24 relative overflow-hidden shadow-2xl">
            {/* Background Accent glow */}
            <div className="absolute top-[-30%] right-[-20%] w-72 h-72 bg-emerald-500/10 rounded-full blur-[100px] pointer-events-none"></div>
            
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 relative z-10 gap-4">
                <div>
                    <h2 className="text-2xl font-bold text-white flex items-center gap-2">🏆 Haftanın En İyi Ajanları</h2>
                    <p className="text-gray-400 text-sm mt-1">Puan topla, siber güvenlik liderleri listesine adını yazdır.</p>
                </div>
                <Link href="/oyunlar">
                    <button className="px-6 py-2.5 bg-emerald-500 text-black font-bold text-sm rounded-full hover:bg-emerald-400 transition-all cursor-pointer shadow-[0_0_20px_rgba(16,185,129,0.2)] hover:shadow-[0_0_25px_rgba(16,185,129,0.4)]">
                        Puan Kazanmaya Başla
                    </button>
                </Link>
            </div>

            <div className="space-y-3 relative z-10">
                {topUsers.length > 0 ? (
                    topUsers.map((u, index) => (
                        <div key={u.id} className="flex items-center justify-between bg-gray-950/40 p-4 rounded-2xl border border-gray-900 hover:border-gray-800 transition-all duration-300">
                            <div className="flex items-center gap-4">
                                <div className={`w-8 h-8 flex items-center justify-center rounded-xl font-bold text-sm ${index === 0 ? 'bg-gradient-to-br from-yellow-400 to-amber-500 text-black' : index === 1 ? 'bg-gradient-to-br from-gray-300 to-gray-400 text-black' : index === 2 ? 'bg-gradient-to-br from-orange-500 to-orange-700 text-white' : 'bg-gray-800 text-white'}`}>
                                    {index + 1}
                                </div>
                                <span className="font-mono text-sm tracking-wider text-gray-200">{u.email ? u.email.split('@')[0] : 'Ajan'}</span>
                            </div>
                            <div className="font-bold text-emerald-400 text-lg font-mono tracking-wide">
                                {u.score || 0} XP
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-8 text-gray-500 font-mono text-sm">
                      {`// Liderlik verisi senkronize ediliyor...`}
                    </div>
                )}
            </div>
        </section>

        {/* --- SİBER GÜVENLİK ANKETLERİ --- */}
        <section className="w-full max-w-6xl mx-auto mb-24">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10 gap-4">
            <div>
              <h2 className="text-3xl font-bold text-white flex items-center gap-3">📊 Kamuoyu Siber Güvenlik Anketleri</h2>
              <p className="text-gray-400 mt-1.5 text-sm">Siber alışkanlıklarınızı seçin, topluluk verileriyle anlık kıyaslayın.</p>
            </div>
          </div>

          {surveyError ? (
            <div className="text-center py-12 p-8 border border-red-500/20 bg-red-950/10 backdrop-blur-md rounded-3xl max-w-2xl mx-auto">
              <span className="text-4xl mb-4 block">⚠️</span>
              <h3 className="font-bold text-lg text-red-400 mb-2">Anket Sunucusuna Bağlanılamadı</h3>
              <p className="text-xs text-gray-400 leading-relaxed mb-6 font-mono">{surveyError}</p>
              <button 
                onClick={() => window.location.reload()} 
                className="px-6 py-2.5 text-xs font-bold text-white border border-gray-800 hover:border-red-500 bg-gray-950 hover:text-red-400 rounded-full transition-all cursor-pointer shadow-md"
              >
                Yeniden Dene
              </button>
            </div>
          ) : surveyLoading ? (
            <div className="text-center py-12 text-gray-500 font-mono text-sm">
              {`// Anketler yükleniyor...`}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {surveys.map((survey) => {
                const hasVoted = votedSurveys[survey.id];
                const question = survey.questions?.[0]; // Get the first question of the survey
                const totalVotes = question?.choices?.reduce((sum, c) => sum + c.votes, 0) || 0;

                return (
                  <div key={survey.id} className="bg-[#0c0f1d]/50 backdrop-blur-md border border-gray-800 rounded-3xl p-6 hover:border-gray-700/60 transition-all flex flex-col justify-between hover:shadow-[0_0_30px_rgba(16,185,129,0.03)]">
                    <div>
                      <h3 className="font-bold text-lg text-white mb-2">{survey.title}</h3>
                      <p className="text-gray-400 text-xs mb-6 leading-relaxed min-h-[36px]">{survey.description}</p>
                      
                      {question && (
                        <div className="mb-6">
                          <p className="font-semibold text-gray-300 text-sm mb-4 leading-normal">{question.text}</p>
                          
                          {!hasVoted ? (
                            <div className="space-y-3">
                              {question.choices.map((choice) => (
                                <div
                                  key={choice.id}
                                  className={`flex items-start gap-3 p-3.5 border rounded-2xl cursor-pointer bg-gray-950/20 hover:bg-gray-950/60 transition-all duration-300 ${
                                    selectedChoices[survey.id] === choice.id
                                      ? "border-emerald-500 bg-emerald-500/5 shadow-[0_0_15px_rgba(16,185,129,0.05)]"
                                      : "border-gray-800/80"
                                  }`}
                                  onClick={() => setSelectedChoices(prev => ({ ...prev, [survey.id]: choice.id }))}
                                >
                                  <input
                                    type="radio"
                                    name={`survey-${survey.id}`}
                                    checked={selectedChoices[survey.id] === choice.id}
                                    onChange={() => {}}
                                    className="mt-1 accent-emerald-500 cursor-pointer"
                                  />
                                  <span className="text-xs text-gray-300 font-medium leading-normal">{choice.text}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="space-y-4">
                              {question.choices.map((choice) => {
                                const percentage = totalVotes > 0 ? Math.round((choice.votes / totalVotes) * 100) : 0;
                                return (
                                  <div key={choice.id} className="space-y-2">
                                    <div className="flex justify-between text-xs text-gray-300">
                                      <span className="max-w-[82%] leading-normal">{choice.text}</span>
                                      <span className="font-mono text-emerald-400 font-bold text-sm">{percentage}%</span>
                                    </div>
                                    <div className="w-full h-2.5 bg-gray-900 rounded-full overflow-hidden border border-gray-950">
                                      <div
                                        className="h-full bg-gradient-to-r from-emerald-500 via-teal-400 to-cyan-500 rounded-full transition-all duration-1000 ease-out"
                                        style={{ width: `${percentage}%` }}
                                      ></div>
                                    </div>
                                    <span className="text-[10px] text-gray-500 font-mono block">{choice.votes} oy</span>
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {!hasVoted && (
                      <button
                        onClick={() => handleVote(survey.id)}
                        disabled={!selectedChoices[survey.id]}
                        className={`w-full py-3.5 rounded-2xl font-bold font-mono tracking-wide text-xs transition-all shadow-sm ${
                          selectedChoices[survey.id]
                            ? "bg-emerald-500 text-black hover:bg-emerald-400 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.15)]"
                            : "bg-gray-900 text-gray-500 border border-gray-800 cursor-not-allowed"
                        }`}
                      >
                        GÖNDER
                      </button>
                    )}
                    
                    {hasVoted && (
                      <div className="text-center pt-3 text-[10px] text-gray-500 border-t border-gray-800 flex justify-between items-center font-mono uppercase tracking-wider">
                        <span>Katılım: {totalVotes}</span>
                        <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-md text-[9px] font-bold">Tamamlandı ✓</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* --- TEHDİTLER (Terminal Style Warning Log) --- */}
        <section className="w-full max-w-6xl mx-auto">
            <h2 className="text-2xl font-bold mb-8 text-center text-white font-mono uppercase tracking-wider flex items-center justify-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-red-500 animate-ping inline-block"></span>
              Güncel Tehdit Logu
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
                <div className="bg-gray-950/40 backdrop-blur-md p-6 rounded-2xl border border-gray-900 hover:border-red-500/30 transition-colors">
                    <span className="text-[10px] font-bold text-red-500 bg-red-950/30 border border-red-500/20 px-2.5 py-1 rounded-md mb-4 inline-block tracking-widest">CRITICAL</span>
                    <h3 className="font-bold text-white text-base mb-2">Sahte Kargo SMS'leri</h3>
                    <p className="text-gray-400 text-xs leading-relaxed">"Paketiniz teslim edilemedi" veya "Ek gümrük ücreti" içerikli URL linklerine kesinlikle tıklamayın.</p>
                </div>
                <div className="bg-gray-950/40 backdrop-blur-md p-6 rounded-2xl border border-gray-900 hover:border-blue-500/30 transition-colors">
                    <span className="text-[10px] font-bold text-blue-400 bg-blue-950/30 border border-blue-500/20 px-2.5 py-1 rounded-md mb-4 inline-block tracking-widest">INFO</span>
                    <h3 className="font-bold text-white text-base mb-2">Şifre Mukavemeti</h3>
                    <p className="text-gray-400 text-xs leading-relaxed">Şifrelerinizin en az 12 karakter, sayısal ve özel semboller içermesine özen gösterin.</p>
                </div>
                <div className="bg-gray-950/40 backdrop-blur-md p-6 rounded-2xl border border-gray-900 hover:border-emerald-500/30 transition-colors">
                    <span className="text-[10px] font-bold text-emerald-400 bg-emerald-950/30 border border-emerald-500/20 px-2.5 py-1 rounded-md mb-4 inline-block tracking-widest">ADVISORY</span>
                    <h3 className="font-bold text-white text-base mb-2">İki Adımlı Doğrulama (2FA)</h3>
                    <p className="text-gray-400 text-xs leading-relaxed">WhatsApp, Google ve bankacılık uygulamalarınızda MFA/2FA özelliklerini derhal aktifleştirin.</p>
                </div>
            </div>
        </section>
      </main>
    </div>
  );
}