from fastapi import FastAPI, Depends, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from sqlalchemy.orm import Session

from backend import models, schemas
from backend.transactions import router as transactions_router
from backend.budgets import router as budgets_router
from backend.goals import router as goals_router
from backend.ai_coach import router as ai_coach_router
from fastapi.middleware.cors import CORSMiddleware
from backend.auth import hash_password, verify_password, create_access_token, get_current_user
from backend.database import Base, engine, SessionLocal, get_db

Base.metadata.create_all(bind=engine)


def seed_categories():
    db = SessionLocal()
    if db.query(models.Category).count() == 0:
        defaults = [
            ("Rent", "need"),
            ("Bills", "need"),
            ("Transport", "need"),
            ("Health", "need"),
            ("Education", "need"),
            ("Food", "want"),
            ("Shopping", "want"),
            ("Entertainment", "want"),
            ("Other", "want"),
            ("Savings", "saving"),
        ]
        for name, cat_type in defaults:
            db.add(models.Category(name=name, type=cat_type))
        db.commit()
    db.close()


seed_categories()

app = FastAPI(title="Personal Finance Coach")
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173", "https://iqraisrar906-droid.github.io"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.include_router(transactions_router)
app.include_router(budgets_router)
app.include_router(goals_router)
app.include_router(ai_coach_router)


@app.get("/")
def home():
    return {"message": "Personal Finance Coach is running!"}


@app.get("/categories")
def list_categories(db: Session = Depends(get_db)):
    return db.query(models.Category).all()


@app.post("/register", response_model=schemas.UserOut)
def register(data: schemas.UserCreate, db: Session = Depends(get_db)):
    email = data.email.strip().lower()
    if db.query(models.User).filter(models.User.email == email).first():
        raise HTTPException(status_code=400, detail="Email already registered")

    user = models.User(
        name=data.name,
        email=email,
        password_hash=hash_password(data.password),
        monthly_income=data.monthly_income,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user


@app.post("/login", response_model=schemas.Token)
def login(form: OAuth2PasswordRequestForm = Depends(), db: Session = Depends(get_db)):
    # form.username mein email likhna hai
    email = form.username.strip().lower()
    user = db.query(models.User).filter(models.User.email == email).first()
    if not user or not verify_password(form.password, user.password_hash):
        raise HTTPException(status_code=401, detail="Wrong email or password")
    return {"access_token": create_access_token(user.id), "token_type": "bearer"}


@app.get("/me", response_model=schemas.UserOut)
def me(current_user: models.User = Depends(get_current_user)):
    return current_user  
from pydantic import BaseModel
from backend.categorizer import categorize_expense

class CategorizeRequest(BaseModel):
    description: str
    amount: float


@app.post("/categorize")
def categorize(data: CategorizeRequest):

    category = categorize_expense(data.description)

    return {
        "description": data.description,
        "amount": data.amount,
        "category": category
    }
