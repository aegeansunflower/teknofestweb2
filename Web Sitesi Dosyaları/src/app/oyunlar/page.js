"use client";
import Link from "next/link";

// Oyun verileri (Resim Linkleri Eklendi)
const games = [
  {
    id: "sifre-oyunu",
    title: "Güvenli Şifre Oluşturma",
    desc: "Bankacılık ve e-devlet için güçlü şifreler oluşturmayı öğrenin.",
    difficulty: "Kolay",
    color: "bg-green-100 text-green-800",
    image: "https://images.unsplash.com/photo-1614064641938-3bbee52942c7?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "sahte-mesaj",
    title: "Sahte Mesaj Tanıma",
    desc: "Sahte banka, e-devlet ve kargo mesajlarını tespit edin.",
    difficulty: "Orta",
    color: "bg-yellow-100 text-yellow-800",
    image: "https://images.unsplash.com/photo-1563986768609-322da13575f3?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "guvenli-alisveris",
    title: "Güvenli Alışveriş",
    desc: "Online alışverişte dolandırıcılıktan korunma yolları.",
    difficulty: "Orta",
    color: "bg-blue-100 text-blue-800",
    image: "https://images.unsplash.com/photo-1563013544-824ae1b704d3?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "siber-savunma",
    title: "Siber Savunma",
    desc: "Güvenlik duvarını yönet, virüslerden kaç ve en yüksek skoru yap!",
    difficulty: "Zor",
    color: "bg-red-100 text-red-800",
    image: "https://images.unsplash.com/photo-1555949963-ff9fe0c870eb?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "dijital-hafiza",
    title: "Dijital Hafıza",
    desc: "Kartları eşleştir, siber terimleri hafızana kazı.",
    difficulty: "Kolay",
    color: "bg-pink-100 text-pink-800",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "wifi-avcisi",
    title: "Wifi Avcısı",
    desc: "Güvenli sinyalleri yakala, tehlikeli ağlardan kaç!",
    difficulty: "Orta",
    color: "bg-cyan-100 text-cyan-800",
    image: "https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80"
  },
  {
    id: "terminal",
    title: "Siber Terminal",
    desc: "Komut satırını kullanarak sisteme sızan hackerları durdur. (Pro)",
    difficulty: "Uzman",
    color: "bg-gray-900 text-white",
    image: "https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&w=800&q=80"
  },
];

export default function OyunlarPage() {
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
            🎮 SİMÜLASYON LABORATUVARI
          </div>
          <h1 className="text-4xl font-bold mb-4 text-white">Oyunlar ile Öğrenin</h1>
          <p className="text-gray-400 text-base leading-relaxed">
            Teoriyi bırak, pratiğe geç. Aşağıdaki simülasyonlarla siber güvenlik yeteneklerini canlı test et.
          </p>
        </div>

        {/* OYUN KARTLARI */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-20">
          {games.map((game) => {
            // Mapping colors to dark-theme high-tech outline badges
            let badgeStyle = "bg-green-500/10 text-green-400 border border-green-500/20";
            if (game.difficulty === "Orta") {
              badgeStyle = "bg-yellow-500/10 text-yellow-400 border border-yellow-500/20";
            } else if (game.difficulty === "Zor") {
              badgeStyle = "bg-red-500/10 text-red-400 border border-red-500/20";
            } else if (game.difficulty === "Uzman") {
              badgeStyle = "bg-purple-500/10 text-purple-400 border border-purple-500/20";
            }

            return (
              <Link 
                href={`/oyunlar/${game.id}`}
                key={game.id}
                className="block h-full"
              >
                <div className="group bg-[#0d1222]/30 backdrop-blur-md border border-gray-800/80 hover:border-emerald-500/40 rounded-3xl overflow-hidden hover:shadow-[0_0_30px_rgba(16,185,129,0.06)] hover:-translate-y-1.5 transition-all duration-300 cursor-pointer h-full flex flex-col">
                  
                  {/* RESİM ALANI */}
                  <div className="h-44 relative overflow-hidden bg-gray-950 border-b border-gray-900">
                     <img 
                        src={game.image} 
                        alt={game.title}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-80 group-hover:opacity-100"
                     />
                     <div className="absolute inset-0 bg-gradient-to-t from-gray-950/70 to-transparent"></div>
                     {/* Zorluk Etiketi */}
                     <div className="absolute top-4 right-4">
                        <span className={`text-[10px] font-mono font-bold uppercase px-2.5 py-1 rounded-md tracking-wider ${badgeStyle}`}>
                            {game.difficulty}
                        </span>
                     </div>
                  </div>

                  {/* Kart İçeriği */}
                  <div className="p-6 flex flex-col flex-grow justify-between">
                    <div>
                      <h3 className="font-bold text-lg text-white group-hover:text-emerald-400 transition-colors mb-2">{game.title}</h3>
                      <p className="text-gray-400 text-xs mb-6 leading-relaxed">
                        {game.desc}
                      </p>
                    </div>
                    <div className="pt-4 border-t border-gray-900 flex items-center text-xs font-mono font-bold tracking-wider text-emerald-500 group-hover:text-emerald-400 transition-colors uppercase">
                      Oyna <span className="ml-2 group-hover:translate-x-1 transition-transform">→</span>
                    </div>
                  </div>

                </div>
              </Link>
            );
          })}
        </div>
      </main>
      
      <footer className="py-8 text-center text-[10px] font-mono text-gray-500 border-t border-gray-900/60 mt-auto uppercase tracking-wider bg-gray-950/20">
        © 2026 SiberYA. Siber Güvenlik Farkındalık Projesi.
      </footer>
    </div>
  );
}