from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

import models, schemas
from database import get_db
from gemini_service import generate_supplier_email

router = APIRouter(
    prefix="/suppliers",
    tags=["suppliers"]
)

@router.get("/", response_model=List[schemas.Supplier])
def get_suppliers(db: Session = Depends(get_db)):
    return db.query(models.Supplier).all()

@router.post("/draft-email", response_model=schemas.DraftEmailResponse)
def draft_email(request: schemas.DraftEmailRequest, db: Session = Depends(get_db)):
    supplier = db.query(models.Supplier).filter(models.Supplier.id == request.supplier_id).first()
    if not supplier:
        raise HTTPException(status_code=404, detail="Supplier not found")
        
    product = supplier.product
    
    # Calculate a simple predicted need (e.g., 2 times the critical threshold)
    predicted_need = product.critical_threshold_kg * 2
    
    try:
        email_body = generate_supplier_email(
            supplier_name=supplier.name,
            product_name=product.name,
            current_stock=product.stock_kg,
            predicted_need=predicted_need
        )
        return {"email_body": email_body}
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
