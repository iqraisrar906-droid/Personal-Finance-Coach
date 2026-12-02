import datetime
from typing import Optional

from pydantic import BaseModel, Field


class UserCreate(BaseModel):
    name: str
    email: str
    password: str
    monthly_income: float = 0


class UserOut(BaseModel):
    id: int
    name: str
    email: str
    monthly_income: float

    model_config = {"from_attributes": True}


class Token(BaseModel):
    access_token: str
    token_type: str


class TransactionCreate(BaseModel):
    amount: float = Field(gt=0)
    type: str  # "income" ya "expense"
    category_id: Optional[int] = None
    date: datetime.date
    note: str = ""


class TransactionUpdate(BaseModel):
    amount: Optional[float] = Field(default=None, gt=0)
    type: Optional[str] = None
    category_id: Optional[int] = None
    date: Optional[datetime.date] = None
    note: Optional[str] = None


class TransactionOut(BaseModel):
    id: int
    user_id: int
    amount: float
    type: str
    category_id: Optional[int]
    date: datetime.date
    note: str

    model_config = {"from_attributes": True}