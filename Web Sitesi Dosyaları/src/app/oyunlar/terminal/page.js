"use client";
import { useState, useEffect, useRef } from "react";
import Link from "next/link";

export default function TerminalPage() {
  const [history, setHistory] = useState([
    { type: "info", text: "Siberya OS v1.0.4 başlatılıyor..." },
    { type: "info", text: "Bağlantı kuruldu: 192.168.1.X" },
    { type: "warning", text: "UYARI: Sistemde yetkisiz erişim tespit edildi!" },
    { type: "success", text: "Görev: Saldırganı durdurmak için doğru komutları kullan." },
    { type: "info", text: "Yardım için 'help' yazıp Enter'a basın." },
  ]);
  const [input, setInput] = useState("");
  const [isHacked, setIsHacked] = useState(false);
  const [progress, setProgress] = useState(0); // Savunma durumu
  const endRef = useRef(null);

  // Komut Listesi ve Senaryo
  const commands = {
    help: "Kullanılabilir komutlar: scan, block_ip, firewall_on, clean_virus, status, exit",
    scan: "Ağ taranıyor... [||||||||||] 100%. Tespit: 104.22.51.11 adresinden şüpheli paketler geliyor.",
    block_ip: "IP Adresi (104.22.51.11) güvenlik duvarına eklendi. Bağlantı kesildi.",
    firewall_on: "Güvenlik duvarı aktif edildi. Port 8080 kapatıldı.",
    clean_virus: "Sistem dosyaları temizleniyor... Trojan.Win32 silindi.",
    status: "Sistem Durumu: ",
    exit: "Terminalden çıkılıyor...",
    clear: "Ekran temizlendi."
  };

  // Otomatik aşağı kaydırma
  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [history]);

  // Saldırı Simülasyonu (Zamanla bar düşer)
  useEffect(() => {
    if (progress >= 100) return; // Kazandıysa dur
    const interval = setInterval(() => {
      setProgress((prev) => Math.max(0, prev - 1)); // Her saniye %1 düşer
    }, 1000);
    return () => clearInterval(interval);
  }, [progress]);

  const handleCommand = (e) => {
    if (e.key === "Enter") {
      const cmd = input.trim().toLowerCase();
      let response = "";
      let type = "info";

      // Komut İşleme Mantığı
      if (cmd === "clear") {
        setHistory([]);
        setInput("");
        return;
      }

      if (commands[cmd]) {
        response = commands[cmd];
        
        // Oyun Mantığı
        if (cmd === "scan") type = "info";
        if (cmd === "block_ip") {
            response = "BAŞARILI: Saldırgan IP engellendi. Tehdit seviyesi düştü.";
            type = "success";
            setProgress(p => Math.min(100, p + 30));
        }
        if (cmd === "firewall_on") {
            response = "BAŞARILI: Duvar örüldü. Sistem güvenliği artıyor.";
            type = "success";
            setProgress(p => Math.min(100, p + 30));
        }
        if (cmd === "clean_virus") {
            response = "BAŞARILI: Zararlı yazılımlar karantinaya alındı.";
            type = "success";
            setProgress(p => Math.min(100, p + 40));
        }
        if (cmd === "exit") {
            window.location.href = "/oyunlar";
            return;
        }
        if (cmd === "status") {
            response += `%${progress} Güvenli`;
            type = progress > 50 ? "success" : "warning";
        }

      } else {
        response = `Komut bulunamadı: '${cmd}'. Yardım için 'help' yazın.`;
        type = "error";
      }

      setHistory((prev) => [
        ...prev,
        { type: "user", text: `root@siberya:~$ ${input}` },
        { type, text: response }
      ]);
      setInput("");
    }
  };

  return (
    <div className="min-h-screen bg-black text-green-500 font-mono p-4 md:p-10 flex flex-col relative overflow-hidden">
      
      {/* Matrix Arka Plan Efekti (CSS Grid) */}
      <div className="absolute inset-0 pointer-events-none opacity-10" 
           style={{backgroundImage: 'linear-gradient(0deg, transparent 24%, rgba(32, 255, 77, .3) 25%, rgba(32, 255, 77, .3) 26%, transparent 27%, transparent 74%, rgba(32, 255, 77, .3) 75%, rgba(32, 255, 77, .3) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(32, 255, 77, .3) 25%, rgba(32, 255, 77, .3) 26%, transparent 27%, transparent 74%, rgba(32, 255, 77, .3) 75%, rgba(32, 255, 77, .3) 76%, transparent 77%, transparent)', backgroundSize: '50px 50px'}}>
      </div>

      {/* Üst Bar */}
      <div className="flex justify-between items-center border-b border-green-800 pb-4 mb-4 z-10">
        <div className="text-xl font-bold animate-pulse">SIBERYA TERMINAL_</div>
        <div className="flex gap-4">
            <div className={`px-3 py-1 border ${progress === 100 ? 'border-green-500 text-green-500' : 'border-red-500 text-red-500'}`}>
                SİSTEM GÜVENLİĞİ: %{progress}
            </div>
            <Link href="/oyunlar" className="hover:bg-green-900 px-3 py-1 border border-green-700 transition-colors">
                ÇIKIŞ [ESC]
            </Link>
        </div>
      </div>

      {/* Terminal Çıktı Alanı */}
      <div className="flex-grow overflow-y-auto mb-4 z-10 scrollbar-hide">
        {history.map((line, index) => (
          <div key={index} className={`mb-2 ${
            line.type === "user" ? "text-white" :
            line.type === "error" ? "text-red-500" :
            line.type === "warning" ? "text-yellow-500" :
            line.type === "success" ? "text-blue-400" : "text-green-500"
          }`}>
            <span className="opacity-70 mr-2">{new Date().toLocaleTimeString()} &gt;</span>
            {line.text}
          </div>
        ))}
        
        {/* Kazandın Mesajı */}
        {progress === 100 && (
            <div className="mt-6 p-4 border border-green-500 bg-green-900/20 text-center animate-bounce">
                <h2 className="text-2xl font-bold text-white">SİSTEM GÜVENLİĞİ SAĞLANDI! 🛡️</h2>
                <p>Tebrikler, saldırıyı başarıyla püskürttün.</p>
                <div className="mt-4 text-xs text-gray-400">Puanınız profilinize eklendi (Simülasyon)</div>
            </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Input Alanı */}
      <div className="flex items-center bg-gray-900 p-4 rounded border border-green-900 z-10">
        <span className="mr-2 text-green-400 font-bold">root@siberya:~$</span>
        <input
          autoFocus
          type="text"
          className="bg-transparent border-none outline-none flex-grow text-white font-mono"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleCommand}
          placeholder={progress === 100 ? "Sistem güvenli. Çıkış yapmak için 'exit' yazın." : "Komut girin..."}
          disabled={progress === 100}
        />
        <span className="w-2 h-5 bg-green-500 animate-pulse ml-1"></span>
      </div>

      {/* Mobil İpucu */}
      <div className="mt-2 text-xs text-green-800 md:hidden text-center">
        Mobilde klavyeyi açmak için gri alana dokunun.
      </div>
    </div>
  );
}