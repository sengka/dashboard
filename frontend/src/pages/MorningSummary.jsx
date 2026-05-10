import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { PackageSearch, Clock, Truck, CheckCircle, Sparkles } from 'lucide-react';

const API_URL = 'http://localhost:8001';

export default function MorningSummary() {
  const [summary, setSummary] = useState(null);
  const [orders, setOrders] = useState([]);
  const [aiSummary, setAiSummary] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        console.log("Fetching Morning Summary data...");
        const [summaryRes, ordersRes, aiRes] = await Promise.all([
          axios.get(`${API_URL}/orders/summary`),
          axios.get(`${API_URL}/orders/today`),
          axios.post(`${API_URL}/ai/morning-summary`)
        ]);
        console.log("Summary data:", summaryRes.data);
        console.log("Orders data:", ordersRes.data);
        console.log("AI Summary data:", aiRes.data);
        
        setSummary(summaryRes.data);
        setOrders(ordersRes.data);
        setAiSummary(aiRes.data.summary);
      } catch (error) {
        console.error("Error fetching data:", error);
        setError("Veri yüklenemedi");
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) return <div className="p-8 animate-pulse text-terracota">Yükleniyor...</div>;
  if (error) return <div className="p-8 text-red-500 font-bold">{error}</div>;

  const preparingOrders = orders.filter(o => o.status === 'preparing' || o.status === 'pending');
  const deliveringOrders = orders.filter(o => o.status === 'shipped' || o.status === 'delivered');

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8">
        <h1 className="text-4xl font-bold text-darkgreen mb-2">Günaydın! ☀️</h1>
        <p className="text-xl text-gray-600">Bugün {summary?.total} siparişiniz var.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-10">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-500 font-medium">Toplam</span>
            <PackageSearch className="text-terracota h-6 w-6" />
          </div>
          <span className="text-3xl font-bold text-gray-800">{summary?.total}</span>
        </div>
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-500 font-medium">Bekleyen</span>
            <Clock className="text-orange-500 h-6 w-6" />
          </div>
          <span className="text-3xl font-bold text-gray-800">{summary?.pending}</span>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-500 font-medium">Hazırlanacak</span>
            <CheckCircle className="text-blue-500 h-6 w-6" />
          </div>
          <span className="text-3xl font-bold text-gray-800">{summary?.preparing}</span>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <span className="text-gray-500 font-medium">Teslim Edilecek</span>
            <Truck className="text-green-500 h-6 w-6" />
          </div>
          <span className="text-3xl font-bold text-gray-800">{summary?.shipped + summary?.delivered}</span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-10">
        {/* Depo Sorumlusu Listesi */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-orange-50 px-6 py-4 border-b border-orange-100">
            <h3 className="text-lg font-bold text-orange-800">📦 Depo Sorumlusu İçin - Hazırlanacaklar</h3>
          </div>
          <ul className="divide-y divide-gray-100 p-2">
            {preparingOrders.map(order => (
              <li key={order.id} className="p-4 flex items-center justify-between hover:bg-gray-50 rounded-lg transition-colors">
                <div>
                  <p className="font-semibold text-gray-800">{order.product.name}</p>
                  <p className="text-sm text-gray-500">{order.customer_name}</p>
                </div>
                <div className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full font-bold text-sm">
                  {order.quantity_kg} {order.product.unit}
                </div>
              </li>
            ))}
            {preparingOrders.length === 0 && <li className="p-4 text-gray-500 text-center">Hazırlanacak sipariş yok.</li>}
          </ul>
        </div>

        {/* Kargo Görevlisi Listesi */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
          <div className="bg-green-50 px-6 py-4 border-b border-green-100">
            <h3 className="text-lg font-bold text-green-800">🚚 Kargo Görevlisi İçin - Teslim Edilecekler</h3>
          </div>
          <ul className="divide-y divide-gray-100 p-2">
            {deliveringOrders.map(order => (
              <li key={order.id} className="p-4 hover:bg-gray-50 rounded-lg transition-colors">
                <div className="flex justify-between items-start mb-1">
                  <p className="font-semibold text-gray-800">{order.customer_name}</p>
                  <span className="text-sm font-medium text-gray-500">{order.customer_phone}</span>
                </div>
                <p className="text-sm text-gray-600">Ürün: {order.product.name} ({order.quantity_kg} {order.product.unit})</p>
              </li>
            ))}
            {deliveringOrders.length === 0 && <li className="p-4 text-gray-500 text-center">Teslim edilecek sipariş yok.</li>}
          </ul>
        </div>
      </div>

      {/* AI Summary Box */}
      <div className="bg-gradient-to-br from-terracota/10 to-orange-50 rounded-2xl p-8 border border-terracota/20 relative shadow-sm">
        <div className="absolute -top-4 -left-4 bg-terracota text-white p-3 rounded-2xl shadow-lg">
          <Sparkles className="h-6 w-6" />
        </div>
        <h3 className="text-xl font-bold text-darkgreen mb-4 ml-4">Günlük AI Özeti</h3>
        <p className="text-lg text-gray-700 italic leading-relaxed ml-4">
          "{aiSummary}"
        </p>
      </div>
    </div>
  );
}
