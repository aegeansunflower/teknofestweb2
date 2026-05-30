"use client";
import { useState, useEffect } from "react";
import Link from "next/link";
import { db, auth } from "@/lib/firebase"; 
import { doc, setDoc, getDoc } from "firebase/firestore";
import { onAuthStateChanged } from "firebase/auth";

// Kart İkonları (Emojiler)
const cardIcons = ["🛡️", "🔑", "💻", "🤖", "🔒", "📧", "📱", "💾"];

export default function HafizaOyunu() {
  const [cards, setCards] = useState([]);
  const [turns, setTurns] = useState(0);
  const [choiceOne, setChoiceOne] = useState(null);
  const [choiceTwo, setChoiceTwo] = useState(null);
  const [disabled, setDisabled] = useState(false);
  const [gameWon, setGameWon] = useState(false);
  
  // Firebase State
  const [user, setUser] = useState(null);

  // Kartları Karıştır
  const shuffleCards = () => {
    const shuffledCards = [...cardIcons, ...cardIcons]
      .sort(() => Math.random() - 0.5)
      .map((card) => ({ card, id: Math.random(), matched: false }));

    setChoiceOne(null);
    setChoiceTwo(null);
    setCards(shuffledCards);
    setTurns(0);
    setGameWon(false);
  };

  // Oyunu Başlat
  useEffect(() => {
    shuffleCards();
    const unsubscribe = onAuthStateChanged(auth, (u) => setUser(u));
    return () => unsubscribe();
  }, []);

  // Seçimi İşle
  const handleChoice = (card) => {
    choiceOne ? setChoiceTwo(card) : setChoiceOne(card);
  };

  // Eşleşme Kontrolü
  useEffect(() => {
    if (choiceOne && choiceTwo) {
      setDisabled(true);
      if (choiceOne.card === choiceTwo.card) {
        setCards(prevCards => {
          return prevCards.map(card => {
            if (card.card === choiceOne.card) {
              return { ...card, matched: true };
            } else {
              return card;
            }
          });
        });
        resetTurn();
      } else {
        setTimeout(() => resetTurn(), 1000);
      }
    }
  }, [choiceOne, choiceTwo]);

  // Oyun Bitti mi?
  useEffect(() => {
    if (cards.length > 0 && cards.every(card => card.matched)) {
      setGameWon(true);
      saveScore();
    }
  }, [cards]);

  const resetTurn = () => {
    setChoiceOne(null);
    setChoiceTwo(null);
    setTurns(prevTurns => prevTurns + 1);
    setDisabled(false);
  };

  const saveScore = async () => {
    if (user) {
      // Puan mantığı: Ne kadar az hamle, o kadar çok puan (Max 100)
      // 8 çift var, minimum 8 hamle. Her ekstra hamle puan düşürür.
      let calculatedScore = Math.max(10, 100 - (turns - 8) * 5);
      
      try {
        const userRef = doc(db, "users", user.uid);
        await setDoc(userRef, {
            games: { "dijital-hafiza": { score: calculatedScore, date: new Date().toISOString() } }
        }, { merge: true });
      } catch (e) { console.error(e); }
    }
  };

  return (
    <div className="min-h-screen bg-pink-50 font-sans flex flex-col items-center justify-center p-4">
      
      {/* Geri Dön */}
      <div className="absolute top-6 left-6">
        <Link href="/oyunlar" className="flex items-center text-pink-400 hover:text-pink-600 transition-colors font-bold">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" /></svg>
          Oyunlara Dön
        </Link>
      </div>

      <div className="text-center mb-6">
        <h1 className="text-3xl font-bold text-pink-500 mb-2">Dijital Hafıza 🧠</h1>
        <p className="text-gray-500">Kartları eşleştir, hafızanı güçlendir!</p>
        <div className="mt-2 text-pink-400 font-bold bg-white px-4 py-1 rounded-full inline-block shadow-sm">
            Hamle: {turns}
        </div>
      </div>

      {/* Oyun Alanı Grid */}
      <div className="grid grid-cols-4 gap-3 md:gap-4 max-w-md mx-auto">
        {cards.map(card => (
          <div 
            key={card.id} 
            className="relative w-16 h-16 md:w-20 md:h-20 cursor-pointer perspective-1000"
            onClick={() => !disabled && !card.matched && !choiceOne?.id !== card.id && handleChoice(card)}
          >
            <div className={`w-full h-full transition-all duration-500 transform style-preserve-3d rounded-xl shadow-md flex items-center justify-center text-3xl select-none
                ${card === choiceOne || card === choiceTwo || card.matched ? "bg-white rotate-y-180" : "bg-gradient-to-br from-pink-300 to-purple-400"}
            `}>
                {/* Kart Önü (Emoji) veya Arkası (Soru İşareti) */}
                {card === choiceOne || card === choiceTwo || card.matched ? (
                    <span className="animate-pop-in">{card.card}</span>
                ) : (
                    <span className="text-white text-2xl opacity-50">?</span>
                )}
            </div>
          </div>
        ))}
      </div>

      {/* Kazanma Ekranı */}
      {gameWon && (
        <div className="absolute inset-0 bg-white/80 backdrop-blur-sm flex flex-col items-center justify-center z-10 animate-fade-in">
            <div className="text-6xl mb-4 animate-bounce">🎉</div>
            <h2 className="text-3xl font-bold text-purple-600 mb-2">Harika İş!</h2>
            <p className="text-gray-600 mb-6">Tüm eşleşmeleri {turns} hamlede buldun.</p>
            <button 
                onClick={shuffleCards}
                className="bg-purple-500 hover:bg-purple-600 text-white px-8 py-3 rounded-full font-bold shadow-lg transition-transform transform hover:scale-105"
            >
                Tekrar Oyna
            </button>
        </div>
      )}

    </div>
  );
}