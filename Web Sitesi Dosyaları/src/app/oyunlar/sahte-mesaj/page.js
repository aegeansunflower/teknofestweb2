"use client";
import { useState } from "react";
import Link from "next/link";

// Oyun Soruları
const questions = [
  {
    id: 1,
    type: "sms",
    sender: "Bankam", // Görünen gönderici adı
    content: "Sayın Müşterimiz, hesabınızda şüpheli işlem tespit edilmiştir. Hesabınızı doğrulamak için hemen tıklayın: http://bit.ly/banka-giris",
    isFake: true,
    explanation: "Bankalar asla kısaltılmış link (bit.ly gibi) göndermez ve 'hemen tıklayın' gibi panik yaratan ifadeler kullanmazlar."
  },
  {
    id: 2,
    type: "sms",
    sender: "KargoFirması",
    content: "Siparişiniz yola çıkmıştır. Teslimat kodunuz: 84932. Kurye sizi aradığında bu kodu iletiniz.",
    isFake: false,
    explanation: "Bu güvenli bir mesajdır. Sizden linke tıklamanızı veya ödeme yapmanızı istemiyor, sadece bilgi veriyor."
  },
  {
    id: 3,
    type: "email",
    sender: "destek@e-devlet-giris.com", // Sahte domain
    content: "E-Devlet Kapısı: Adınıza açılmış 1 adet icra dosyası bulunmaktadır. Detayları görmek ve ödeme yapmak için dosyayı indirin.",
    isFake: true,
    explanation: "Gönderen adresine dikkat edin! Resmi e-devlet adresi 'turkiye.gov.tr' uzantılıdır. Ayrıca e-devlet mail yoluyla dosya indirmenizi istemez."
  },
  {
    id: 4,
    type: "sms",
    sender: "HediyeÇarkı",
    content: "TEBRİKLER! Telefon çekilişini kazandınız! Ödülünüzü almak için kargo ücretini hemen ödeyin: www.odul-al.com",
    isFake: true,
    explanation: "Katılmadığınız bir çekilişi kazanamazsınız. 'Kargo ücreti ödeyin' diyerek kredi kartı bilgilerinizi çalmaya çalışıyorlar."
  }
];

export default function SahteMesajOyunu() {
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false); // Doğru/Yanlış ekranı
  const [isCorrect, setIsCorrect] = useState(false);
  const [gameFinished, setGameFinished] = useState(false);

  const handleAnswer = (choice) => {
    const question = questions[currentQuestion];
    // Kullanıcının seçimi (true=Sahte dedim, false=Gerçek dedim) ile sorunun durumu eşleşiyor mu?
    const correct = (choice === question.isFake);
    
    setIsCorrect(correct);
    if (correct) setScore(score + 1);
    setShowResult(true);
  };

  const nextQuestion = () => {
    setShowResult(false);
    if (currentQuestion + 1 < questions.length) {
      setCurrentQuestion(currentQuestion + 1);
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

      <div className="w-full max-w-md">
        
        {/* Başlık */}
        <div className="text-center mb-8">
            <h1 className="text-2xl font-bold mb-2">Dedektif Modu 🕵️‍♂️</h1>
            <p className="text-gray-500 text-sm">Gelen mesaj gerçek mi yoksa dolandırıcı mı?</p>
        </div>

        {!gameFinished ? (
            <div className="bg-white p-6 rounded-3xl shadow-xl border border-gray-100 relative overflow-hidden">
                
                {/* İlerleme Çubuğu */}
                <div className="absolute top-0 left-0 w-full h-1 bg-gray-100">
                    <div 
                        className="h-full bg-black transition-all duration-300" 
                        style={{width: `${((currentQuestion) / questions.length) * 100}%`}}
                    ></div>
                </div>

                {/* Soru İçeriği (Mesaj Görünümü) */}
                <div className="mt-4 mb-8">
                    <div className="text-xs font-bold text-gray-400 uppercase tracking-widest mb-1">
                        {questions[currentQuestion].type === 'sms' ? 'Gelen SMS' : 'Gelen E-Posta'}
                    </div>
                    
                    {/* Telefon Ekranı / Mesaj Kutusu Tasarımı */}
                    <div className="bg-gray-100 rounded-xl p-4 relative">
                        {/* Gönderen */}
                        <div className="flex items-center mb-3 pb-3 border-b border-gray-200">
                            <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-gray-500 mr-3">
                                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg>
                            </div>
                            <div>
                                <div className="font-bold text-sm">{questions[currentQuestion].sender}</div>
                                <div className="text-[10px] text-gray-500">Şimdi</div>
                            </div>
                        </div>
                        {/* Mesaj Metni */}
                        <p className="text-sm leading-relaxed text-gray-800">
                            {questions[currentQuestion].content}
                        </p>
                    </div>
                </div>

                {/* Butonlar veya Sonuç */}
                {!showResult ? (
                    <div className="grid grid-cols-2 gap-4">
                        <button 
                            onClick={() => handleAnswer(false)}
                            className="py-4 rounded-xl border-2 border-green-100 bg-green-50 text-green-700 font-bold hover:bg-green-100 transition-colors flex flex-col items-center"
                        >
                            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            GERÇEK
                        </button>
                        <button 
                            onClick={() => handleAnswer(true)}
                            className="py-4 rounded-xl border-2 border-red-100 bg-red-50 text-red-700 font-bold hover:bg-red-100 transition-colors flex flex-col items-center"
                        >
                            <svg className="w-6 h-6 mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                            SAHTE (Dolandırıcı)
                        </button>
                    </div>
                ) : (
                    <div className="text-center animate-fade-in">
                        <div className={`mb-4 p-4 rounded-xl ${isCorrect ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                            <div className="font-bold text-lg mb-1">
                                {isCorrect ? "Tebrikler, Doğru Bildin! 🎉" : "Maalesef Yanlış Cevap ⚠️"}
                            </div>
                            <div className="text-sm opacity-90">
                                {questions[currentQuestion].isFake 
                                    ? "Bu mesaj SAHTE bir mesajdı." 
                                    : "Bu mesaj GERÇEK ve güvenli bir mesajdı."}
                            </div>
                        </div>
                        
                        <p className="text-gray-600 text-sm mb-6 bg-gray-50 p-3 rounded-lg border border-gray-200">
                            <span className="font-bold text-black">Açıklama:</span> {questions[currentQuestion].explanation}
                        </p>

                        <button 
                            onClick={nextQuestion}
                            className="w-full bg-black text-white py-3 rounded-xl font-bold hover:bg-gray-800 transition-colors"
                        >
                            Sıradaki Soruya Geç
                        </button>
                    </div>
                )}
            </div>
        ) : (
            // OYUN BİTTİ EKRANI
            <div className="bg-white p-8 rounded-3xl shadow-xl border border-gray-100 text-center">
                <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center mx-auto mb-6 text-4xl">
                    🏆
                </div>
                <h2 className="text-2xl font-bold mb-2">Oyun Bitti!</h2>
                <p className="text-gray-500 mb-6">
                    Toplam Skorun: <span className="font-bold text-black text-lg">{score} / {questions.length}</span>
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