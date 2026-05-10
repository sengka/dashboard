from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date, datetime, timedelta
import json

import models
from database import get_db
from gemini_service import generate_morning_summary, generate_proactive_coach_advice

router = APIRouter(
    prefix="",
    tags=["analytics"]
)

@router.get("/analytics/sales-trend")
def get_sales_trend(db: Session = Depends(get_db)):
    # Calculate sales trend for the last 7 days
    today = datetime.utcnow()
    seven_days_ago = today - timedelta(days=7)
    
    # Get all delivered or shipped orders in the last 7 days
    orders = db.query(models.Order).filter(models.Order.created_at >= seven_days_ago).all()
    
    trend_data = []
    # Group by date and product
    # For a real app, this should be done with SQL GROUP BY, but this works for mock data
    
    # Generate an array of the last 7 days
    days = [(today - timedelta(days=i)).strftime("%Y-%m-%d") for i in range(6, -1, -1)]
    
    products = db.query(models.Product).all()
    product_names = [p.name for p in products]
    
    for day in days:
        day_data = {"date": day}
        for p in products:
            day_data[p.name] = 0
            
        trend_data.append(day_data)
        
    for order in orders:
        order_date = order.created_at.strftime("%Y-%m-%d")
        for item in trend_data:
            if item["date"] == order_date:
                item[order.product.name] += order.quantity_kg
                
    return trend_data

@router.get("/analytics/predictions")
def get_predictions(db: Session = Depends(get_db)):
    # Simple prediction: average daily sales over last 7 days
    today = datetime.utcnow()
    seven_days_ago = today - timedelta(days=7)
    
    products = db.query(models.Product).all()
    predictions = []
    
    for product in products:
        recent_orders = db.query(models.Order).filter(
            models.Order.product_id == product.id,
            models.Order.created_at >= seven_days_ago
        ).all()
        
        total_sold = sum(o.quantity_kg for o in recent_orders)
        avg_daily = total_sold / 7 if total_sold > 0 else 0
        
        days_left = -1
        if avg_daily > 0:
            days_left = round(product.stock_kg / avg_daily)
            
        predictions.append({
            "product_name": product.name,
            "current_stock": product.stock_kg,
            "avg_daily_sales": round(avg_daily, 2),
            "days_until_empty": days_left if days_left >= 0 else "Bilinmiyor (Satış yok)"
        })
        
    return predictions

@router.post("/ai/morning-summary")
def get_morning_summary(db: Session = Depends(get_db)):
    today = date.today()
    orders = db.query(models.Order).all()
    today_orders = [o for o in orders if o.created_at.date() == today]
    
    products = db.query(models.Product).all()
    critical_products = [p for p in products if p.stock_kg <= p.critical_threshold_kg]
    
    data = {
        "bugunku_siparis_sayisi": len(today_orders),
        "bekleyen_siparisler": sum(1 for o in today_orders if o.status == "pending"),
        "hazirlanacaklar": sum(1 for o in today_orders if o.status == "preparing"),
        "kritik_stoktaki_urunler": [{"isim": p.name, "stok": p.stock_kg} for p in critical_products]
    }
    
    try:
        summary = generate_morning_summary(json.dumps(data, ensure_ascii=False))
        return {"summary": summary}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.post("/ai/coach")
def get_coach_advice(db: Session = Depends(get_db)):
    products = db.query(models.Product).all()
    
    # Gather data
    product_data = []
    for p in products:
        product_data.append({
            "isim": p.name,
            "stok_kg": p.stock_kg,
            "kritik_esik_kg": p.critical_threshold_kg,
            "fiyat_tl": p.price_per_kg
        })
        
    try:
        advice = generate_proactive_coach_advice(json.dumps(product_data, ensure_ascii=False))
        return {"advice": advice}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
