from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from database import engine
import models
from api import transactions, analytics, coach

# Create the database tables
models.Base.metadata.create_all(bind=engine)

app = FastAPI(title="AI Financial Coach API")

# Add CORS middleware to allow requests from the frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # Allows all origins for local development
    allow_credentials=True,
    allow_methods=["*"],  # Allows all methods
    allow_headers=["*"],  # Allows all headers
)

# Include routers
app.include_router(transactions.router, prefix="/transactions", tags=["Transactions"])
app.include_router(analytics.router, prefix="/analytics", tags=["Analytics"])
app.include_router(coach.router, prefix="/coach", tags=["Coach"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Financial Coach Backend!"}
