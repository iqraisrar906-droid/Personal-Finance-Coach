import datetime
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend import models
from backend.database import get_db
from backend.auth import get_current_user
from backend import schemas

router = APIRouter(prefix="/transactions", tags=["Transactions"])

VALID_TYPES = ("income", "expense")


def month_range(month: str):
    """'2026-12' se (1 Dec 2026, 1 Jan 2027) banata hai."""
    try:
        year, mon = month.split("-")
        start = datetime.date(int(year), int(mon), 1)
    except (ValueError, TypeError):
        raise HTTPException(status_code=400, detail="month format must be YYYY-MM")
    if start.month == 12:
        end = datetime.date(start.year + 1, 1, 1)
    else:
        end = datetime.date(start.year, start.month + 1, 1)
    return start, end


def check_category(db: Session, category_id: Optional[int]):
    if category_id is not None:
        if not db.query(models.Category).filter(models.Category.id == category_id).first():
            raise HTTPException(status_code=400, detail="Category not found")


@router.post("", response_model=schemas.TransactionOut)
def add_transaction(
    data: schemas.TransactionCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    if data.type not in VALID_TYPES:
        raise HTTPException(status_code=400, detail="type must be 'income' or 'expense'")
    check_category(db, data.category_id)

    tx = models.Transaction(
        user_id=user.id,
        amount=data.amount,
        type=data.type,
        category_id=data.category_id,
        date=data.date,
        note=data.note,
    )
    db.add(tx)
    db.commit()
    db.refresh(tx)
    return tx


@router.get("", response_model=list[schemas.TransactionOut])
def list_transactions(
    month: Optional[str] = None,  # example: 2026-12
    type: Optional[str] = None,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    query = db.query(models.Transaction).filter(models.Transaction.user_id == user.id)
    if month:
        start, end = month_range(month)
        query = query.filter(models.Transaction.date >= start, models.Transaction.date < end)
    if type:
        query = query.filter(models.Transaction.type == type)
    return query.order_by(models.Transaction.date.desc(), models.Transaction.id.desc()).all()



@router.get("/summary")
def summary(
    month: Optional[str] = None,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    query = db.query(models.Transaction).filter(models.Transaction.user_id == user.id)

    if month:
        start, end = month_range(month)
        query = query.filter(models.Transaction.date >= start, models.Transaction.date < end)

    # UPDATED CODE
    transactions = query.all()

    income = sum(t.amount for t in transactions if t.type == "income")
    expense = sum(t.amount for t in transactions if t.type == "expense")

    cash_flow = income - expense
    savings_rate = round((cash_flow / income) * 100, 1) if income > 0 else 0

    return {
        "month": month or "all",
        "total_income": income,
        "total_expense": expense,
        "cash_flow": cash_flow,
        "savings_rate_percent": savings_rate,
    }




@router.put("/{tx_id}", response_model=schemas.TransactionOut)
def update_transaction(
    tx_id: int,
    data: schemas.TransactionUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    tx = (
        db.query(models.Transaction)
        .filter(models.Transaction.id == tx_id, models.Transaction.user_id == user.id)
        .first()
    )
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")

    changes = data.model_dump(exclude_unset=True)
    if "type" in changes and changes["type"] not in VALID_TYPES:
        raise HTTPException(status_code=400, detail="type must be 'income' or 'expense'")
    if "category_id" in changes:
        check_category(db, changes["category_id"])

    for field, value in changes.items():
        setattr(tx, field, value)

    db.commit()
    db.refresh(tx)
    return tx


@router.delete("/{tx_id}")
def delete_transaction(
    tx_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    tx = (
        db.query(models.Transaction)
        .filter(models.Transaction.id == tx_id, models.Transaction.user_id == user.id)
        .first()
    )
    if not tx:
        raise HTTPException(status_code=404, detail="Transaction not found")
    db.delete(tx)
    db.commit()
    return {"message": "Transaction deleted"}