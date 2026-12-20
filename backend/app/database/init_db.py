from app.database.session import Base, SessionLocal, engine
from app.models import Category, Company


def initialize_database():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        if not db.query(Category).first():
            db.add_all([Category(name="RCC Concrete Fencing"), Category(name="Fencing Wire")])
        if not db.get(Company, 1):
            db.add(Company(id=1))
        db.commit()


if __name__ == "__main__":
    initialize_database()
    print("Database tables and empty company profile are ready.")