from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import init_db
from app.database.session import Base
from app.models import Company


def test_initialize_database_updates_only_the_old_brand_placeholder(monkeypatch):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    test_sessions = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    Base.metadata.create_all(bind=engine)
    monkeypatch.setattr(init_db, "engine", engine)
    monkeypatch.setattr(init_db, "SessionLocal", test_sessions)

    with test_sessions() as db:
        db.add(Company(id=1, legal_name="Your Company Name"))
        db.commit()
    init_db.initialize_database()

    with test_sessions() as db:
        assert db.get(Company, 1).legal_name == "WEAL WIRE NETTING"

    engine.dispose()
