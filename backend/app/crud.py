from sqlalchemy.orm import Session
from . import models, schemas
from .auth import get_password_hash


def get_posts(db: Session):
    return db.query(models.Post).filter(models.Post.is_published == True).order_by(models.Post.created_at.desc()).all()


def get_post(db: Session, post_id: int):
    return db.query(models.Post).filter(models.Post.id == post_id, models.Post.is_published == True).first()


def create_post(db: Session, post: schemas.PostCreate):
    db_post = models.Post(**post.model_dump())
    db.add(db_post)
    db.commit()
    db.refresh(db_post)
    return db_post


def update_post(db: Session, post_id: int, post: schemas.PostUpdate):
    db_post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not db_post:
        return None
    for key, value in post.model_dump().items():
        setattr(db_post, key, value)
    db.commit()
    db.refresh(db_post)
    return db_post


def delete_post(db: Session, post_id: int) -> bool:
    db_post = db.query(models.Post).filter(models.Post.id == post_id).first()
    if not db_post:
        return False
    db.delete(db_post)
    db.commit()
    return True


def ensure_admin_user(db: Session, username: str, password: str):
    existing = db.query(models.User).filter(models.User.username == username).first()
    if existing:
        return existing
    user = models.User(
        username=username,
        hashed_password=get_password_hash(password),
        is_admin=True,
    )
    db.add(user)
    db.commit()
    db.refresh(user)
    return user