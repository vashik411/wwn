from typing import Literal
from urllib.parse import urlparse

from pydantic import BaseModel, ConfigDict, EmailStr, Field, field_validator


class InputModel(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)


class CategoryCreate(InputModel):
    name: str = Field(min_length=2, max_length=120)


class CategoryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str


class ProductCreate(InputModel):
    name: str = Field(min_length=2, max_length=160)
    description: str | None = Field(default=None, max_length=2000)
    category_id: int = Field(gt=0)
    material: str | None = Field(default=None, max_length=160)
    sizes: list[str] = Field(default_factory=list, max_length=30)
    specifications: dict[str, str] = Field(default_factory=dict)
    image_url: str | None = Field(default=None, max_length=500)

    @field_validator("sizes")
    @classmethod
    def validate_sizes(cls, values):
        if any(len(value) > 80 for value in values):
            raise ValueError("Size entries must be 80 characters or fewer")
        return values

    @field_validator("specifications")
    @classmethod
    def validate_specs(cls, values):
        if len(values) > 30 or any(len(str(key)) > 80 or len(str(value)) > 300 for key, value in values.items()):
            raise ValueError("Specification entries exceed allowed limits")
        return values

    @field_validator("image_url")
    @classmethod
    def validate_image_url(cls, value):
        if value is None or value == "":
            return None
        if value.startswith("/uploads/"):
            return value
        parsed = urlparse(value)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError("Image URL must use HTTPS or a local uploads path")
        return value


class ProductOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    name: str
    description: str | None
    category_id: int
    category: CategoryOut
    material: str | None
    sizes: list[str]
    specifications: dict[str, str]
    image_url: str | None


class EnquiryCreate(InputModel):
    type: Literal["wholesale", "retail"]
    name: str = Field(min_length=2, max_length=120)
    business_name: str | None = Field(default=None, max_length=160)
    phone: str = Field(min_length=8, max_length=18, pattern=r"^[+0-9 ()-]+$")
    email: EmailStr | None = None
    location: str = Field(min_length=2, max_length=160)
    product_id: int | None = Field(default=None, gt=0)
    quantity: int | None = Field(default=None, ge=1, le=100_000_000)
    message: str | None = Field(default=None, max_length=2000)

    @field_validator("email", mode="before")
    @classmethod
    def blank_email_is_none(cls, value):
        return None if value == "" else value


class ContactCreate(InputModel):
    type: Literal["contact"] = "contact"
    name: str = Field(min_length=2, max_length=120)
    business_name: str | None = Field(default=None, max_length=160)
    phone: str = Field(min_length=8, max_length=18, pattern=r"^[+0-9 ()-]+$")
    email: EmailStr | None = None
    location: str = Field(min_length=2, max_length=160)
    product_id: int | None = Field(default=None, gt=0)
    quantity: int | None = Field(default=None, ge=1, le=100_000_000)
    message: str | None = Field(default=None, max_length=2000)

    @field_validator("email", mode="before")
    @classmethod
    def blank_email_is_none(cls, value):
        return None if value == "" else value


class CompanyUpdate(InputModel):
    legal_name: str = Field(min_length=2, max_length=160)
    phone: str = Field(default="", max_length=32)
    whatsapp: str = Field(default="", max_length=32)
    email: str = Field(default="", max_length=254)
    address: str = Field(default="", max_length=500)
    city: str = Field(default="", max_length=160)
    working_hours: str = Field(default="", max_length=200)
    map_embed_url: str = Field(default="", max_length=1000)
    about: str = Field(default="", max_length=2000)

    @field_validator("map_embed_url")
    @classmethod
    def validate_map_url(cls, value):
        if not value:
            return value
        parsed = urlparse(value)
        if parsed.scheme != "https" or parsed.hostname not in {"www.google.com", "google.com", "maps.google.com", "maps.app.goo.gl"}:
            raise ValueError("Map URL must be a valid Google Maps HTTPS URL")
        return value


class GalleryCreate(InputModel):
    title: str = Field(min_length=2, max_length=160)
    alt_text: str = Field(min_length=2, max_length=250)
    image_url: str = Field(min_length=1, max_length=500)

    @field_validator("image_url")
    @classmethod
    def validate_image_url(cls, value):
        if value.startswith("/uploads/"):
            return value
        parsed = urlparse(value)
        if parsed.scheme not in {"http", "https"} or not parsed.netloc:
            raise ValueError("Image URL must use HTTPS or a local uploads path")
        return value

class GalleryOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)
    id: int
    title: str
    alt_text: str
    image_url: str


class EnquiryStatusUpdate(InputModel):
    status: Literal["new", "contacted", "qualified", "closed"]


class LoginInput(InputModel):
    username: str = Field(min_length=1, max_length=120)
    password: str = Field(min_length=1, max_length=200)
