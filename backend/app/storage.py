"""Gravação de análises, avaliações e mensagens de contato.

Versão simples: arquivos JSON Lines (um registro por linha) em backend/data/.
Serve para desenvolvimento e para o desafio. Em produção, mantenha as mesmas
funções e troque o corpo de _append() por um banco (PostgreSQL, Azure Cosmos
DB, Azure Table Storage...).

Por que guardar as análises: juntando analyses.jsonl e feedback.jsonl pelo
analysisId, vocês têm textos com o veredito do modelo e a opinião dos
usuários — material para avaliar e retreinar o modelo. As respostas dos
usuários são ruidosas, então passem por curadoria antes de virar rótulo.
"""
from __future__ import annotations

import json
import threading
from datetime import datetime, timezone
from typing import Any, Optional

from . import settings

_lock = threading.Lock()


def _append(name: str, record: dict[str, Any]) -> None:
    record = {"timestamp": datetime.now(timezone.utc).isoformat(), **record}
    settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
    line = json.dumps(record, ensure_ascii=False)
    with _lock, open(settings.DATA_DIR / f"{name}.jsonl", "a", encoding="utf-8") as file:
        file.write(line + "\n")


def log_analysis(analysis_id: Optional[str], article: dict, result: dict) -> None:
    _append("analyses", {"analysisId": analysis_id, "article": article, "result": result})


def save_feedback(analysis_id: str, answers: dict) -> None:
    _append("feedback", {"analysisId": analysis_id, "answers": answers})


def save_contact(contact: dict) -> None:
    _append("contact", contact)
