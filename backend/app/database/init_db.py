from app.database.session import Base, SessionLocal, engine
from app.models import Category, Company


def initialize_database():
    Base.metadata.create_all(bind=engine)
    with SessionLocal() as db:
        if not db.query(Category).first():
            db.add_all([Category(name="Chain Link Fencing"), Category(name="Wire Netting")])
        company = db.get(Company, 1)
        if company is None:
            db.add(Company(id=1))
        elif company.legal_name == "Your Company Name":
            company.legal_name = "WEAL WIRE NETTING"
        db.commit()


if __name__ == "__main__":
    initialize_database()
    print("Database tables and empty company profile are ready.")