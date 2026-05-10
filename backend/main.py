from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from routers import orders, products, suppliers, analytics
from database import engine, Base

# Create DB tables
Base.metadata.create_all(bind=engine)

app = FastAPI(title="OpsFlow API")

# Enable CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # For dev purposes
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(orders.router)
app.include_router(products.router)
app.include_router(suppliers.router)
app.include_router(analytics.router)

@app.get("/")
def root():
    return {"message": "Welcome to OpsFlow API"}
