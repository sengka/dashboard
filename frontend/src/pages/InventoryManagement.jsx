import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { AlertTriangle, Mail, RefreshCw, X } from 'lucide-react';

const API_URL = 'http://localhost:8001';

export default function InventoryManagement() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [draftEmail, setDraftEmail] = useState("");
  const [generatingMail, setGeneratingMail] = useState(false);

  const fetchProducts = async () => {
    try {
      console.log("Fetching products...");
      const res = await axios.get(`${API_URL}/products`);
      console.log("Products data:", res.data);
      setProducts(res.data);
    } catch (error) {
      console.error("Error fetching products", error);
      alert("Ürünler yüklenirken hata oluştu.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleUpdateStock = async (id, currentStock) => {
    const newStockStr = prompt(`Mevcut Stok: ${currentStock}\nYeni stok miktarını girin:`);
    if (newStockStr === null) return;
    
    const newStock = parseFloat(newStockStr);
    if (isNaN(newStock)) {
      alert("Lütfen geçerli bir sayı girin.");
      return;
    }

    try {
      console.log(`Updating stock for product ${id} to ${newStock}...`);
      const res = await axios.patch(`${API_URL}/products/${id}/stock`, { stock_kg: newStock });
      console.log("Stock update response:", res.data);
      fetchProducts();
    } catch (error) {
      console.error("Error updating stock", error);
      alert("Stok güncellenirken hata oluştu.");
    }
  };

  const handleSendMail = async (productId) => {
    setGeneratingMail(true);
    setModalOpen(true);
    setDraftEmail("Yapay zeka e-posta taslağını hazırlıyor...");
    
    try {
      // Find the first supplier for this product
      console.log("Fetching suppliers...");
      const suppRes = await axios.get(`${API_URL}/suppliers`);
      console.log("Suppliers data:", suppRes.data);
      const supplier = suppRes.data.find(s => s.product_id === productId);
      
      if (!supplier) {
        setDraftEmail("Bu ürün için kayıtlı tedarikçi bulunamadı.");
        setGeneratingMail(false);
        return;
      }
      
      console.log(`Generating draft email for supplier ${supplier.id}...`);
      const mailRes = await axios.post(`${API_URL}/suppliers/draft-email`, { supplier_id: supplier.id });
      console.log("Draft email response:", mailRes.data);
      setDraftEmail(mailRes.data.email_body);
    } catch (error) {
      console.error("Error generating mail", error);
      setDraftEmail("E-posta taslağı oluşturulurken bir hata oluştu.");
    } finally {
      setGeneratingMail(false);
    }
  };

  const criticalCount = products.filter(p => p.stock_kg <= p.critical_threshold_kg).length;

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <div className="mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-4xl font-bold text-darkgreen mb-2">Stok Yönetimi</h1>
          <p className="text-xl text-gray-600">Ürünlerinizin güncel stok durumunu takip edin.</p>
        </div>
      </div>

      {criticalCount > 0 && (
        <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-r-lg mb-8 flex items-center shadow-sm">
          <AlertTriangle className="text-red-500 h-6 w-6 mr-3" />
          <p className="text-red-800 font-medium">
            Dikkat! <span className="font-bold">{criticalCount} ürün</span> kritik stok seviyesinin altında. Lütfen tedarik planlaması yapın.
          </p>
        </div>
      )}

      {loading ? (
        <div className="animate-pulse text-terracota">Yükleniyor...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {products.map(product => {
            const isCritical = product.stock_kg <= product.critical_threshold_kg;
            const isLow = product.stock_kg <= product.critical_threshold_kg * 1.5 && !isCritical;
            
            let statusColor = "bg-green-500";
            let statusBg = "bg-green-50";
            let statusText = "text-green-700";
            if (isCritical) {
              statusColor = "bg-red-500";
              statusBg = "bg-red-50";
              statusText = "text-red-700";
            } else if (isLow) {
              statusColor = "bg-yellow-500";
              statusBg = "bg-yellow-50";
              statusText = "text-yellow-700";
            }

            const fillPercentage = Math.min(100, Math.max(0, (product.stock_kg / (product.critical_threshold_kg * 3)) * 100));

            return (
              <div key={product.id} className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                <div className="h-48 overflow-hidden bg-gray-100 relative">
                  {product.image_url ? (
                    <img src={product.image_url} alt={product.name} className="w-full h-full object-cover transition-transform hover:scale-105" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-gray-400">Görsel Yok</div>
                  )}
                  {isCritical && (
                    <div className="absolute top-3 right-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-pulse">
                      KRİTİK
                    </div>
                  )}
                </div>
                
                <div className="p-5 flex-1 flex flex-col">
                  <h3 className="text-xl font-bold text-gray-800 mb-1">{product.name}</h3>
                  <p className="text-sm text-gray-500 mb-4 line-clamp-2" title={product.ingredients}>{product.ingredients}</p>
                  
                  <div className="mt-auto">
                    <div className="flex justify-between items-end mb-2">
                      <span className="text-sm text-gray-600">Stok: <span className="font-bold text-lg text-gray-900">{product.stock_kg} {product.unit}</span></span>
                      <span className="text-xs text-gray-400">Eşik: {product.critical_threshold_kg} {product.unit}</span>
                    </div>
                    
                    <div className="w-full bg-gray-200 rounded-full h-2.5 mb-4">
                      <div className={`h-2.5 rounded-full ${statusColor}`} style={{ width: `${fillPercentage}%` }}></div>
                    </div>
                    
                    <div className="flex gap-2">
                      <button 
                        onClick={() => handleUpdateStock(product.id, product.stock_kg)}
                        className="flex-1 bg-gray-100 hover:bg-gray-200 text-gray-800 font-medium py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
                      >
                        <RefreshCw className="h-4 w-4" /> Güncelle
                      </button>
                      
                      {isCritical && (
                        <button 
                          onClick={() => handleSendMail(product.id)}
                          className="flex-1 bg-terracota hover:bg-orange-700 text-white font-medium py-2 px-3 rounded-lg flex items-center justify-center gap-2 transition-colors text-sm"
                        >
                          <Mail className="h-4 w-4" /> Mail
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Email Modal */}
      {modalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-xl max-w-2xl w-full overflow-hidden">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h3 className="text-xl font-bold text-darkgreen flex items-center gap-2">
                <Mail className="h-5 w-5" /> Tedarikçi Mail Taslağı
              </h3>
              <button onClick={() => setModalOpen(false)} className="text-gray-400 hover:text-gray-600">
                <X className="h-6 w-6" />
              </button>
            </div>
            
            <div className="p-6">
              <div className="bg-gray-50 rounded-xl p-4 border border-gray-200 min-h-[200px] whitespace-pre-wrap font-sans text-gray-700 text-sm leading-relaxed">
                {draftEmail}
              </div>
              
              <div className="mt-6 flex justify-end gap-3">
                <button 
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-lg font-medium transition-colors"
                >
                  Kapat
                </button>
                <button 
                  onClick={() => {
                    navigator.clipboard.writeText(draftEmail);
                    alert("Kopyalandı!");
                  }}
                  disabled={generatingMail}
                  className="px-4 py-2 bg-darkgreen hover:bg-green-800 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  Panoya Kopyala
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
