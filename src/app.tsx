import React, { useEffect, useState } from 'react';
import './index.css';
import { Minus, X, Pin, PinOff } from 'lucide-react';

// 1. Definimos los tipos para que TS no moleste con window.api
declare global {
  interface Window {
    api: {
      getRates: () => Promise<any>;
      minimize: () => void;
      close: () => void;
      setAlwaysOnTop: (isAlwaysOnTop: boolean) => void;
    };
  }
}

interface Rates {
  dolar: number;
  euro: number;
  binance: number;
  time: string;
}

export default function App() {
  const [rates, setRates] = useState<Rates | null>(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'tasas' | 'calculadora'>('tasas');
  const [isPinned, setIsPinned] = useState(true);
  
  // Estados de calculadora
  const [montoInput, setMontoInput] = useState<string>('');
  const [direccion, setDireccion] = useState<'ves_to_divisa' | 'divisa_to_ves'>('ves_to_divisa');
  const [calcResult, setCalcResult] = useState<{[key: string]: string}>({});

  const fetchAll = async () => {
    setLoading(true);
    try {
      const data = await window.api.getRates();
      if (!data.error) setRates(data);
    } catch (e) { console.error(e); }
    setLoading(false);
  };

  useEffect(() => { fetchAll(); }, []);

  // Lógica de cálculo
  useEffect(() => {
    if (!rates || !montoInput) { setCalcResult({}); return; }
    const val = parseFloat(montoInput);
    if (isNaN(val) || val <= 0) { setCalcResult({}); return; }

    if (direccion === 'ves_to_divisa') {
      setCalcResult({
        euro: (val / rates.euro).toFixed(2),
        dolar: (val / rates.dolar).toFixed(2),
        binance: (val / rates.binance).toFixed(2),
      });
    } else {
      setCalcResult({
        euro: (val * rates.euro).toFixed(2),
        dolar: (val * rates.dolar).toFixed(2),
        binance: (val * rates.binance).toFixed(2),
      });
    }
  }, [montoInput, direccion, rates]);

    const togglePin = () => {
        const newState = !isPinned;
        setIsPinned(newState);
        // Le enviamos al proceso principal la orden de quedarse arriba
        window.api.setAlwaysOnTop(newState);
    };

  return (
    <div className="w-[350px] h-[480px] bg-white text-black font-sans overflow-hidden rounded-2xl border border-gray-200 shadow-2xl flex flex-col antialiased relative">
      
      {/* CONTROLES SUPERIORES */}
      <div className="absolute top-3 right-3 flex gap-2 z-50">
        <button onClick={togglePin} className={`p-1.5 rounded-full transition-colors ${isPinned ? 'bg-blue-100 text-blue-600' : 'bg-gray-100 text-gray-400'}`}>
          {isPinned ? <Pin size={14} /> : <PinOff size={14} />}
        </button>
        <button onClick={() => window.api.minimize()} className="p-1.5 bg-gray-100 text-gray-400 hover:bg-gray-200 rounded-full transition-colors">
          <Minus size={14} />
        </button>
        <button onClick={() => window.api.close()} className="p-1.5 bg-gray-100 text-gray-400 hover:bg-red-100 hover:text-red-600 rounded-full transition-colors">
          <X size={14} />
        </button>
      </div>

      {/* HEADER */}
      <div className="flex flex-col items-center pt-8 pb-3">
        <div className="flex items-center gap-3">
          <img src="./assets/icon.png" className="w-12 h-12" alt="Logo" />
          <h1 className="text-3xl font-extrabold tracking-tighter uppercase">Tasa del Día</h1>
        </div>
        <p className="text-[11px] text-gray-500 font-medium italic">Ventas Tornillos el Capitán</p>
      </div>

      {/* TABS */}
      <div className="flex px-8 gap-1 mb-4">
        <TabButton label="TASAS" active={activeTab === 'tasas'} onClick={() => setActiveTab('tasas')} />
        <TabButton label="CALCULADORA" active={activeTab === 'calculadora'} onClick={() => setActiveTab('calculadora')} />
      </div>

      {/* CONTENIDO */}
      <div className="flex-1 px-8 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center h-40 animate-pulse text-gray-400">Actualizando datos...</div>
        ) : (
          <>
            {activeTab === 'calculadora' && (
              <div className="space-y-2 animate-in slide-in-from-top-2 duration-300">
                <select 
                  className="w-full bg-gray-100 border border-gray-300 rounded p-2 text-[10px] font-bold text-blue-700 outline-none uppercase"
                  value={direccion}
                  onChange={(e) => setDireccion(e.target.value as any)}
                >
                  <option value="ves_to_divisa">VES ➔ DIVISAS (Bs a $)</option>
                  <option value="divisa_to_ves">DIVISAS ➔ VES ($ a Bs)</option>
                </select>
                <input 
                  type="number" 
                  placeholder={direccion === 'ves_to_divisa' ? "Monto en Bolívares" : "Monto en Divisas"}
                  value={montoInput}
                  onChange={(e) => setMontoInput(e.target.value)}
                  className="w-full bg-blue-50 border border-blue-200 rounded p-2 text-sm font-bold text-blue-900 outline-none text-center"
                />
              </div>
            )}

            <div className="space-y-2.5">
              <RateRow label="BCV EURO" value={rates?.euro} calc={calcResult.euro} prefix={direccion === 'ves_to_divisa' ? '€' : 'Bs.'} />
              <RateRow label="BCV DÓLAR" value={rates?.dolar} calc={calcResult.dolar} prefix={direccion === 'ves_to_divisa' ? '$' : 'Bs.'} />
              <RateRow label="BINANCE" value={rates?.binance} calc={calcResult.binance} prefix={direccion === 'ves_to_divisa' ? 'USDT' : 'Bs.'} />
            </div>

            <button onClick={fetchAll} className="w-full bg-[#2563eb] text-white text-[11px] font-bold py-2.5 rounded uppercase tracking-wider active:scale-95 transition-transform">
              Actualizar Tasas
            </button>
            <p className="text-[10px] text-center text-gray-400 mt-2">Última actualización: {rates?.time}</p>
          </>
        )}
      </div>
    </div>
  );
}

// Componentes pequeños para mantener el orden
function TabButton({ label, active, onClick }: any) {
  return (
    <button onClick={onClick} className={`flex-1 py-1.5 text-[10px] font-bold rounded transition-all uppercase ${active ? 'bg-[#2563eb] text-white shadow-md' : 'bg-white text-[#2563eb] border border-gray-200'}`}>
      {label}
    </button>
  );
}

function RateRow({ label, value, calc, prefix }: any) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded p-3 flex items-center justify-between transition-all hover:bg-gray-100">
      <span className="text-xs font-bold text-gray-600">{label}</span>
      <div className="text-right">
        <div className="text-sm font-extrabold">Bs. {value?.toFixed(2).replace('.', ',')}</div>
        {calc && (
          <div className="text-[12px] font-black text-blue-600 animate-in zoom-in-95">= {prefix} {calc.replace('.', ',')}</div>
        )}
      </div>
    </div>
  );
}