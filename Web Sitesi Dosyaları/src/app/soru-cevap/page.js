"use client";
import { useState, useRef, useEffect } from "react";
import Link from "next/link";

export default function SoruCevapPage() {
  const [messages, setMessages] = useState([
    {
      id: 1,
      sender: "ai",
      text: "Merhaba! Ben Siberya Asistan. 👋 İnternet güvenliği, şifreler, dolandırıcılık veya sosyal medya güvenliği hakkında bana soru sorabilirsin.",
    },
  ]);
  const [inputValue, setInputValue] = useState("");
  const [isTyping, setIsTyping] = useState(false); // Yapay zeka düşünüyor mu?
  const messagesEndRef = useRef(null); // Otomatik kaydırma için

  // --- AKILLI CEVAP VERİTABANI ---
  // Buraya istediğin kadar kural ekleyebilirsin
  const knowledgeBase = [
    {
      keywords: ["şifre", "parola", "password", "123456"],
      answer: "Güçlü bir şifre en az 12 karakterden oluşmalı, büyük/küçük harf, rakam ve özel karakter (!?*) içermelidir. Asla doğum tarihinizi veya '123456' gibi basit dizileri kullanmayın. Oyunlar sayfasındaki 'Şifre Oluşturma' oyununu denediniz mi? 🔐"
    },
    {
      keywords: ["banka", "kredi", "kart", "para", "hesap"],
      answer: "Bankalar sizden asla SMS veya E-posta yoluyla şifrenizi istemez. 'Hesabınız bloke oldu' gibi panik yaratan mesajlardaki linklere sakın tıklamayın. Bankanızı kendi uygulamasından arayın. 💳"
    },
    {
      keywords: ["kargo", "ptt", "teslimat", "sipariş"],
      answer: "Beklemediğiniz bir kargo mesajı mı aldınız? Dolandırıcılar sıkça 'Kargonuz teslim edilemedi, linke tıklayın' taktiğini kullanır. Linke tıklamak yerine kargo firmasının resmi sitesinden takip kodunu sorgulayın. 📦"
    },
    {
      keywords: ["wifi", "internet", "ağ", "bağlantı"],
      answer: "Kafe veya havalimanı gibi yerlerdeki 'Halka Açık Wi-Fi' ağları tehlikeli olabilir. Bu ağlarda bankacılık işlemi yapmayın veya VPN kullanın. Bilgileriniz çalınabilir! 📡"
    },
    {
      keywords: ["instagram", "facebook", "sosyal", "çalındı", "hack"],
      answer: "Sosyal medya hesaplarınızı korumanın en iyi yolu 'İki Faktörlü Doğrulama'yı (2FA) açmaktır. Böylece şifreniz çalınsa bile telefonunuza gelen kod olmadan kimse giremez. 📱"
    },
    {
      keywords: ["e-devlet", "edevlet", "resmi"],
      answer: "Resmi kurumlar (E-Devlet, Emniyet) sizden asla para veya şifre istemez. E-Devlet'e sadece 'turkiye.gov.tr' adresinden girin. Google'daki reklamlara tıklarken dikkatli olun. 🇹🇷"
    },
    {
      keywords: ["merhaba", "selam", "naber", "nasılsın"],
      answer: "Merhaba! Harikayım ve siber güvenlik sorularını cevaplamaya hazırım. Bugün internette güvende misin? 😊"
    }
  ];

  // Cevap Bulucu Fonksiyon
  const findResponse = (question) => {
    const lowerQ = question.toLowerCase();
    
    // Veritabanındaki anahtar kelimeleri tara
    const match = knowledgeBase.find(item => 
      item.keywords.some(keyword => lowerQ.includes(keyword))
    );

    if (match) return match.answer;

    // Eşleşme yoksa genel cevaplar döndür (Rastgele)
    const defaults = [
      "Bu konu hakkında henüz bilgim yok ama öğreniyorum. 🤔 Eğitim videolarımıza göz atmanızı öneririm.",
      "Çok güzel bir soru! Ancak şu an buna net bir cevabım yok. Güvenli kalmak için şüpheli linklere tıklamamanı öneririm.",
      "Bunu tam anlayamadım. Şifreler, bankacılık veya sosyal medya güvenliği hakkında sorabilir misin?"
    ];
    return defaults[Math.floor(Math.random() * defaults.length)];
  };

  // Otomatik aşağı kaydırma
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };
  useEffect(() => { scrollToBottom(); }, [messages, isTyping]);


  const handleSend = (text) => {
    const messageText = text || inputValue;
    if (!messageText.trim()) return;

    // 1. Kullanıcı Mesajını Ekle
    const userMessage = { id: Date.now(), sender: "user", text: messageText };
    setMessages((prev) => [...prev, userMessage]);
    setInputValue("");
    setIsTyping(true); // "Yazıyor..." moduna geç

    // 2. Yapay Zeka Cevabını Hazırla (Gecikmeli)
    setTimeout(() => {
      const responseText = findResponse(messageText);
      const aiResponse = {
        id: Date.now() + 1,
        sender: "ai",
        text: responseText,
      };
      setMessages((prev) => [...prev, aiResponse]);
      setIsTyping(false); // Yazma bitti
    }, 1500); // 1.5 saniye düşünme payı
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
              Siber<span className="text-emerald-400">ya</span> AI
            </span>
          </div>
          
          <div className="w-16"></div> {/* Spacer for symmetry */}
        </div>
      </nav>

      <main className="flex-grow w-full max-w-3xl mx-auto px-6 flex flex-col pb-36 pt-12 relative z-10">
        
        {/* SOHBET ALANI */}
        <div className="space-y-6">
            {messages.map((msg) => (
                <div key={msg.id} className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                    {/* AI İkonu */}
                    {msg.sender === 'ai' && (
                        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mr-3 flex-shrink-0 mt-1 shadow-sm">
                            <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                        </div>
                    )}
                    
                    <div className={`max-w-[85%] p-4 rounded-2xl text-xs leading-relaxed border ${
                        msg.sender === 'user' 
                        ? 'bg-emerald-500 border-emerald-600 text-black font-semibold rounded-br-none shadow-[0_0_15px_rgba(16,185,129,0.15)]' 
                        : 'bg-[#0d1222]/40 border-gray-800 text-gray-300 rounded-bl-none backdrop-blur-sm'
                    }`}>
                        {msg.text}
                    </div>
                </div>
            ))}

            {/* Yazıyor Animasyonu */}
            {isTyping && (
                <div className="flex justify-start items-center">
                    <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mr-3 flex-shrink-0 mt-1">
                         <svg className="w-4.5 h-4.5" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg>
                    </div>
                    <div className="bg-[#0d1222]/40 border border-gray-800 p-4 rounded-2xl rounded-bl-none flex items-center gap-1.5 h-11 backdrop-blur-sm">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce"></span>
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></span>
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-bounce" style={{animationDelay: '0.4s'}}></span>
                    </div>
                </div>
            )}
            
            {/* Scroll Anchor */}
            <div ref={messagesEndRef} />
        </div>

      </main>

      {/* INPUT ALANI */}
      <div className="fixed bottom-0 left-0 w-full bg-[#070913]/85 backdrop-blur-md border-t border-gray-900/60 p-6 z-20">
        <div className="max-w-3xl mx-auto relative">
            
            {/* Öneri Balonları */}
            {messages.length < 3 && !isTyping && (
                <div className="absolute -top-14 left-0 flex gap-2.5 overflow-x-auto w-full pb-2 no-scrollbar">
                    <button onClick={() => handleSend("Şifrem ne kadar güçlü olmalı?")} className="whitespace-nowrap bg-[#0d1222]/60 hover:bg-[#0c0f1d] text-gray-400 hover:text-white text-xs px-4 py-2 rounded-full border border-gray-800 transition-all font-mono tracking-wide cursor-pointer">
                        🔑 Şifrem ne kadar güçlü olmalı?
                    </button>
                    <button onClick={() => handleSend("Kargo mesajı gerçek mi?")} className="whitespace-nowrap bg-[#0d1222]/60 hover:bg-[#0c0f1d] text-gray-400 hover:text-white text-xs px-4 py-2 rounded-full border border-gray-800 transition-all font-mono tracking-wide cursor-pointer">
                        📦 Kargo mesajı gerçek mi?
                    </button>
                    <button onClick={() => handleSend("Instagram hesabım çalındı")} className="whitespace-nowrap bg-[#0d1222]/60 hover:bg-[#0c0f1d] text-gray-400 hover:text-white text-xs px-4 py-2 rounded-full border border-gray-800 transition-all font-mono tracking-wide cursor-pointer">
                        📱 Hesabım çalındı ne yapmalıyım?
                    </button>
                </div>
            )}

            <input 
                type="text" 
                placeholder="Siber güvenlik hakkında bir şey sorun... (Örn: Wifi güvenliği)" 
                className="w-full pl-6 pr-32 py-4 border border-gray-800 focus:border-emerald-500 rounded-full focus:outline-none focus:ring-1 focus:ring-emerald-500 transition-all bg-gray-950/60 text-white text-xs shadow-2xl font-sans"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
            />
            <button 
                onClick={() => handleSend()}
                disabled={isTyping}
                className="absolute right-2 top-2 bottom-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-gray-800 disabled:text-gray-600 text-black px-6 rounded-full text-xs font-bold font-mono tracking-wide transition-all flex items-center gap-1.5 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
            >
                GÖNDER
                <svg className="w-3.5 h-3.5 transform rotate-45" fill="none" stroke="currentColor" viewBox="0 0 24 24" strokeWidth="2.5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 12L3.269 3.126A59.768 59.768 0 0121.485 12 59.77 59.77 0 013.27 20.876L5.999 12zm0 0h7.5" /></svg>
            </button>
        </div>
      </div>
      
    </div>
  );
}