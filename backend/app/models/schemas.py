from typing import Optional
from pydantic import BaseModel, Field
CATS = ["Drainage","Solid Waste","Road Damage","Street Lighting","Water Supply","Public Sanitation","Public Infrastructure","Other"]
class ReportIn(BaseModel):  # no user_id/role: identity comes from the token
    title: str = Field(min_length=3, max_length=150)
    description: str = Field(min_length=5, max_length=3000)
    category: str
    city: str
    neighbourhood: Optional[str] = None
    address: Optional[str] = None
    latitude: float = Field(ge=-90, le=90)
    longitude: float = Field(ge=-180, le=180)
    formal_letter: Optional[str] = Field(default=None, max_length=20000)
class VerifyIn(BaseModel):
    status: str = Field(pattern="^(verified|rejected|more_info)$")

class CommunityDispatchIn(BaseModel):
    """Named routes selected by an administrator; n8n maps these to approved groups."""
    destinations: list[str] = Field(min_length=1, max_length=20)


class CommunityLetterDispatchIn(BaseModel):
    """A browser-generated letter for the approved n8n/Telegram delivery path."""
    destinations: list[str] = Field(min_length=1, max_length=20)
    tracking_id: str = Field(min_length=3, max_length=100)
    title: str = Field(min_length=3, max_length=150)
    description: str = Field(min_length=5, max_length=3000)
    category: str = Field(min_length=2, max_length=100)
    city: str = Field(min_length=2, max_length=120)
    neighbourhood: Optional[str] = Field(default=None, max_length=200)
    address: Optional[str] = Field(default=None, max_length=500)
    latitude: Optional[float] = Field(default=None, ge=-90, le=90)
    longitude: Optional[float] = Field(default=None, ge=-180, le=180)
    formal_letter: str = Field(min_length=20, max_length=20000)
    evidence_urls: list[str] = Field(default_factory=list, max_length=3)
