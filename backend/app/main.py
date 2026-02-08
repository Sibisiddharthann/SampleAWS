import os
import time
from fastapi import FastAPI, Depends, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from .database import Base, get_engine, get_session, get_session_local
from . import crud, schemas, models
from .auth import verify_password, create_access_token, get_current_admin

app = FastAPI(title="Tech Blog API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


def _init_db():
    engine = get_engine()
    Base.metadata.create_all(bind=engine)


def _ensure_admin(db: Session):
    username = os.getenv("ADMIN_USERNAME", "admin")
    password = os.getenv("ADMIN_PASSWORD", "admin123")
    crud.ensure_admin_user(db, username, password)


@app.on_event("startup")
def startup():
    retries = 30
    for attempt in range(retries):
        try:
            _init_db()
            break
        except Exception:
            if attempt == retries - 1:
                raise
            time.sleep(2)

    SessionLocal = get_session_local()
    db = SessionLocal()
    try:
        _ensure_admin(db)
    finally:
        db.close()


@app.get("/health")
def health():
    return {"status": "ok"}


@app.post("/admin/login", response_model=schemas.TokenResponse)
def admin_login(payload: schemas.LoginRequest, db: Session = Depends(get_session)):
    user = db.query(models.User).filter(models.User.username == payload.username).first()
    if not user or not user.is_admin:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")
    if not verify_password(payload.password, user.hashed_password):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid credentials")

    token = create_access_token({"sub": user.username})
    return schemas.TokenResponse(access_token=token)


@app.get("/posts", response_model=list[schemas.PostOut])
def list_posts(db: Session = Depends(get_session)):
    return crud.get_posts(db)


@app.get("/posts/{post_id}", response_model=schemas.PostOut)
def get_post(post_id: int, db: Session = Depends(get_session)):
    post = crud.get_post(db, post_id)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@app.post("/posts", response_model=schemas.PostOut)
def create_post(
    payload: schemas.PostCreate,
    db: Session = Depends(get_session),
    _admin=Depends(get_current_admin),
):
    return crud.create_post(db, payload)


@app.put("/posts/{post_id}", response_model=schemas.PostOut)
def update_post(
    post_id: int,
    payload: schemas.PostUpdate,
    db: Session = Depends(get_session),
    _admin=Depends(get_current_admin),
):
    post = crud.update_post(db, post_id, payload)
    if not post:
        raise HTTPException(status_code=404, detail="Post not found")
    return post


@app.delete("/posts/{post_id}")
def delete_post(
    post_id: int,
    db: Session = Depends(get_session),
    _admin=Depends(get_current_admin),
):
    deleted = crud.delete_post(db, post_id)
    if not deleted:
        raise HTTPException(status_code=404, detail="Post not found")
    return {"deleted": True}
