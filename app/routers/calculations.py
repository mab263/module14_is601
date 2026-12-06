"""Calculation endpoints: Browse, Read, Edit, Add, and Delete."""

import math
from typing import Annotated, List

from fastapi import APIRouter, Depends, HTTPException, Path, Query, Response, status
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.auth import get_current_user
from app.calculation_factory import CalculationFactory
from app.database import get_db
from app.models import Calculation, User
from app.schemas import CalculationCreate, CalculationRead

router = APIRouter(prefix="/calculations", tags=["calculations"])

# IDs are 32-bit integers in the database.
CalculationId = Annotated[int, Path(ge=1, le=2_147_483_647)]


def get_calculation_or_404(
    db: Session, calculation_id: int, user_id: int
) -> Calculation:
    """Return the user's calculation, or raise a 404."""
    statement = select(Calculation).where(
        Calculation.id == calculation_id,
        Calculation.user_id == user_id,
    )
    calculation = db.scalar(statement)

    if calculation is None:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Calculation not found",
        )

    return calculation


def compute_result(data: CalculationCreate) -> float:
    """Run the calculation and refuse results too large to store or return."""
    result = CalculationFactory.calculate(data.type, data.a, data.b)

    if not math.isfinite(result):
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
            detail="Result is out of range",
        )

    return result


@router.get("", response_model=List[CalculationRead])
def browse_calculations(
    skip: int = Query(0, ge=0, le=2_147_483_647),
    limit: int = Query(50, ge=1, le=100),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """List only the logged-in user's calculations."""
    statement = (
        select(Calculation)
        .where(Calculation.user_id == current_user.id)
        .order_by(Calculation.id)
        .offset(skip)
        .limit(limit)
    )

    return db.scalars(statement).all()


@router.post("", response_model=CalculationRead, status_code=status.HTTP_201_CREATED)
def add_calculation(
    data: CalculationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Create a calculation belonging to the logged-in user."""
    calculation = Calculation(
        a=data.a,
        b=data.b,
        type=data.type.value,
        result=compute_result(data),
        user_id=current_user.id,
    )

    db.add(calculation)
    db.commit()
    db.refresh(calculation)

    return calculation


@router.get("/{calculation_id}", response_model=CalculationRead)
def read_calculation(
    calculation_id: CalculationId,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Return one calculation belonging to the logged-in user."""
    return get_calculation_or_404(db, calculation_id, current_user.id)


@router.put("/{calculation_id}", response_model=CalculationRead)
def edit_calculation(
    calculation_id: CalculationId,
    data: CalculationCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Update one of the logged-in user's calculations."""
    calculation = get_calculation_or_404(db, calculation_id, current_user.id)

    result = compute_result(data)

    calculation.a = data.a
    calculation.b = data.b
    calculation.type = data.type.value
    calculation.result = result

    db.commit()
    db.refresh(calculation)

    return calculation


@router.delete("/{calculation_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_calculation(
    calculation_id: CalculationId,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    """Delete one of the logged-in user's calculations."""
    calculation = get_calculation_or_404(db, calculation_id, current_user.id)

    db.delete(calculation)
    db.commit()

    return Response(status_code=status.HTTP_204_NO_CONTENT)