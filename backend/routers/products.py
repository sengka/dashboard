from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

import models, schemas
from database import get_db

router = APIRouter(
    prefix="/products",
    tags=["products"]
)

@router.get("/", response_model=List[schemas.Product])
def get_products(db: Session = Depends(get_db)):
    return db.query(models.Product).all()

@router.get("/critical", response_model=List[schemas.Product])
def get_critical_products(db: Session = Depends(get_db)):
    products = db.query(models.Product).all()
    return [p for p in products if p.stock_kg <= p.critical_threshold_kg]

@router.patch("/{product_id}/stock", response_model=schemas.Product)
def update_product_stock(product_id: int, stock_update: schemas.ProductUpdate, db: Session = Depends(get_db)):
    product = db.query(models.Product).filter(models.Product.id == product_id).first()
    if not product:
        raise HTTPException(status_code=404, detail="Product not found")
    
    old_stock = product.stock_kg
    new_stock = stock_update.stock_kg
    change = new_stock - old_stock
    
    product.stock_kg = new_stock
    
    # Add stock history
    reason = "Manuel Güncelleme"
    if change > 0:
        reason = "Üretim Eklemesi"
    elif change < 0:
        reason = "Manuel Düşüm"
        
    history = models.StockHistory(
        product_id=product.id,
        change_amount=change,
        reason=reason
    )
    db.add(history)
    db.commit()
    db.refresh(product)
    
    return product

@router.get("/{product_id}/history", response_model=List[schemas.StockHistory])
def get_product_history(product_id: int, db: Session = Depends(get_db)):
    return db.query(models.StockHistory).filter(models.StockHistory.product_id == product_id).order_by(models.StockHistory.created_at.desc()).all()
