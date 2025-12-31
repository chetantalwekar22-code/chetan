
import React, { useState, useEffect } from 'react';
import { Page, CropScan, WeatherData, Language, translations } from './types';
import Dashboard from './pages/Dashboard';
import Scanner from './pages/Scanner';
import History from './pages/History';
import Forum from './pages/Forum';
import MandiRates from './pages/MandiRates';
import Navbar from './components/Navbar';

const App: React.FC = () => {
  const [language, setLanguage] = useState<Language | null>(null);
  const [currentPage, setCurrentPage] = useState<Page>(Page.DASHBOARD);
  const [history, setHistory] = useState<CropScan[]>([]);
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [location, setLocation] = useState<{lat: number, lng: number} | null>(null);

  useEffect(() => {
    const savedLang = localStorage.getItem('ff_lang');
    if (savedLang) setLanguage(savedLang as Language);

    const savedHistory = localStorage.getItem('ff_history');
    if (savedHistory) setHistory(JSON.parse(savedHistory));

    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition((pos) => {
        setLocation({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setWeather({
          temp: 28,
          condition: 'Partly Cloudy',
          humidity: 65,
          description: 'Mild weather, suitable for field work.'
        });
      });
    }
  }, []);

  const handleLangSelect = (lang: Language) => {
    setLanguage(lang);
    localStorage.setItem('ff_lang', lang);
  };

  useEffect(() => {
    localStorage.setItem('ff_history', JSON.stringify(history));
  }, [history]);

  if (!language) {
    return (
      <div className="min-h-screen bg-green-800 flex flex-col items-center justify-center p-6 text-white">
        <div className="w-24 h-24 bg-white/20 rounded-full flex items-center justify-center mb-6">
          <svg className="w-14 h-14 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
          </svg>
        </div>
        <h1 className="text-4xl font-bold mb-2">Farmers Friend</h1>
        <p className="text-green-200 mb-8">आपका सच्चा साथी | Your True Companion</p>
        
        <div className="grid grid-cols-2 gap-3 w-full max-w-md">
          {Object.values(Language).map((l) => (
            <button 
              key={l}
              onClick={() => handleLangSelect(l as Language)} 
              className="bg-white/10 hover:bg-white/20 py-5 rounded-2xl border border-white/20 transition-all font-bold text-lg"
            >
              {l === Language.HINDI ? 'हिन्दी' : l === Language.MARATHI ? 'मराठी' : l === Language.TELUGU ? 'తెలుగు' : l === Language.TAMIL ? 'தமிழ்' : l === Language.KANNADA ? 'ಕನ್ನಡ' : 'English'}
            </button>
          ))}
        </div>
      </div>
    );
  }

  const addScan = (scan: CropScan) => setHistory(prev => [scan, ...prev]);

  const renderPage = () => {
    switch (currentPage) {
      case Page.DASHBOARD: return <Dashboard weather={weather} navigate={setCurrentPage} history={history} language={language} />;
      case Page.SCANNER: return <Scanner addScan={addScan} location={location} language={language} />;
      case Page.HISTORY: return <History history={history} />;
      case Page.FORUM: return <Forum language={language} />;
      case Page.MANDI: return <MandiRates location={location} language={language} />;
      default: return <Dashboard weather={weather} navigate={setCurrentPage} history={history} language={language} />;
    }
  };

  return (
    <div className="min-h-screen flex flex-col md:flex-row bg-slate-50">
      <Navbar current={currentPage} setPage={setCurrentPage} language={language} resetLang={() => setLanguage(null)} />
      <main className="flex-1 overflow-y-auto pb-20 md:pb-0">
        <div className="max-w-4xl mx-auto px-4 py-6">
          {renderPage()}
        </div>
      </main>
    </div>
  );
};

export default App;
