import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Lightbulb, TrendingUp, Calendar, AlertCircle } from 'lucide-react';

const API_URL = 'http://localhost:8001';

export default function AICoach() {
  const [salesTrend, setSalesTrend] = useState([]);
  const [predictions, setPredictions] = useState([]);
  const [aiAdvice, setAiAdvice] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        console.log("Fetching AI Coach analytics...");
        const [trendRes, predRes, coachRes] = await Promise.all([
          axios.get(`${API_URL}/analytics/sales-trend`),
          axios.get(`${API_URL}/analytics/predictions`),
          axios.post(`${API_URL}/ai/coach`)
        ]);
        console.log("Sales trend data:", trendRes.data);
        console.log("Predictions data:", predRes.data);
        console.log("AI Coach advice:", coachRes.data);
        
        setSalesTrend(trendRes.data);
        setPredictions(predRes.data);
        setAiAdvice(coachRes.data.advice || coachRes.data);
      } catch (error) {
        console.error("Error fetching analytics", error);
        setError("Veri yüklenemedi");
      } finally {
        setLoading(false);
      }
    };
    
    fetchAnalytics();
  }, []);

  if (loading) return <div className="p-8 animate-pulse text-terracota">Yükleniyor...</div>;
  if (error) return <div className="p-8 text-red-500 font-bold">{error}</div>;

  // Sadece en çok satan 3 ürünü grafikte gösterelim (mock veri olduğu için karışmasın)
  const topProducts = ["Çilek Reçeli", "Zeytinyağlı Sabun", "Ev Yapımı Erişte"];

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 flex items-center gap-3">
        <Lightbulb className="text-terracota h-10 w-10" />
        <div>
          <h1 className="text-4xl font-bold text-darkgreen mb-1">AI Koç</h1>
          <p className="text-xl text-gray-600">İşletmeniz için akıllı tahminler ve proaktif öneriler.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
        {/* Satış Trendi Grafiği */}
        <div className="lg:col-span-2 bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp className="text-blue-500 h-5 w-5" /> Son 7 Günlük Satış Trendi (kg/adet)
            </h3>
          </div>
          <div className="h-80 w-full">
            {(!salesTrend || salesTrend.length === 0) ? (
              <div className="flex items-center justify-center h-full text-gray-500 italic">Veri yüklenemedi</div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesTrend}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f0f0f0" />
                  <XAxis dataKey="date" tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} />
                  <YAxis tick={{fontSize: 12, fill: '#888'}} axisLine={false} tickLine={false} />
                  <Tooltip 
                    contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} 
                  />
                  <Legend iconType="circle" wrapperStyle={{fontSize: '12px', paddingTop: '20px'}} />
                  {topProducts.map((product, idx) => (
                    <Line 
                      key={product}
                      type="monotone" 
                      dataKey={product} 
                      stroke={['#C4704F', '#3D6B4F', '#f59e0b'][idx]} 
                      strokeWidth={3}
                      dot={{r: 4, strokeWidth: 2}}
                      activeDot={{r: 6}}
                    />
                  ))}
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>

        {/* Tahminler Kartları */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 overflow-y-auto max-h-[420px]">
          <h3 className="text-lg font-bold text-gray-800 flex items-center gap-2 mb-4">
            <Calendar className="text-purple-500 h-5 w-5" /> Stok Bitiş Tahminleri
          </h3>
          <div className="space-y-4">
            {(!predictions || predictions.length === 0) ? (
               <div className="text-gray-500 italic p-4 text-center">Veri yüklenemedi</div>
            ) : (
              predictions.sort((a, b) => {
                if (typeof a.days_until_empty !== 'number') return 1;
                if (typeof b.days_until_empty !== 'number') return -1;
                return a.days_until_empty - b.days_until_empty;
              }).map((pred, idx) => (
                <div key={idx} className="p-4 rounded-xl border border-gray-100 bg-gray-50 flex flex-col gap-2">
                  <div className="flex justify-between font-bold text-gray-800">
                    <span>{pred.product_name}</span>
                    <span className={typeof pred.days_until_empty === 'number' && pred.days_until_empty < 5 ? 'text-red-500' : 'text-gray-600'}>
                      {typeof pred.days_until_empty === 'number' ? `${pred.days_until_empty} gün` : '-'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm text-gray-500">
                    <span>Mevcut: {pred.current_stock}</span>
                    <span>Günlük Ort: {pred.avg_daily_sales}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* AI Proaktif Öneriler */}
      <div className="bg-gradient-to-r from-darkgreen to-green-800 rounded-2xl p-8 shadow-md text-white relative overflow-hidden">
        <div className="absolute -right-10 -top-10 opacity-10">
          <Lightbulb className="h-64 w-64" />
        </div>
        <div className="relative z-10">
          <h3 className="text-2xl font-bold mb-6 flex items-center gap-3">
            <Sparkles className="text-yellow-400 h-6 w-6" /> OpsFlow AI Proaktif Öneriler
          </h3>
          <div className="bg-white/10 p-6 rounded-xl border border-white/20 backdrop-blur-sm">
            {/* The AI returns markdown list usually, we'll render it pre-wrap for now, but a simple line-split parser can make it prettier */}
            <ul className="space-y-4 text-lg">
              {aiAdvice.split('\n').filter(line => line.trim() !== '').map((line, idx) => {
                const cleanLine = line.replace(/^[\*\-\d\.\s]+/, ''); // remove bullet points
                if(!cleanLine) return null;
                return (
                  <li key={idx} className="flex items-start gap-3">
                    <AlertCircle className="h-6 w-6 text-yellow-400 shrink-0 mt-0.5" />
                    <span className="leading-relaxed">{cleanLine}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}

// Dummy Sparkles icon if not imported
const Sparkles = ({ className }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path>
  </svg>
)
