import secrets
from io import BytesIO

import pytest
from fastapi.testclient import TestClient
from PIL import Image
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.core.security import hash_password
from app.database.session import Base, get_db
from app.main import app
from app.api import routes


@pytest.fixture
def client(monkeypatch, tmp_path):
    engine = create_engine("sqlite://", connect_args={"check_same_thread": False}, poolclass=StaticPool)
    testing_sessions = sessionmaker(bind=engine, autoflush=False, expire_on_commit=False)
    Base.metadata.create_all(bind=engine)

    def override_get_db():
        database = testing_sessions()
        try:
            yield database
        finally:
            database.close()

    app.dependency_overrides[get_db] = override_get_db
    monkeypatch.setattr(routes.settings, "admin_username", "test-admin")
    monkeypatch.setattr(routes.settings, "admin_password_hash", hash_password(secrets.token_urlsafe(24)))
    monkeypatch.setattr(routes.settings, "upload_dir", str(tmp_path / "uploads"))
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=engine)
    engine.dispose()


def test_public_catalogue_company_and_security_headers(client):
    assert client.get("/api/health").json() == {"status": "ok"}
    assert client.get("/api/products").json() == []
    assert client.get("/api/gallery").json() == []
    assert client.get("/api/company").json()["legal_name"] == "WEAL WIRE NETTING"
    assert client.get("/api/products").headers["x-content-type-options"] == "nosniff"
    assert client.get("/api/admin/products").status_code == 401


def test_enquiry_rejects_invalid_phone_without_echoing_input(client):
    response = client.post("/api/enquiries", json={"type": "retail", "name": "Test Customer", "phone": "<script>", "location": "Pune"})
    assert response.status_code == 422
    assert "<script>" not in response.text


def test_admin_cookie_csrf_and_product_crud(client):
    password = secrets.token_urlsafe(24)
    monkeypatch_password = hash_password(password)
    routes.settings.admin_password_hash = monkeypatch_password
    login = client.post("/api/admin/login", json={"username": "test-admin", "password": password})
    assert login.status_code == 200
    assert "admin_session" in login.cookies
    assert "admin_session" not in login.json()
    assert client.get("/api/admin/me").json()["role"] == "admin"

    csrf_token = client.cookies.get("csrf_token")
    blocked = client.post("/api/admin/categories", json={"name": "Test category"})
    assert blocked.status_code == 403
    created_category = client.post("/api/admin/categories", json={"name": "Test category"}, headers={"X-CSRF-Token": csrf_token})
    assert created_category.status_code == 201
    created_product = client.post("/api/admin/products", json={"name": "Test pole", "category_id": created_category.json()["id"], "sizes": [], "specifications": {}}, headers={"X-CSRF-Token": csrf_token})
    assert created_product.status_code == 201
    assert client.get("/api/products/" + str(created_product.json()["id"])).json()["name"] == "Test pole"
    created_image = client.post("/api/admin/gallery", json={"title": "Test gallery image", "alt_text": "Verified company image", "image_url": "/uploads/test.webp"}, headers={"X-CSRF-Token": csrf_token})
    assert created_image.status_code == 201
    assert client.get("/api/gallery").json()[0]["title"] == "Test gallery image"

    rejected_upload = client.post("/api/admin/images", files={"file": ("fake.png", b"MZ executable", "image/png")}, headers={"X-CSRF-Token": csrf_token})
    assert rejected_upload.status_code == 415
    image_buffer = BytesIO()
    Image.new("RGB", (8, 8), "green").save(image_buffer, format="PNG")
    uploaded = client.post("/api/admin/images", files={"file": ("valid.png", image_buffer.getvalue(), "image/png")}, headers={"X-CSRF-Token": csrf_token})
    assert uploaded.status_code == 201
    assert uploaded.json()["url"].startswith("/uploads/")