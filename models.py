from sqlalchemy import Column, Integer, String, Float, Date, DateTime
from database import Base
import datetime

class Transaction(Base):
    __tablename__ = "transactions"

    id = Column(Integer, primary_key=True, index=True)
    amount = Column(Float, nullable=False)
    description = Column(String, index=True)
    category = Column(String, index=True)
    date = Column(Date, nullable=False, default=datetime.date.today)
    
class BudgetEntity(Base):
    __tablename__ = "budgets"
    
    id = Column(Integer, primary_key=True, index=True)
    category = Column(String, unique=True, index=True)
    monthly_limit = Column(Float, nullable=False)
