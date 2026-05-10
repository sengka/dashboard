from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from datetime import date

import models, schemas
from database import get_db

router = APIRouter(
    prefix="/orders",
    tags=["orders"]
)

@router.get("/", response_model=List[schemas.Order])
def get_orders(db: Session = Depends(get_db)):
    return db.query(models.Order).all()

@router.get("/today", response_model=List[schemas.Order])
def get_orders_today(db: Session = Depends(get_db)):
    today = date.today()
    orders = db.query(models.Order).all()
    # Simple filtering by date for sqlite datetime
    return [o for o in orders if o.created_at.date() == today]

@router.patch("/{order_id}/status", response_model=schemas.Order)
def update_order_status(order_id: int, status_update: schemas.OrderStatusUpdate, db: Session = Depends(get_db)):
    order = db.query(models.Order).filter(models.Order.id == order_id).first()
    if not order:
        raise HTTPException(status_code=404, detail="Order not found")
    
    order.status = status_update.status
    db.commit()
    db.refresh(order)
    return order

@router.get("/summary")
def get_orders_summary(db: Session = Depends(get_db)):
    today = date.today()
    orders = db.query(models.Order).all()
    today_orders = [o for o in orders if o.created_at.date() == today]
    
    total = len(today_orders)
    pending = sum(1 for o in today_orders if o.status == "pending")
    preparing = sum(1 for o in today_orders if o.status == "preparing")
    delivered = sum(1 for o in today_orders if o.status == "delivered")
    shipped = sum(1 for o in today_orders if o.status == "shipped")

    return {
        "total": total,
        "pending": pending,
        "preparing": preparing,
        "shipped": shipped,
        "delivered": delivered
    }
