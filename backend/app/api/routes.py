from datetime import datetime
from io import BytesIO
import hmac
import logging
from pathlib import Path
import secrets
from uuid import uuid4

from fastapi import APIRouter, Depends, File, HTTPException, Request, Response, UploadFile, status
from PIL import Image, UnidentifiedImageError
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session, joinedload

from app.core.config import get_settings
from app.core.rate_limit import limiter
from app.core.security import CSRF_COOKIE, SESSION_COOKIE, create_access_token, create_csrf_token, decode_access_token, verify_password
from app.database.session import get_db
from app.models import Category, Company, Enquiry, GalleryImage, Product
from app.schemas.api import CategoryCreate, CategoryOut, CompanyUpdate, ContactCreate, EnquiryCreate, EnquiryStatusUpdate, GalleryCreate, LoginInput, ProductCreate, ProductOut
from app.schemas.api import CategoryCreate, CategoryOut, CompanyUpdate, ContactCreate, EnquiryCreate, EnquiryStatusUpdate, GalleryCreate, GalleryOut, LoginInput, ProductCreate, ProductOut
from app.services.audit import record_admin_action

logger = logging.getLogger("fencing.api")
router = APIRouter(prefix="/api")
settings = get_settings()


def get_company_record(db: Session) -> Company:
    company = db.get(Company, 1)
    if company is None:
        company = Company(id=1)
        db.add(company)
        db.commit()
        db.refresh(company)
    return company


def require_admin(request: Request, db: Session = Depends(get_db)) -> dict:
    token = request.cookies.get(SESSION_COOKIE)
    payload = decode_access_token(token) if token else None
    if not payload or payload.get("role") != "admin" or not payload.get("sub"):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Admin authentication required")
    if request.method not in {"GET", "HEAD", "OPTIONS"}:
        csrf_cookie = request.cookies.get(CSRF_COOKIE, "")
        csrf_header = request.headers.get("X-CSRF-Token", "")
        if not csrf_cookie or not csrf_header or not hmac.compare_digest(csrf_cookie, csrf_header):
            raise HTTPException(status_code=status.HTTP_403_FORBIDDEN, detail="CSRF token missing or invalid")
    return payload


def audit(db: Session, actor: dict, action: str, entity: str, entity_id="", details=None):
    record_admin_action(db, actor["sub"], action, entity, entity_id, details)
    db.commit()


def product_query(db: Session):
    return db.scalars(select(Product).options(joinedload(Product.category)).order_by(Product.id.desc())).unique()


@router.get("/products", response_model=list[ProductOut])
def list_products(db: Session = Depends(get_db)):
    return product_query(db).all()


@router.get("/products/{product_id}", response_model=ProductOut)
def get_product(product_id: int, db: Session = Depends(get_db)):
    product = db.scalar(select(Product).options(joinedload(Product.category)).where(Product.id == product_id))
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    return product


@router.get("/categories", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db)):
    return db.scalars(select(Category).order_by(Category.name)).all()


@router.get("/company")
def public_company(db: Session = Depends(get_db)):
    company = get_company_record(db)
    return {key: getattr(company, key) for key in ("legal_name", "phone", "whatsapp", "email", "address", "city", "working_hours", "map_embed_url", "about")}


@router.get("/gallery")
@router.get("/gallery", response_model=list[GalleryOut])
def public_gallery(db: Session = Depends(get_db)):
    return db.scalars(select(GalleryImage).order_by(GalleryImage.id.desc())).all()


def save_enquiry(db: Session, body, enquiry_type: str):
    if body.product_id and db.get(Product, body.product_id) is None:
        raise HTTPException(status_code=422, detail="Selected product is not available")
    enquiry = Enquiry(
        type=enquiry_type,
        name=body.name,
        business_name=body.business_name,
        phone=body.phone,
        email=str(body.email) if body.email else None,
        location=body.location,
        product_id=body.product_id,
        quantity=body.quantity,
        message=body.message,
    )
    db.add(enquiry)
    db.commit()
    db.refresh(enquiry)
    return {"id": enquiry.id, "status": "received"}


@router.post("/enquiries", status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def create_enquiry(body: EnquiryCreate, request: Request, db: Session = Depends(get_db)):
    return save_enquiry(db, body, body.type)


@router.post("/contact", status_code=status.HTTP_201_CREATED)
@limiter.limit("5/minute")
def create_contact(body: ContactCreate, request: Request, db: Session = Depends(get_db)):
    return save_enquiry(db, body, "contact")


@router.post("/admin/login")
@limiter.limit("5/minute")
def admin_login(body: LoginInput, request: Request, response: Response):
    if not settings.admin_username or not settings.admin_password_hash:
        raise HTTPException(status_code=503, detail="Admin login is not configured on this server")
    valid_username = hmac.compare_digest(body.username.encode(), settings.admin_username.encode())
    valid_password = verify_password(body.password, settings.admin_password_hash)
    if not valid_username or not valid_password:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    token = create_access_token(settings.admin_username)
    csrf_token = create_csrf_token()
    cookie_options = {"httponly": True, "secure": settings.cookie_secure, "samesite": "strict", "path": "/", "max_age": 8 * 60 * 60}
    response.set_cookie(SESSION_COOKIE, token, **cookie_options)
    response.set_cookie(CSRF_COOKIE, csrf_token, httponly=False, secure=settings.cookie_secure, samesite="strict", path="/", max_age=8 * 60 * 60)
    return {"authenticated": True}


@router.post("/admin/logout", status_code=status.HTTP_204_NO_CONTENT)
def admin_logout(response: Response, actor: dict = Depends(require_admin)):
    response.delete_cookie(SESSION_COOKIE, path="/", secure=settings.cookie_secure, httponly=True, samesite="strict")
    response.delete_cookie(CSRF_COOKIE, path="/", secure=settings.cookie_secure, httponly=False, samesite="strict")
    return response


@router.get("/admin/me")
def admin_me(actor: dict = Depends(require_admin)):
    return {"username": actor["sub"], "role": actor["role"]}


@router.get("/admin/products", response_model=list[ProductOut])
def admin_products(db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    return product_query(db).all()


@router.post("/admin/products", response_model=ProductOut, status_code=status.HTTP_201_CREATED)
def create_product(body: ProductCreate, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    if db.get(Category, body.category_id) is None:
        raise HTTPException(status_code=422, detail="Category not found")
    product = Product(**body.model_dump())
    db.add(product)
    db.flush()
    record_admin_action(db, actor["sub"], "create", "product", product.id, {"name": product.name})
    db.commit()
    return db.scalar(select(Product).options(joinedload(Product.category)).where(Product.id == product.id))


@router.put("/admin/products/{product_id}", response_model=ProductOut)
def update_product(product_id: int, body: ProductCreate, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    if db.get(Category, body.category_id) is None:
        raise HTTPException(status_code=422, detail="Category not found")
    for key, value in body.model_dump().items():
        setattr(product, key, value)
    record_admin_action(db, actor["sub"], "update", "product", product.id, {"name": product.name})
    db.commit()
    return db.scalar(select(Product).options(joinedload(Product.category)).where(Product.id == product.id))


@router.delete("/admin/products/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_product(product_id: int, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    product = db.get(Product, product_id)
    if product is None:
        raise HTTPException(status_code=404, detail="Product not found")
    name = product.name
    db.delete(product)
    record_admin_action(db, actor["sub"], "delete", "product", product_id, {"name": name})
    db.commit()


@router.get("/admin/categories", response_model=list[CategoryOut])
def admin_categories(db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    return db.scalars(select(Category).order_by(Category.name)).all()


@router.post("/admin/categories", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(body: CategoryCreate, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    category = Category(name=body.name)
    db.add(category)
    try:
        db.flush()
        record_admin_action(db, actor["sub"], "create", "category", category.id, {"name": category.name})
        db.commit()
    except IntegrityError as error:
        db.rollback()
        raise HTTPException(status_code=409, detail="A category with this name already exists") from error
    db.refresh(category)
    return category


@router.delete("/admin/categories/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(category_id: int, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    category = db.get(Category, category_id)
    if category is None:
        raise HTTPException(status_code=404, detail="Category not found")
    if db.scalar(select(Product.id).where(Product.category_id == category_id).limit(1)):
        raise HTTPException(status_code=409, detail="Move or remove products in this category first")
    name = category.name
    db.delete(category)
    record_admin_action(db, actor["sub"], "delete", "category", category_id, {"name": name})
    db.commit()


@router.get("/admin/enquiries")
def admin_enquiries(db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    enquiries = db.scalars(select(Enquiry).options(joinedload(Enquiry.product)).order_by(Enquiry.created_at.desc())).unique().all()
    return [{"id": item.id, "type": item.type, "name": item.name, "business_name": item.business_name, "phone": item.phone, "email": item.email, "location": item.location, "product_id": item.product_id, "product": {"name": item.product.name} if item.product else None, "quantity": item.quantity, "message": item.message, "status": item.status, "created_at": item.created_at} for item in enquiries]


@router.patch("/admin/enquiries/{enquiry_id}")
def update_enquiry_status(enquiry_id: int, body: EnquiryStatusUpdate, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    enquiry = db.get(Enquiry, enquiry_id)
    if enquiry is None:
        raise HTTPException(status_code=404, detail="Enquiry not found")
    previous_status = enquiry.status
    enquiry.status = body.status
    record_admin_action(db, actor["sub"], "update_status", "enquiry", enquiry_id, {"from": previous_status, "to": body.status})
    db.commit()
    return {"id": enquiry.id, "status": enquiry.status}


@router.get("/admin/company")
def admin_company(db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    return {key: getattr((company := get_company_record(db)), key) for key in ("legal_name", "phone", "whatsapp", "email", "address", "city", "working_hours", "map_embed_url", "about")}


@router.put("/admin/company")
def update_company(body: CompanyUpdate, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    company = get_company_record(db)
    for key, value in body.model_dump().items():
        setattr(company, key, value)
    record_admin_action(db, actor["sub"], "update", "company", company.id)
    db.commit()
    return {key: getattr(company, key) for key in body.model_fields}


@router.get("/admin/gallery")
@router.get("/admin/gallery", response_model=list[GalleryOut])
def admin_gallery(db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    return db.scalars(select(GalleryImage).order_by(GalleryImage.id.desc())).all()


@router.post("/admin/gallery", status_code=status.HTTP_201_CREATED)
@router.post("/admin/gallery", response_model=GalleryOut, status_code=status.HTTP_201_CREATED)
def create_gallery_image(body: GalleryCreate, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    image = GalleryImage(**body.model_dump())
    db.add(image)
    db.flush()
    record_admin_action(db, actor["sub"], "create", "gallery_image", image.id, {"title": image.title})
    db.commit()
    db.refresh(image)
    return image


@router.delete("/admin/gallery/{image_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_gallery_image(image_id: int, db: Session = Depends(get_db), actor: dict = Depends(require_admin)):
    image = db.get(GalleryImage, image_id)
    if image is None:
        raise HTTPException(status_code=404, detail="Gallery image not found")
    title = image.title
    db.delete(image)
    record_admin_action(db, actor["sub"], "delete", "gallery_image", image_id, {"title": title})
    db.commit()


@router.post("/admin/images", status_code=status.HTTP_201_CREATED)
async def upload_image(file: UploadFile = File(...), actor: dict = Depends(require_admin)):
    contents = await file.read(settings.max_upload_bytes + 1)
    if len(contents) > settings.max_upload_bytes:
        raise HTTPException(status_code=413, detail="Image exceeds the 5 MB upload limit")
    try:
        with Image.open(BytesIO(contents)) as image:
            if image.format not in {"JPEG", "PNG", "WEBP"} or image.width * image.height > 40_000_000:
                raise HTTPException(status_code=415, detail="Upload a valid JPEG, PNG or WebP image")
            image.verify()
        with Image.open(BytesIO(contents)) as image:
            image.thumbnail((2400, 2400))
            if image.mode not in {"RGB", "RGBA"}:
                image = image.convert("RGBA" if "A" in image.getbands() else "RGB")
            filename = f"{uuid4().hex}.webp"
            directory = Path(settings.upload_dir)
            directory.mkdir(parents=True, exist_ok=True)
            image.save(directory / filename, "WEBP", quality=84, method=6)
    except (UnidentifiedImageError, OSError) as error:
        raise HTTPException(status_code=415, detail="Uploaded file is not a supported image") from error
    logger.info("admin_action actor=%s action=upload entity=image filename=%s", actor["sub"], filename)
    return {"url": f"/uploads/{filename}"}