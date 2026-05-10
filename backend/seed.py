import random
from datetime import datetime, timedelta
from database import SessionLocal, engine, Base
from models import Product, Order, Supplier, StockHistory

# Drop all tables first to ensure fresh data
Base.metadata.drop_all(bind=engine)
# Create tables
Base.metadata.create_all(bind=engine)

db = SessionLocal()

def seed_data():

    print("Seeding products...")
    products_data = [
        {"name": "Çilek Reçeli", "ingredients": "Çilek, şeker, limon", "stock_kg": 45, "critical_threshold_kg": 20, "price_per_kg": 180, "image_url": "https://images.unsplash.com/photo-1528821128474-27f963b062bf?w=500&q=80"},
        {"name": "İncir Reçeli", "ingredients": "İncir, şeker, ceviz", "stock_kg": 18, "critical_threshold_kg": 15, "price_per_kg": 220, "image_url": "https://images.unsplash.com/photo-1601000695020-f56550fb8b7c?w=500&q=80"},
        {"name": "Kayısı Reçeli", "ingredients": "Kayısı, şeker", "stock_kg": 60, "critical_threshold_kg": 25, "price_per_kg": 160, "image_url": "https://images.unsplash.com/photo-1596700072044-8ceb1cf14a1c?w=500&q=80"},
        {"name": "Zeytinyağlı Sabun", "ingredients": "Zeytinyağı, kostik, lavanta yağı", "stock_kg": 12, "critical_threshold_kg": 20, "price_per_kg": 300, "unit": "adet", "image_url": "https://images.unsplash.com/photo-1600857062241-98e5dba7f214?w=500&q=80"},
        {"name": "Bitki Çayı Karışımı", "ingredients": "Ihlamur, nane, kuşburnu, ada çayı", "stock_kg": 8, "critical_threshold_kg": 10, "price_per_kg": 400, "image_url": "https://images.unsplash.com/photo-1556679343-c7306c1976bc?w=500&q=80"},
        {"name": "Kurutulmuş Domates", "ingredients": "Domates, tuz, zeytinyağı, kekik", "stock_kg": 30, "critical_threshold_kg": 15, "price_per_kg": 250, "image_url": "https://images.unsplash.com/photo-1590240974577-ab60cb3c2025?w=500&q=80"},
        {"name": "Ev Yapımı Erişte", "ingredients": "Un, yumurta, tuz", "stock_kg": 55, "critical_threshold_kg": 20, "price_per_kg": 120, "image_url": "https://images.unsplash.com/photo-1551221805-4f369ee67142?w=500&q=80"},
        {"name": "Pestil", "ingredients": "Üzüm, ceviz, nişasta", "stock_kg": 22, "critical_threshold_kg": 10, "price_per_kg": 350, "image_url": "https://images.unsplash.com/photo-1628795551381-8051752b12eb?w=500&q=80"},
        {"name": "Organik Bal", "ingredients": "Ham bal, bal peteği", "stock_kg": 9, "critical_threshold_kg": 10, "price_per_kg": 600, "image_url": "https://images.unsplash.com/photo-1587049352847-4d45d2e071c7?w=500&q=80"},
        {"name": "Sumak Ekşisi", "ingredients": "Sumak, su, tuz", "stock_kg": 40, "critical_threshold_kg": 15, "price_per_kg": 140, "image_url": "https://images.unsplash.com/photo-1596647265930-b3b38153cfc5?w=500&q=80"},
    ]
    
    db_products = []
    for p in products_data:
        product = Product(**p)
        db.add(product)
        db_products.append(product)
    db.commit()

    print("Seeding suppliers...")
    supplier_names = ["Anadolu Tarım", "Ege Organik", "Doğa Ana", "Köyden Taze", "Arı Çiftliği"]
    for product in db_products:
        supp_name = random.choice(supplier_names)
        supplier = Supplier(
            name=supp_name,
            email=f"{supp_name.lower().replace(' ', '')}@example.com",
            product_id=product.id,
            price_per_unit=product.price_per_kg * 0.6, # Supplier price is cheaper
            lead_time_days=random.randint(2, 7)
        )
        db.add(supplier)
    db.commit()

    print("Seeding orders...")
    statuses = ["pending", "preparing", "shipped", "delivered"]
    now = datetime.now()
    names = ["Ahmet Yılmaz", "Ayşe Kaya", "Fatma Demir", "Mehmet Çelik", "Zeynep Şahin", "Ali Öztürk"]
    
    # 8 orders for TODAY
    for i in range(8):
        product = random.choice(db_products)
        created_at = now - timedelta(hours=random.randint(0, 12), minutes=random.randint(0, 59))
        delivery_date = created_at + timedelta(days=random.randint(1, 3))
        # Ensure a mix of statuses for today
        status = ["pending", "preparing", "shipped"][i % 3] 
        order = Order(
            customer_name=random.choice(names),
            customer_phone=f"0555{random.randint(100000, 999999)}",
            product_id=product.id,
            quantity_kg=round(random.uniform(1.0, 5.0), 1),
            status=status,
            created_at=created_at,
            delivery_date=delivery_date
        )
        db.add(order)
        
    # Past orders
    for i in range(22):
        product = random.choice(db_products)
        created_at = now - timedelta(days=random.randint(1, 6), hours=random.randint(0, 23))
        delivery_date = created_at + timedelta(days=random.randint(1, 3))
        order = Order(
            customer_name=random.choice(names),
            customer_phone=f"0555{random.randint(100000, 999999)}",
            product_id=product.id,
            quantity_kg=round(random.uniform(1.0, 5.0), 1),
            status=random.choice(statuses),
            created_at=created_at,
            delivery_date=delivery_date
        )
        db.add(order)
    db.commit()

    print("Seeding stock history...")
    reasons = ["Satış", "Üretim", "İade", "Zayiat"]
    for i in range(50):
        product = random.choice(db_products)
        is_production = random.random() > 0.7
        change = round(random.uniform(5.0, 20.0), 1) if is_production else round(random.uniform(-1.0, -5.0), 1)
        reason = "Üretim" if change > 0 else random.choice(["Satış", "Satış", "Zayiat"])
        history = StockHistory(
            product_id=product.id,
            change_amount=change,
            reason=reason,
            created_at=now - timedelta(days=random.randint(0, 30))
        )
        db.add(history)
    db.commit()
    print("Database seeded successfully.")

if __name__ == "__main__":
    seed_data()
