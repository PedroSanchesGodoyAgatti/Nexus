"""Formato dos dados trocados com o front-end (mesmo contrato de frontend/js/api.js).

O FastAPI usa estas classes para validar o que chega e documentar a API em
http://localhost:8000/docs.
"""
from typing import Literal, Optional

from pydantic import BaseModel, Field, field_validator


class Article(BaseModel):
    """Notícia revisada pelo usuário (ou devolvida pela extração)."""
    title: str = Field("", max_length=500)
    subtitle: str = Field("", max_length=1_000)
    text: str = Field("", max_length=100_000)
    author: str = Field("", max_length=300)
    date: str = Field("", max_length=100)
    source: str = Field("", max_length=2_000)


class AnalyzeRequest(BaseModel):
    id: Optional[str] = Field(None, max_length=100)  # id gerado no navegador
    article: Article

    @field_validator("article")
    @classmethod
    def text_required(cls, article: Article) -> Article:
        if not article.text.strip():
            raise ValueError("O texto da notícia é obrigatório para a análise.")
        return article


class Verdict(BaseModel):
    level: Literal["false", "doubt", "ok"]
    label: str


class Point(BaseModel):
    """Ponto suspeito exibido na tela de resultado."""
    title: str
    description: str
    excerpt: str = ""


class AnalyzeResponse(BaseModel):
    score: int = Field(..., ge=0, le=100)   # "% de probabilidade de inconsistência"
    verdict: Verdict
    points: list[Point]
    engine: Literal["model", "heuristic"]   # quem calculou o score
    modelVersion: Optional[str] = None


class ExtractRequest(BaseModel):
    url: str = Field(..., min_length=1, max_length=2_000)


class FeedbackAnswers(BaseModel):
    pesquisou: Literal["sim", "nao"]
    veredito: Literal["verdadeira", "falsa"]
    analiseBoa: Literal["sim", "nao"]
    pontosUteis: Literal["sim", "nao"]


class FeedbackRequest(BaseModel):
    analysisId: str = Field(..., min_length=1, max_length=100)
    answers: FeedbackAnswers


class ContactRequest(BaseModel):
    name: str = Field(..., min_length=1, max_length=200)
    email: str = Field(..., pattern=r"^[^@\s]+@[^@\s]+\.[^@\s]+$", max_length=320)
    message: str = Field(..., min_length=1, max_length=5_000)
