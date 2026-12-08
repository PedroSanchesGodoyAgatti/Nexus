"""Configuração do back-end, lida de variáveis de ambiente.

Nada aqui precisa ser editado no código: defina as variáveis no terminal, no
arquivo .env do seu deploy ou nas configurações do serviço de nuvem.
"""
import os
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent  # .../nexus/backend


def _env_list(name: str, default: str) -> list[str]:
    return [item.strip() for item in os.getenv(name, default).split(",") if item.strip()]


def _env_bool(name: str, default: bool) -> bool:
    return os.getenv(name, str(default)).strip().lower() in ("1", "true", "yes", "sim")


# --- Modelo de IA (veja app/model.py) ----------------------------------------
# Caminho do modelo treinado: arquivo .joblib/.pkl (scikit-learn) ou pasta de
# um modelo Hugging Face. Vazio = sem modelo.
MODEL_PATH = os.getenv("NEXUS_MODEL_PATH", "")
# Rótulo que significa "notícia falsa" no treino (ex.: "1", "fake", "FALSA").
MODEL_FALSE_LABEL = os.getenv("NEXUS_MODEL_FALSE_LABEL", "1")
# Versão gravada junto de cada análise, para saber qual modelo respondeu.
MODEL_VERSION = os.getenv("NEXUS_MODEL_VERSION", "dev")
# Sem modelo carregado: true = usa as regras heurísticas (bom para
# desenvolvimento); false = responde 503 (recomendado em produção).
ALLOW_HEURISTIC_FALLBACK = _env_bool("NEXUS_ALLOW_HEURISTIC_FALLBACK", True)

# Cortes do veredito sobre o score 0-100. Calibre com o conjunto de validação.
THRESHOLD_FALSE = float(os.getenv("NEXUS_THRESHOLD_FALSE", "60"))
THRESHOLD_DOUBT = float(os.getenv("NEXUS_THRESHOLD_DOUBT", "35"))

# --- Web ---------------------------------------------------------------------
# Origens autorizadas a chamar a API quando o front-end é servido à parte.
CORS_ORIGINS = _env_list(
    "NEXUS_CORS_ORIGINS",
    "http://localhost:3000,http://localhost:8080,http://127.0.0.1:3000,http://127.0.0.1:8080",
)
# Pasta do front-end. Se existir, o FastAPI também serve o site em "/".
FRONTEND_DIR = Path(os.getenv("NEXUS_FRONTEND_DIR", str(BACKEND_DIR.parent / "frontend")))

# --- Fase do produto ----------------------------------------------------------
# false = FASE 1: sem leitura automática de sites; a rota /api/extract nem é
#         criada e o trafilatura não é carregado.
# true  = FASE 2: /api/extract lê o link (app/extractor.py). No site, ligue
#         também LINK_EXTRACTION: true em frontend/js/config.js.
ENABLE_EXTRACTION = _env_bool("NEXUS_ENABLE_EXTRACTION", False)

# --- Dados e extração --------------------------------------------------------
DATA_DIR = Path(os.getenv("NEXUS_DATA_DIR", str(BACKEND_DIR / "data")))
EXTRACT_TIMEOUT_S = float(os.getenv("NEXUS_EXTRACT_TIMEOUT", "10"))
EXTRACT_MAX_BYTES = int(os.getenv("NEXUS_EXTRACT_MAX_BYTES", str(5 * 1024 * 1024)))
