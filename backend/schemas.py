from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

# --- Product ---
class ProductBase(BaseModel):
    name: str
    ingredients: str
    stock_kg: float
    critical_threshold_kg: float
    price_per_kg: float
    unit: str = "kg"
    image_url: Optional[str] = None

class Product(ProductBase):
    id: int
    class Config:
        orm_mode = True
        from_attributes = True

class ProductUpdate(BaseModel):
    stock_kg: float

# --- Order ---
class OrderBase(BaseModel):
    customer_name: str
    customer_phone: str
    product_id: int
    quantity_kg: float
    status: str

class Order(OrderBase):
    id: int
    created_at: datetime
    delivery_date: datetime
    product: Product
    class Config:
        orm_mode = True
        from_attributes = True

class OrderStatusUpdate(BaseModel):
    status: str

# --- Supplier ---
class SupplierBase(BaseModel):
    name: str
    email: str
    product_id: int
    price_per_unit: float
    lead_time_days: int

class Supplier(SupplierBase):
    id: int
    product: Product
    class Config:
        orm_mode = True
        from_attributes = True

class DraftEmailRequest(BaseModel):
    supplier_id: int

class DraftEmailResponse(BaseModel):
    email_body: str

# --- Stock History ---
class StockHistoryBase(BaseModel):
    product_id: int
    change_amount: float
    reason: str

class StockHistory(StockHistoryBase):
    id: int
    created_at: datetime
    class Config:
        orm_mode = True
        from_attributes = True
