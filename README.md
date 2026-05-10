# OpsFlow Dashboard

Bu proje, küçük ve orta ölçekli işletmeler için geliştirilmiş, FastAPI (Backend) ve React (Frontend) tabanlı bir operasyon yönetim sistemidir. İçerisinde yapay zeka destekli koçluk, stok yönetimi ve sipariş takibi gibi özellikler barındırır.

## Projeyi Çalıştırma Adımları

### 1. Backend (Sunucu) Kurulumu

Backend, Python ve FastAPI kullanılarak geliştirilmiştir. Çalıştırmak için şu adımları izleyin:

```bash
# Backend dizinine girin
cd backend

# Sanal ortam oluşturun (Önerilir)
python -m venv venv

# Sanal ortamı aktif edin (Windows)
.\venv\Scripts\activate

# Bağımlılıkları yükleyin
pip install -r requirements.txt

# Veritabanını oluşturun ve örnek verileri yükleyin
python seed.py

# Sunucuyu başlatın
python main.py
```

Backend sunucusu şu adreste çalışacaktır: `http://localhost:8000`

### 2. Frontend (Arayüz) Kurulumu

Frontend, React ve Vite kullanılarak geliştirilmiştir. Çalıştırmak için şu adımları izleyin:

```bash
# Frontend dizinine girin
cd frontend

# Paketleri yükleyin
npm install

# Geliştirme sunucusunu başlatın
npm run dev
```

Frontend arayüzü şu adreste çalışacaktır: `http://localhost:5173`

## Kullanılan Teknolojiler

- **Backend:** FastAPI, SQLite, SQLAlchemy, Google Gemini AI (Agentic Workflows)
- **Frontend:** React, Vite, Tailwind CSS, Lucide Icons

## Lisans
Bu proje geliştirme aşamasındadır.
