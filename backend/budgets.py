
from datetime import datetime, date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel, Field

from backend import models
from backend.database import get_db
from backend.auth import get_current_user

router = APIRouter(prefix="/budgets", tags=["Budgets"])


class BudgetCreate(BaseModel):
    category_id: int
    limit_amount: float = Field(gt=0)
    month: str


class BudgetUpdate(BaseModel):
    limit_amount: float = Field(gt=0)


def get_month_range(month):
    try:
        start_date = datetime.strptime(month, "%Y-%m").date()

        if start_date.month == 12:
            end_date = date(start_date.year + 1, 1, 1)
        else:
            end_date = date(start_date.year, start_date.month + 1, 1)

        return start_date, end_date

    except ValueError:
        raise HTTPException(
            status_code=400,
            detail="Month must be in YYYY-MM format"
        )


@router.post("")
def create_budget(
    data: BudgetCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    category = db.query(models.Category).filter(
        models.Category.id == data.category_id
    ).first()

    if not category:
        raise HTTPException(status_code=404, detail="Category not found")

    get_month_range(data.month)

    budget = models.Budget(
        user_id=user.id,
        category_id=data.category_id,
        limit_amount=data.limit_amount,
        month=data.month,
    )

    db.add(budget)
    db.commit()
    db.refresh(budget)

    return budget


@router.get("")
def list_budgets(
    month: str = None,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    query = db.query(models.Budget).filter(
        models.Budget.user_id == user.id
    )

    if month:
        get_month_range(month)
        query = query.filter(models.Budget.month == month)

    budgets = query.all()
    results = []

    for budget in budgets:
        start_date, end_date = get_month_range(budget.month)

        category = db.query(models.Category).filter(
            models.Category.id == budget.category_id
        ).first()

        expenses = db.query(models.Transaction).filter(
            models.Transaction.user_id == user.id,
            models.Transaction.category_id == budget.category_id,
            models.Transaction.type == "expense",
            models.Transaction.date >= start_date,
            models.Transaction.date < end_date
        ).all()

        spent = sum(float(item.amount) for item in expenses)
        limit = float(budget.limit_amount)

        percentage = (spent / limit) * 100 if limit > 0 else 0

        if percentage > 100:
            alert_level = "exceeded"
        elif percentage >= 100:
            alert_level = "limit_reached"
        elif percentage >= 80:
            alert_level = "warning"
        else:
            alert_level = "normal"

        results.append({
            "id": budget.id,
            "category_id": budget.category_id,
            "category_name": category.name if category else "Unknown",
            "limit_amount": limit,
            "month": budget.month,
            "spent_amount": spent,
            "percentage_used": round(percentage, 2),
            "remaining_amount": round(limit - spent, 2),
            "exceeded_by": round(max(spent - limit, 0), 2),
            "alert_level": alert_level
        })

    return results


@router.put("/{budget_id}")
def update_budget(
    budget_id: int,
    data: BudgetUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    budget = db.query(models.Budget).filter(
        models.Budget.id == budget_id,
        models.Budget.user_id == user.id
    ).first()

    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")

    budget.limit_amount = data.limit_amount

    db.commit()
    db.refresh(budget)

    return budget


@router.delete("/{budget_id}")
def delete_budget(
    budget_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    budget = db.query(models.Budget).filter(
        models.Budget.id == budget_id,
        models.Budget.user_id == user.id
    ).first()

    if not budget:
        raise HTTPException(status_code=404, detail="Budget not found")

    db.delete(budget)
    db.commit()

    return {"message": "Budget deleted"}
