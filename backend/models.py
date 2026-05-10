from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
from database import Base

class Product(Base):
    __tablename__ = "products"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True)
    ingredients = Column(String)
    stock_kg = Column(Float)
    critical_threshold_kg = Column(Float)
    price_per_kg = Column(Float)
    unit = Column(String, default="kg")
    image_url = Column(String, nullable=True) # Added image field

    orders = relationship("Order", back_populates="product")
    suppliers = relationship("Supplier", back_populates="product")
    stock_history = relationship("StockHistory", back_populates="product")

class Order(Base):
    __tablename__ = "orders"

    id = Column(Integer, primary_key=True, index=True)
    customer_name = Column(String)
    customer_phone = Column(String)
    product_id = Column(Integer, ForeignKey("products.id"))
    quantity_kg = Column(Float)
    status = Column(String) # pending/preparing/shipped/delivered
    created_at = Column(DateTime, default=datetime.utcnow)
    delivery_date = Column(DateTime)

    product = relationship("Product", back_populates="orders")

class Supplier(Base):
    __tablename__ = "suppliers"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String)
    email = Column(String)
    product_id = Column(Integer, ForeignKey("products.id"))
    price_per_unit = Column(Float)
    lead_time_days = Column(Integer)

    product = relationship("Product", back_populates="suppliers")

class StockHistory(Base):
    __tablename__ = "stock_history"

    id = Column(Integer, primary_key=True, index=True)
    product_id = Column(Integer, ForeignKey("products.id"))
    change_amount = Column(Float)
    reason = Column(String)
    created_at = Column(DateTime, default=datetime.utcnow)

    product = relationship("Product", back_populates="stock_history")
