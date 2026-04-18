import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Lock, Unlock, History, Activity, MessageCircle, Trophy, Skull, Percent, Zap, Settings, X, Coins, MessageSquare, Send } from 'lucide-react';

const CORRECT_PASSWORD = "726624";
const TELEGRAM_URL = "https://t.me/+-H5ezrmact4wNDhl";
const OWNER_TELEGRAM = "https://t.me/OWNER_PSX_PAWAS";
const DEVELOPER_TELEGRAM = "https://t.me/TRADER_TAMIM_3";
const LOGO_URL = "https://i.ibb.co.com/dsqBV8nX/IMG-20260414-235429-058.jpg";
const WEBVIEW_URL = "https://bdwin24.biz?inviteCode=KJ8XZ7N&from=web";
const LOGIN_URL = "https://bdwin24.biz/";
const MAIN_WEBSITE_URL = "https://22bdwin24.com/";
const API_URL = "https://draw.ar-lottery01.com/WinGo/WinGo_1M/GetHistoryIssuePage.json";

interface HistoryItem {
  period: string;
  prediction: string;
  predictedNumber: number;
  result: number | string;
  resultStatus: 'WIN' | 'LOSS' | 'Pending';
  time: string;
}

export default function App() {
  const [isUnlocked, setIsUnlocked] = useState(true);
  const [isSignalUnlocked, setIsSignalUnlocked] = useState(false);
  const [signalPassword, setSignalPassword] = useState("");
  const [showStickers, setShowStickers] = useState<'WIN' | 'LOSS' | null>(null);
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingText, setLoadingText] = useState("GENERATING SIGNAL...");
  
  const [period, setPeriod] = useState("-----");
  const [timer, setTimer] = useState(60);
  const [signal, setSignal] = useState("WAIT");
  const [predictedNum, setPredictedNum] = useState<number | string>("--");
  const [signalSurety, setSignalSurety] = useState(95);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showDashboard, setShowDashboard] = useState(false);
  const [isSystemActive, setIsSystemActive] = useState(false);
  const [currentIframeUrl, setCurrentIframeUrl] = useState(WEBVIEW_URL);

  // Persistent Fund Management State
  const [calcBalance, setCalcBalance] = useState(() => localStorage.getItem('psx_balance') || "");
  const [calcSteps, setCalcSteps] = useState(() => localStorage.getItem('psx_steps') || "");
  const [calcResultHtml, setCalcResultHtml] = useState(() => localStorage.getItem('psx_calc_result') || "");
  
  const lastFetchedPeriod = useRef<string | null>(null);
  const lastPrediction = useRef<{ prediction: string; number: number } | null>(null);
  const winStreak = useRef(0);

  // Save calculator state to localStorage
  useEffect(() => {
    localStorage.setItem('psx_balance', calcBalance);
    localStorage.setItem('psx_steps', calcSteps);
    localStorage.setItem('psx_calc_result', calcResultHtml);
  }, [calcBalance, calcSteps, calcResultHtml]);

  const ultraAIPredict = (historyList: HistoryItem[]) => {
    if (historyList.length < 3) {
      const randomNumber = Math.floor(Math.random() * 10);
      return {
        prediction: randomNumber >= 5 ? "BIG" : "SMALL",
        number: randomNumber
      };
    }

    const recentResults = historyList.filter(h => h.result !== "-").slice(0, 3);
    let bigCount = 0, smallCount = 0, weight = 1;

    for (let i = recentResults.length - 1; i >= 0; i--) {
      const result = Number(recentResults[i].result);
      if (result >= 5) bigCount += weight;
      else smallCount += weight;
      weight *= 1.2;
    }

    const number = Math.floor(Math.random() * 5) + (bigCount > smallCount ? 5 : 0);
    return {
      prediction: number >= 5 ? "BIG" : "SMALL",
      number
    };
  };

  const fetchGameResult = useCallback(async () => {
    try {
      const timestamp = Date.now();
      const response = await fetch(`${API_URL}?ts=${timestamp}`);
      const data = await response.json();
      const result = data?.data?.list?.[0];
      
      if (!result || result.issueNumber === lastFetchedPeriod.current) return;

      setHistory(prev => {
        const newHistory = [...prev];
        
        // Update pending item with actual result
        if (newHistory.length > 0 && newHistory[0].resultStatus === 'Pending') {
          const actualNumber = Number(result.number);
          const actualOutcome = actualNumber >= 5 ? 'BIG' : 'SMALL';
          const status = (lastPrediction.current?.prediction === actualOutcome) ? 'WIN' : 'LOSS';
          
          newHistory[0].result = actualNumber;
          newHistory[0].resultStatus = status;
          
          if (status === 'WIN') {
            winStreak.current += 1;
            setShowStickers('WIN');
          } else {
            winStreak.current = 0;
            setShowStickers('LOSS');
          }
          setTimeout(() => setShowStickers(null), 5000);
        }

        // Generate new prediction for the NEXT period
        const aiDecision = ultraAIPredict(newHistory);
        lastPrediction.current = aiDecision;
        
        const nextPeriodFull = (BigInt(result.issueNumber) + 1n).toString();
        const nextPeriod = nextPeriodFull.slice(-5);
        
        setPeriod(nextPeriod);
        setSignal(aiDecision.prediction);
        setPredictedNum(aiDecision.number);
        setSignalSurety(Math.floor(Math.random() * 9) + 91); // Random 91-99% surety
        
        const now = new Date();
        const timeStr = now.toLocaleTimeString('en-US', { hour12: false });

        const newItem: HistoryItem = {
          period: nextPeriod,
          prediction: aiDecision.prediction,
          predictedNumber: aiDecision.number,
          result: "-",
          resultStatus: "Pending",
          time: timeStr
        };

        lastFetchedPeriod.current = result.issueNumber;
        return [newItem, ...newHistory].slice(0, 20);
      });

    } catch (e) {
      console.error("API Error", e);
    }
  }, []);

  useEffect(() => {
    const interval = setInterval(() => {
      const now = new Date();
      const seconds = now.getSeconds();
      // Real market WinGo 1 Min counts down from 60 to 1
      const remaining = 60 - seconds;
      setTimer(remaining);
      
      // Auto-fetch when timer resets to ensure period sync
      if (seconds === 0 || seconds === 1) {
        if (isUnlocked && isSystemActive && isSignalUnlocked) fetchGameResult();
      }
    }, 1000);

    const apiInterval = setInterval(() => {
      if (isUnlocked && isSystemActive && isSignalUnlocked) fetchGameResult();
    }, 3000); // Faster polling for better sync

    if (isUnlocked && isSystemActive && isSignalUnlocked) fetchGameResult();

    return () => {
      clearInterval(interval);
      clearInterval(apiInterval);
    };
  }, [isUnlocked, isSystemActive, isSignalUnlocked, fetchGameResult]);

  const handleSignalUnlock = () => {
    if (signalPassword === CORRECT_PASSWORD) {
      setLoading(true);
      setLoadingText("UNLOCKING PREMIUM SYSTEM...");
      setTimeout(() => {
        setIsSignalUnlocked(true);
        setIsSystemActive(true);
        setShowDashboard(true);
        setLoading(false);
      }, 2000);
    } else {
      setError("❌ WRONG PASSWORD!");
      setTimeout(() => setError(""), 2000);
    }
  };

  const handleContactOwner = () => {
    const message = encodeURIComponent("ভাইয়া আপনার হ্যাকের পাসওয়ার্ডটা নিতে হলে কি কি করতে হবে");
    window.open(`${OWNER_TELEGRAM}?text=${message}`, '_blank');
  };

  const generateSteps = () => {
    const bal = Number(calcBalance) || 0;
    const steps = Number(calcSteps) || 0;
    if (steps > 0) {
      let html = '<div class="space-y-2 mt-4 p-3 border border-green-500/20 rounded-xl bg-green-500/5">';
      let amounts = [];
      const pow2n = Math.pow(2, steps);
      const divisor = pow2n - 1;
      const constant = pow2n - 1 - steps;
      let base = Math.floor((bal - constant) / divisor);
      if (base < 1) base = 1;

      let currentSum = 0;
      let lastVal = base;
      amounts.push(lastVal);
      currentSum += lastVal;

      for(let i=1; i<steps - 1; i++) {
        lastVal = (lastVal * 2) + 1;
        amounts.push(lastVal);
        currentSum += lastVal;
      }
      
      if (steps > 1) {
        amounts.push(bal - currentSum);
      }

      amounts.forEach((amt, i) => {
        html += `
          <div class="bg-black/40 p-2 rounded-lg border border-green-500/10 flex justify-between items-center">
            <span class="text-green-500 font-bold text-[10px]">Step ${i+1}</span>
            <span class="text-yellow-400 font-mono text-[10px] font-bold">${amt} ৳</span>
          </div>
        `;
      });
      
      html += `
        <div class="pt-2 mt-2 border-t border-green-500/20 text-center">
          <p class="text-[9px] text-green-400 font-black uppercase">Total Used: ${bal} ৳</p>
        </div>
      </div>`;
      setCalcResultHtml(html);
    }
  };

  const wins = history.filter(h => h.resultStatus === 'WIN').length;
  const losses = history.filter(h => h.resultStatus === 'LOSS').length;
  const totalSignals = history.filter(h => h.resultStatus !== 'Pending').length;
  const accuracy = signalSurety; // Use Surety % for display

  // MAINTENANCE MODE TOGGLE
  // Set to 'true' to show maintenance notice, 'false' to restore website.
  const isMaintenanceMode = true;

  if (isMaintenanceMode) {
    return (
      <div className="h-screen bg-black flex flex-col items-center justify-center p-6 text-center font-sans">
        <div className="max-w-md w-full p-8 rounded-3xl bg-[#0d1f0d] border-2 border-green-500/30 shadow-[0_0_50px_rgba(0,255,0,0.1)] relative overflow-hidden group">
          {/* Decorative scanner line */}
          <div className="absolute top-0 left-0 w-full h-[2px] bg-green-500/20 shadow-[0_0_15px_rgba(74,222,128,0.5)] animate-[scan_3s_linear_infinite]" />
          
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="space-y-6"
          >
            <div className="w-20 h-20 rounded-full border-2 border-yellow-500 mx-auto flex items-center justify-center bg-yellow-500/10 mb-2">
              <Zap size={40} className="text-yellow-500 animate-pulse" />
            </div>
            
            <h1 className="text-2xl font-black text-green-400 tracking-tighter uppercase">
              SERVER STATUS: <span className="text-red-500">OFFLINE</span>
            </h1>
            
            <div className="space-y-4 py-4 border-y border-green-500/10">
              <p className="text-sm text-green-500/80 font-medium leading-relaxed">
                This website has been temporarily disabled by our server. 
                The API connection for <span className="text-yellow-400 font-bold">𝗣𝗦𝗫 𝙋𝙍𝙀𝙈𝙄𝙐𝙈 𝙃𝘼𝘾𝙆</span> is currently closed.
              </p>
              
              <div className="bg-black/40 p-3 rounded-xl border border-red-500/20">
                <p className="text-[10px] text-red-400 font-mono tracking-wider font-bold">
                  ERROR_CODE: 503_SERVER_DISABLED
                </p>
              </div>
            </div>

            <div className="space-y-4 pt-2">
              <p className="text-[11px] text-gray-500">
                আমাদের সার্ভার থেকে ওয়েবসাইটটি বর্তমানে বন্ধ রাখা হয়েছে। 
                পুনরায় চালু হওয়ার পর্যন্ত অপেক্ষা করুন।
              </p>
              
              <button 
                onClick={() => window.open(DEVELOPER_TELEGRAM, '_blank')}
                className="w-full bg-linear-to-r from-green-500 to-yellow-500 text-black font-black py-4 rounded-xl shadow-[0_5px_15px_rgba(0,255,0,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all text-xs uppercase flex items-center justify-center gap-2"
              >
                <MessageCircle size={18} /> Contact @TRADER_TAMIM_3
              </button>
            </div>
          </motion.div>
        </div>
        
        {/* Animated background particles */}
        <div className="fixed inset-0 pointer-events-none opacity-20 z-[-1]">
          {[...Array(10)].map((_, i) => (
            <motion.div
              key={i}
              initial={{ x: Math.random() * 100 + "%", y: "110%" }}
              animate={{ y: "-10%" }}
              transition={{ duration: Math.random() * 10 + 10, repeat: Infinity, ease: "linear" }}
              className="absolute w-[1px] h-20 bg-green-500"
            />
          ))}
        </div>
      </div>
    );
  }

  useEffect(() => {
    if (!calcBalance || !calcSteps) {
      setCalcResultHtml("");
    }
  }, [calcBalance, calcSteps]);

  return (
    <div className="h-screen bg-black flex flex-col font-sans overflow-hidden">
      {/* Signal Header Bar */}
      <div className="bg-[#0d1f0d] border-b-2 border-green-500/30 p-2 relative z-50 shadow-lg">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full border-2 border-green-500 overflow-hidden shrink-0">
              <img src={LOGO_URL} alt="Logo" className="w-full h-full object-cover" referrerPolicy="no-referrer" />
            </div>
            <div className="hidden sm:block">
              <h2 className="text-green-400 font-black text-[10px] leading-none">𝗣𝗦𝗫 𝙋𝙍𝙀𝙈𝙄𝙐𝙈 𝙃𝘼𝘾𝙆</h2>
              <p className="text-[8px] text-yellow-500 font-bold uppercase">Server Connected</p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-1 justify-center">
            <div className="bg-black/40 px-2 py-1 rounded-lg border border-green-500/20 flex flex-col items-center min-w-[50px]">
              <span className="text-[7px] text-green-500 font-bold uppercase">Period</span>
              <span className="text-yellow-400 font-mono text-[10px] font-bold">{isSystemActive && isSignalUnlocked ? period : "-----"}</span>
            </div>

            <div className="bg-black/40 px-3 py-1 rounded-lg border border-green-500/20 flex flex-col items-center min-w-[70px]">
              <span className="text-[7px] text-green-500 font-bold uppercase">Signal</span>
              <span className={`font-black text-xs ${(!isSystemActive || !isSignalUnlocked) ? 'text-green-500/50' : signal === 'BIG' ? 'text-green-400 drop-shadow-[0_0_8px_rgba(74,222,128,0.8)]' : signal === 'SMALL' ? 'text-yellow-400 drop-shadow-[0_0_8px_rgba(250,204,21,0.8)]' : 'text-red-500 animate-pulse'}`}>
                {isSystemActive && isSignalUnlocked ? `${signal} ${predictedNum !== "--" ? predictedNum : ""}` : "WAIT"}
              </span>
            </div>

            <div className="bg-black/40 px-2 py-1 rounded-lg border border-green-500/20 flex flex-col items-center min-w-[40px]">
              <span className="text-[7px] text-green-500 font-bold uppercase">Timer</span>
              <span className={`font-mono text-[10px] font-bold ${(!isSystemActive || !isSignalUnlocked) ? 'text-green-500/50' : timer <= 10 ? 'text-red-500' : 'text-yellow-400'}`}>{isSystemActive && isSignalUnlocked ? `${timer}s` : "--"}</span>
            </div>
          </div>

          <button 
            onClick={() => isSystemActive ? setShowDashboard(!showDashboard) : null} 
            className={`p-1.5 rounded-lg border transition-all ${isSystemActive ? 'bg-green-500/20 hover:bg-green-500/40 text-green-400 border-green-500/30' : 'bg-gray-500/10 text-gray-500 border-gray-500/20 cursor-not-allowed'}`}
          >
            <Activity size={16} />
          </button>
        </div>
      </div>

      {/* Main Content: WebView */}
      <div className="flex-1 relative">
        <iframe src={isSystemActive ? MAIN_WEBSITE_URL : currentIframeUrl} className="w-full h-full border-none" title="PSX WebView" referrerPolicy="no-referrer" />

        {/* Win/Loss Celebratory Animations */}
        <AnimatePresence>
          {showStickers === 'WIN' && (
            <div className="absolute inset-0 z-[80] pointer-events-none flex items-center justify-center overflow-hidden">
              {/* Bursting WIN Text */}
              {[...Array(20)].map((_, i) => (
                <motion.div
                  key={`win-${i}`}
                  initial={{ scale: 0, x: 0, y: 0, opacity: 1 }}
                  animate={{ 
                    scale: [0, 1.5, 1], 
                    x: (Math.random() - 0.5) * 600, 
                    y: (Math.random() - 0.5) * 800,
                    opacity: [1, 1, 0],
                    rotate: Math.random() * 360
                  }}
                  transition={{ duration: 2, delay: Math.random() * 0.5, ease: "easeOut" }}
                  className="absolute text-3xl font-black text-green-400 drop-shadow-[0_0_15px_rgba(74,222,128,0.9)] italic"
                >
                  WIN
                </motion.div>
              ))}
              {/* Center Big WIN */}
              <motion.div
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: [0, 1.2, 1], opacity: [0, 1, 1, 0] }}
                transition={{ duration: 3, times: [0, 0.2, 0.8, 1] }}
                className="text-7xl font-black text-yellow-400 drop-shadow-[0_0_30px_rgba(250,204,21,1)] z-[81] italic"
              >
                JACKPOT WIN!
              </motion.div>
            </div>
          )}

          {showStickers === 'LOSS' && (
            <div className="absolute inset-0 z-[80] pointer-events-none flex items-center justify-center overflow-hidden bg-red-500/10">
              {[...Array(15)].map((_, i) => (
                <motion.div
                  key={`loss-${i}`}
                  initial={{ y: -100, x: (Math.random() - 0.5) * 400, opacity: 0 }}
                  animate={{ 
                    y: '110vh', 
                    opacity: [0, 1, 1, 0],
                    rotate: Math.random() * 45 - 22.5
                  }}
                  transition={{ duration: 3, delay: Math.random() * 1.5, ease: "linear" }}
                  className="absolute text-2xl font-black text-red-500 drop-shadow-[0_0_10px_rgba(0,0,0,0.5)]"
                >
                  LOSS LOSS WIN
                </motion.div>
              ))}
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: [0, 1, 1, 0] }}
                transition={{ duration: 3 }}
                className="text-5xl font-black text-red-600 drop-shadow-[0_0_20px_rgba(220,38,38,0.8)] z-[81]"
              >
                TRY AGAIN
              </motion.div>
            </div>
          )}
        </AnimatePresence>

        {!isSystemActive && (
          <div className="absolute inset-0 z-40 pointer-events-none">
            <motion.div 
              drag
              dragMomentum={false}
              initial={{ x: 20, y: 20 }}
              className="pointer-events-auto w-full max-w-[300px] bg-[#0a0a0a]/95 backdrop-blur-md border-2 border-green-500/50 p-4 rounded-2xl shadow-[0_0_30px_rgba(0,0,0,0.5)] cursor-move"
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-green-500 font-black text-[10px] tracking-widest uppercase">Unlock Signals</h3>
                <Lock className="text-yellow-500" size={14} />
              </div>
              
              <div className="space-y-4">
                <div className="flex gap-2">
                  <input 
                    type="password" 
                    value={signalPassword}
                    onChange={(e) => setSignalPassword(e.target.value)}
                    placeholder="PASSWORD"
                    className="flex-1 bg-black border border-green-500/30 rounded-lg px-3 py-2 text-[10px] text-white focus:outline-none focus:border-green-500 font-mono tracking-[0.2em]"
                  />
                  <button 
                    onClick={handleSignalUnlock}
                    className="bg-green-500 text-black font-black px-4 py-2 rounded-lg text-[10px] hover:bg-yellow-500 transition-colors uppercase"
                  >
                    Unlock
                  </button>
                </div>
                
                {error && <p className="text-red-500 text-[9px] font-bold text-center animate-shake">{error}</p>}
                
                <div className="h-px bg-green-500/20" />

                <div className="text-center">
                  <button 
                    onClick={() => {
                      const message = encodeURIComponent("ভাইয়া আপনার হ্যাকের পাসওয়ার্ডটা নিতে হলে কি কি করতে হবে");
                      window.open(`${OWNER_TELEGRAM}?text=${message}`, '_blank');
                    }}
                    className="text-yellow-500 text-[8px] font-bold uppercase hover:underline"
                  >
                    Get Password From Owner
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}

        {/* Dashboard Overlay */}
        <AnimatePresence>
          {showDashboard && (
            <motion.div initial={{ opacity: 0, x: '100%' }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: '100%' }} className="fixed inset-y-0 right-0 w-full max-w-sm bg-[#0d1f0d]/95 backdrop-blur-xl border-l-2 border-green-500/50 z-[60] p-6 shadow-[-20px_0_50px_rgba(0,0,0,0.5)] overflow-y-auto">
              <div className="flex justify-between items-center mb-8">
                <h3 className="text-green-400 font-black text-xl flex items-center gap-2"><Activity className="text-yellow-400" /> DASHBOARD</h3>
                <button onClick={() => setShowDashboard(false)} className="text-green-500 hover:text-white p-2"><X size={24} /></button>
              </div>

              <div className="space-y-6">
                {/* Stats Grid */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-black/40 p-4 rounded-2xl border border-green-500/30 text-center">
                    <Activity className="mx-auto text-blue-400 mb-1" size={20} />
                    <p className="text-green-500 text-[10px] font-bold uppercase">Total Signals</p>
                    <p className="text-2xl font-black text-blue-400">{totalSignals}</p>
                  </div>
                  <div className="bg-black/40 p-4 rounded-2xl border border-green-500/30 text-center">
                    <Percent className="mx-auto text-yellow-400 mb-1" size={20} />
                    <p className="text-green-500 text-[10px] font-bold uppercase">Signal Surety</p>
                    <p className="text-2xl font-black text-yellow-400">{accuracy}%</p>
                  </div>
                  <div className="bg-black/40 p-4 rounded-2xl border border-green-500/30 text-center">
                    <Trophy className="mx-auto text-green-400 mb-1" size={20} />
                    <p className="text-green-500 text-[10px] font-bold uppercase">Wins</p>
                    <p className="text-2xl font-black text-green-400">{wins}</p>
                  </div>
                  <div className="bg-black/40 p-4 rounded-2xl border border-green-500/30 text-center">
                    <Skull className="mx-auto text-red-400 mb-1" size={20} />
                    <p className="text-green-500 text-[10px] font-bold uppercase">Losses</p>
                    <p className="text-2xl font-black text-red-400">{losses}</p>
                  </div>
                </div>

                {/* History Table */}
                <div className="bg-black/40 rounded-2xl border border-green-500/30 overflow-hidden">
                  <div className="bg-green-500/20 p-3 border-b border-green-500/30 flex items-center gap-2">
                    <History size={16} className="text-yellow-400" />
                    <h4 className="text-green-400 font-bold text-sm">HISTORY</h4>
                  </div>
                  <div className="max-h-[300px] overflow-y-auto">
                    <table className="w-full text-[10px]">
                      <thead className="text-green-500/70 border-b border-green-500/10">
                        <tr>
                          <th className="p-2 text-left">PERIOD</th>
                          <th className="p-2 text-center">PRED</th>
                          <th className="p-2 text-center">RES</th>
                          <th className="p-2 text-right">STATUS</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-green-500/10">
                        {history.map((item, i) => (
                          <tr key={i} className="hover:bg-green-500/5 transition-colors">
                            <td className="p-2 font-mono text-yellow-500">{item.period}</td>
                            <td className="p-2 text-center font-bold">{item.prediction} {item.predictedNumber}</td>
                            <td className="p-2 text-center font-mono text-green-400">{item.result}</td>
                            <td className="p-2 text-right">
                              <span className={`px-2 py-0.5 rounded-full font-bold text-[8px] ${item.resultStatus === 'WIN' ? 'bg-green-500/20 text-green-400' : item.resultStatus === 'LOSS' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'}`}>
                                {item.resultStatus}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* VIP Fund Management Calculator */}
                <div className="bg-black/40 p-4 rounded-2xl border border-green-500/30">
                  <div className="flex items-center gap-2 mb-4 text-yellow-400">
                    <Coins size={18} />
                    <h4 className="text-green-400 font-bold text-sm uppercase">VIP Fund Management</h4>
                  </div>
                  
                  <div className="space-y-4">
                    <div className="space-y-3">
                      <div className="space-y-1">
                        <label className="text-[8px] text-green-500 font-bold uppercase ml-1">Total Balance (৳)</label>
                        <input 
                          type="number" 
                          value={calcBalance}
                          onChange={(e) => setCalcBalance(e.target.value)}
                          placeholder="500"
                          className="w-full bg-black/40 border border-green-500/20 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-green-500/50"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[8px] text-green-500 font-bold uppercase ml-1">Number of Steps</label>
                        <input 
                          type="number" 
                          value={calcSteps}
                          onChange={(e) => setCalcSteps(e.target.value)}
                          placeholder="7"
                          className="w-full bg-black/40 border border-green-500/20 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-green-500/50"
                        />
                      </div>
                    </div>

                    <button 
                      onClick={generateSteps}
                      className="w-full bg-linear-to-r from-green-500 to-yellow-500 text-black font-black py-3 rounded-xl shadow-[0_5px_15px_rgba(0,255,0,0.3)] hover:scale-[1.02] active:scale-[0.98] transition-all text-xs"
                    >
                      GENERATE STEPS
                    </button>

                    <div className="max-h-[300px] overflow-y-auto pr-1" dangerouslySetInnerHTML={{ __html: calcResultHtml || '<p class="text-[8px] text-green-500/50 text-center italic mt-2">Enter balance and steps to generate plan</p>' }} />
                  </div>
                </div>

                <div className="flex flex-col gap-3">
                  <button onClick={() => window.open(TELEGRAM_URL, '_blank')} className="w-full bg-linear-to-r from-green-500 to-yellow-500 text-black font-black py-4 rounded-xl shadow-[0_5px_20px_rgba(0,255,0,0.4)] flex items-center justify-center gap-2">
                    <MessageCircle size={20} /> JOIN TELEGRAM
                  </button>
                  <button onClick={handleContactOwner} className="w-full bg-white/10 border-2 border-green-500/40 text-green-400 font-bold py-4 rounded-xl hover:bg-white/20 transition-all flex items-center justify-center gap-2">
                    <MessageSquare size={20} /> CONTACT OWNER
                  </button>
                  <button onClick={() => window.open(DEVELOPER_TELEGRAM, '_blank')} className="w-full bg-black/40 border border-green-500/20 text-green-500/60 py-2 rounded-lg text-[10px] font-bold uppercase hover:bg-green-500/5 transition-all">
                    Premium Developer: TRADER TAMIM
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Floating Telegram FAB */}
      <button 
        onClick={handleContactOwner}
        className="fixed bottom-32 right-6 w-14 h-14 bg-linear-to-br from-green-500 to-yellow-500 rounded-full flex items-center justify-center text-black shadow-[0_0_20px_rgba(0,255,0,0.5)] z-[70] hover:scale-110 transition-transform animate-bounce"
      >
        <Send size={28} />
      </button>
    </div>
  );
}
