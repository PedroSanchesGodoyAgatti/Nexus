"""Servidor do Nexus (FastAPI).

Rodar em desenvolvimento, dentro de backend/:
    uvicorn app.main:app --reload --port 8000

Rotas (todas sob /api; documentação interativa em /docs):
    POST /api/extract   link -> campos da notícia          (UC03, só na fase 2)
    POST /api/analyze   notícia -> score, veredito, pontos (UC01, UC02, UC03)
    POST /api/feedback  respostas do questionário          (UC07, UC08)
    POST /api/contact   formulário de contato da landing
    GET  /api/health    status e se o modelo está carregado

Se a pasta ../frontend existir, o site também é servido em "/", então
front-end e API ficam no mesmo endereço e não há CORS envolvido.
"""
from __future__ import annotations

import logging
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.staticfiles import StaticFiles
from starlette.exceptions import HTTPException as StarletteHTTPException

from . import explanations, settings, storage
from .model import model
from .schemas import (AnalyzeRequest, AnalyzeResponse, Article, ContactRequest,
                      ExtractRequest, FeedbackRequest, Verdict)

logging.basicConfig(level=logging.INFO, format="%(asctime)s %(levelname)s %(name)s: %(message)s")
log = logging.getLogger("nexus")


@asynccontextmanager
async def lifespan(app: FastAPI):
    model.load()  # o modelo é carregado uma única vez, na subida
    yield


app = FastAPI(title="Nexus API", version="1.0.0", lifespan=lifespan)

# Necessário só quando o front-end roda em outro endereço (ex.: npx serve).
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_methods=["GET", "POST"],
    allow_headers=["Content-Type"],
)


# O front-end lê a mensagem de erro do campo "message" (frontend/js/api.js).
@app.exception_handler(StarletteHTTPException)
async def http_error(request: Request, exc: StarletteHTTPException):
    return JSONResponse({"message": str(exc.detail)}, status_code=exc.status_code)


# Dados inválidos viram 400. O 422 fica reservado para "não deu para ler a
# página" no /extract, que é como o front-end decide oferecer o preenchimento manual.
@app.exception_handler(RequestValidationError)
async def validation_error(request: Request, exc: RequestValidationError):
    first = exc.errors()[0] if exc.errors() else {}
    message = str(first.get("msg", "Dados inválidos.")).removeprefix("Value error, ")
    return JSONResponse({"message": message}, status_code=400)


api = APIRouter(prefix="/api")


def verdict_for(score: int) -> Verdict:
    if score >= settings.THRESHOLD_FALSE:
        return Verdict(level="false", label="Potencialmente Falsa")
    if score >= settings.THRESHOLD_DOUBT:
        return Verdict(level="doubt", label="Inconclusiva")
    return Verdict(level="ok", label="Provavelmente Confiável")


@api.get("/health")
def health():
    return {"status": "ok", "model": model.ready,
            "modelVersion": settings.MODEL_VERSION if model.ready else None,
            "extraction": settings.ENABLE_EXTRACTION}


# "def" (e não "async def") de propósito: o FastAPI roda a função num pool de
# threads, então uma inferência pesada de CPU não trava as outras requisições.
@api.post("/analyze", response_model=AnalyzeResponse)
def analyze(req: AnalyzeRequest) -> AnalyzeResponse:
    article = req.article
    signals = explanations.find_signals(article)

    if model.ready:
        # ======== O MODELO DE IA ENTRA AQUI (implementação em app/model.py) ========
        try:
            probability = model.predict_false_probability(article)
        except Exception:
            log.exception("Falha na inferência do modelo")
            raise HTTPException(500, "Falha ao executar o modelo de análise.")
        # Limita a 1–99% para a tela nunca afirmar certeza absoluta.
        score = max(1, min(99, round(probability * 100)))
        points = model.explain(article) or explanations.to_points(signals)
        engine, version = "model", settings.MODEL_VERSION
    elif settings.ALLOW_HEURISTIC_FALLBACK:
        score = explanations.heuristic_score(signals)
        points = explanations.to_points(signals)
        engine, version = "heuristic", None
    else:
        raise HTTPException(503, "O modelo de análise está indisponível no momento.")

    result = AnalyzeResponse(score=score, verdict=verdict_for(score), points=points,
                             engine=engine, modelVersion=version)
    storage.log_analysis(req.id, article.model_dump(), result.model_dump())
    return result


# FASE 2 — leitura automática de links. Na fase 1 (NEXUS_ENABLE_EXTRACTION
# desligada) a rota não é criada: o site não a chama e um POST nela dá erro.
if settings.ENABLE_EXTRACTION:
    from .extractor import ExtractionError, extract_article

    @api.post("/extract", response_model=Article)
    def extract(req: ExtractRequest) -> Article:
        try:
            return extract_article(req.url)
        except ExtractionError as error:
            raise HTTPException(422, str(error))


@api.post("/feedback")
def feedback(req: FeedbackRequest):
    storage.save_feedback(req.analysisId, req.answers.model_dump())
    return {"ok": True}


@api.post("/contact")
def contact(req: ContactRequest):
    storage.save_contact(req.model_dump())
    return {"ok": True}


app.include_router(api)

# Precisa vir depois das rotas da API: o que não for /api/... cai no site.
if settings.FRONTEND_DIR.is_dir():
    app.mount("/", StaticFiles(directory=settings.FRONTEND_DIR, html=True), name="frontend")
