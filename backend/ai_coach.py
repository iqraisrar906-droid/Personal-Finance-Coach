
import os

from dotenv import load_dotenv
from google import genai
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.auth import get_current_user
from backend import models

load_dotenv()

GEMINI_API_KEY = os.getenv("GEMINI_API_KEY")
client = genai.Client(api_key=GEMINI_API_KEY) if GEMINI_API_KEY else None

router = APIRouter(prefix="/ai-coach", tags=["AI Coach"])


@router.get("/financial-summary")
def financial_summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    transactions = db.query(models.Transaction).filter(
        models.Transaction.user_id == current_user.id
    ).all()

    total_income = sum(
        float(t.amount) for t in transactions if t.type == "income"
    )
    total_expense = sum(
        float(t.amount) for t in transactions if t.type == "expense"
    )

    balance = total_income - total_expense

    return {
        "total_income": total_income,
        "total_expense": total_expense,
        "balance": balance,
        "message": "Financial summary generated successfully"
    }


@router.post("/ask")
def ask_ai_coach(
    question: str,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user)
):
    if not GEMINI_API_KEY or client is None:
        raise HTTPException(
            status_code=500,
            detail="Gemini API key is missing. Check your .env file."
        )

    if not question.strip():
        raise HTTPException(
            status_code=400,
            detail="Please enter a question."
        )

    transactions = db.query(models.Transaction).filter(
        models.Transaction.user_id == current_user.id
    ).all()

    total_income = sum(
        float(t.amount) for t in transactions if t.type == "income"
    )
    total_expense = sum(
        float(t.amount) for t in transactions if t.type == "expense"
    )

    balance = total_income - total_expense

    prompt = f"""
    You are a helpful Personal Finance Coach.
    Explain things in simple language.

    User's total income: Rs. {total_income}
    User's total expenses: Rs. {total_expense}
    User's remaining balance: Rs. {balance}

    User's question: {question}

    Give practical budgeting and saving suggestions.
    Do not recommend risky investments or loans.
    """

    try:
        response = client.models.generate_content(
            model="gemini-3.5-flash-lite",
            contents=prompt
        )
        return {"answer": response.text}

    except Exception as e:
        print("GEMINI ERROR:", repr(e))
        raise HTTPException(
            status_code=502,
            detail=str(e)
        )
