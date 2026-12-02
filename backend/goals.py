
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend import models
from backend.database import get_db
from backend.auth import get_current_user

router = APIRouter(prefix="/goals", tags=["Goals"])


class GoalCreate(BaseModel):
    title: str
    target: float = Field(gt=0)
    saved: float = Field(default=0, ge=0)
    deadline: Optional[date] = None


class GoalUpdate(BaseModel):
    title: Optional[str] = None
    target: Optional[float] = Field(default=None, gt=0)
    saved: Optional[float] = Field(default=None, ge=0)
    deadline: Optional[date] = None


@router.post("")
def create_goal(
    data: GoalCreate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    if data.saved > data.target:
        raise HTTPException(status_code=400, detail="Saved amount cannot exceed target")

    goal = models.Goal(
        user_id=user.id,
        title=data.title,
        target=data.target,
        saved=data.saved,
        deadline=data.deadline,
    )

    db.add(goal)
    db.commit()
    db.refresh(goal)
    return goal


@router.get("")
def list_goals(
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    return db.query(models.Goal).filter(
        models.Goal.user_id == user.id
    ).all()


@router.put("/{goal_id}")
def update_goal(
    goal_id: int,
    data: GoalUpdate,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == user.id,
    ).first()

    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    changes = data.model_dump(exclude_unset=True)

    new_target = changes.get("target", goal.target)
    new_saved = changes.get("saved", goal.saved)

    if new_saved > new_target:
        raise HTTPException(status_code=400, detail="Saved amount cannot exceed target")

    for field, value in changes.items():
        setattr(goal, field, value)

    db.commit()
    db.refresh(goal)
    return goal


@router.delete("/{goal_id}")
def delete_goal(
    goal_id: int,
    db: Session = Depends(get_db),
    user: models.User = Depends(get_current_user),
):
    goal = db.query(models.Goal).filter(
        models.Goal.id == goal_id,
        models.Goal.user_id == user.id,
    ).first()

    if not goal:
        raise HTTPException(status_code=404, detail="Goal not found")

    db.delete(goal)
    db.commit()
    return {"message": "Goal deleted"}
