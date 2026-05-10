import os
from dotenv import load_dotenv
import google.generativeai as genai

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")

if not GEMINI_API_KEY or GEMINI_API_KEY.strip() == "":
    print("UYARI: .env dosyasında geçerli bir GEMINI_API_KEY bulunamadı. Yapay zeka özellikleri mock veri döndürecektir.")
    model = None
else:
    genai.configure(api_key=GEMINI_API_KEY)
    model = genai.GenerativeModel('gemini-1.5-flash')

def generate_morning_summary(data_str: str) -> str:
    prompt = f"""
    Sen, küçük bir doğal gıda üreticisi için çalışan samimi, destekleyici bir depo/üretim yöneticisisin.
    İşletme sahibi için bir sabah özeti yazıyorsun.
    Aşağıdaki verilere bakarak, bugünün siparişlerini, hazırlanacakları ve kritik stokları özetleyen,
    moral verici ve Türkçe bir sabah özeti hazırla. (Sadece metni ver, başlık veya markdown kullanma, samimi bir dil kullan).
    Veriler:
    {data_str}
    """
    if not model:
        return "Merhaba! (Mock Veri) Bugünün siparişlerini hazırlamak için harika bir gün. Kritik stoktaki ürünleri kontrol etmeyi unutma!"
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Gemini API hatası: {e}")
        return "Merhaba! (Mock Veri) Bugünün siparişlerini hazırlamak için harika bir gün. Kritik stoktaki ürünleri kontrol etmeyi unutma!"

def generate_supplier_email(supplier_name: str, product_name: str, current_stock: float, predicted_need: float) -> str:
    prompt = f"""
    İşletmemiz {product_name} ürününde kritik stok seviyesine yaklaştı. Mevcut stok: {current_stock} kg.
    Önümüzdeki hafta yaklaşık {predicted_need} kg daha ihtiyacımız olacak.
    Tedarikçimiz '{supplier_name}' için Türkçe, profesyonel ama sıcak bir e-posta taslağı oluştur.
    E-postayı 'Sayın {supplier_name},' diye başlat ve 'Saygılarımla, OpsFlow' diye bitir. Konu kısmı ekleme, sadece gövdeyi ver.
    """
    if not model:
        return f"Sayın {supplier_name},\n\nİşletmemiz {product_name} ürününde kritik stok seviyesine yaklaştı. Önümüzdeki hafta {predicted_need} kg daha ihtiyacımız olacak.\n\nSaygılarımla,\nOpsFlow"
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Gemini API hatası: {e}")
        return f"Sayın {supplier_name},\n\nİşletmemiz {product_name} ürününde kritik stok seviyesine yaklaştı. Önümüzdeki hafta {predicted_need} kg daha ihtiyacımız olacak.\n\nSaygılarımla,\nOpsFlow"

def generate_proactive_coach_advice(data_str: str) -> str:
    prompt = f"""
    Sen, küçük bir doğal gıda üreticisi (KOBİ) için çalışan bir AI İşletme Koçusun.
    İşletme sahibine, son satış verileri ve stok durumuna göre proaktif, somut ve Türkçe önerilerde bulunacaksın.
    TL bazında somut kazanç/kayıp risklerini de (ürünlerin fiyatlarına bakarak) tahmin et ve belirt.
    Lütfen 3-4 maddelik, net, aksiyon odaklı bir liste ver (Örn: "İncir Reçeli stoğun 3 güne biter, tedarikçini ara", "Zeytinyağlı Sabun kritik eşikte, bu hafta 127 TL gelir kaybı riski var").
    Veriler:
    {data_str}
    """
    if not model:
        return "1. (Mock Veri) İncir Reçeli stoğu kritik seviyede, tedarikçini ara.\n2. (Mock Veri) Yeni siparişlere öncelik ver."
    try:
        response = model.generate_content(prompt)
        return response.text
    except Exception as e:
        print(f"Gemini API hatası: {e}")
        return "1. (Mock Veri) İncir Reçeli stoğu kritik seviyede, tedarikçini ara.\n2. (Mock Veri) Yeni siparişlere öncelik ver."
