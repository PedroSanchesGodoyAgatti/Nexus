"""Extração de notícia a partir de um link (UC03).

Precisa rodar no servidor: o navegador não consegue baixar páginas de outros
sites por causa do CORS. Baixamos o HTML com httpx e usamos o trafilatura
para separar título, autor, data e corpo do resto da página (menus,
anúncios, comentários).

Qualquer falha vira ExtractionError, que main.py devolve como HTTP 422. O
front-end entende o 422 como "não deu para ler a página" e oferece o
preenchimento manual, como pede o caso de uso.
"""
from __future__ import annotations

import ipaddress
import json
import socket
from urllib.parse import urljoin, urlsplit

import httpx
import trafilatura

from . import settings
from .schemas import Article

MIN_TEXT_CHARS = 200
MAX_REDIRECTS = 5
HEADERS = {
    "User-Agent": "Mozilla/5.0 (compatible; NexusBot/1.0)",
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "pt-BR,pt;q=0.9,en;q=0.5",
}
MONTHS = ["janeiro", "fevereiro", "março", "abril", "maio", "junho", "julho",
          "agosto", "setembro", "outubro", "novembro", "dezembro"]


class ExtractionError(Exception):
    """Mensagem pensada para aparecer para o usuário."""


def _check_public_url(url: str) -> None:
    """Proteção contra SSRF: só http/https e só endereços públicos.

    Sem esta checagem, qualquer pessoa poderia usar o /extract para fazer o
    servidor acessar a rede interna — inclusive o serviço de metadados da
    nuvem (169.254.169.254 no Azure), que expõe credenciais da máquina.
    """
    parts = urlsplit(url)
    if parts.scheme not in ("http", "https") or not parts.hostname:
        raise ExtractionError("Informe um link completo, começando com http:// ou https://.")
    try:
        port = parts.port or (443 if parts.scheme == "https" else 80)
        infos = socket.getaddrinfo(parts.hostname, port, proto=socket.IPPROTO_TCP)
    except (socket.gaierror, ValueError):
        raise ExtractionError("Não foi possível encontrar esse endereço.")
    for info in infos:
        ip = ipaddress.ip_address(info[4][0])
        if ip.version == 6 and ip.ipv4_mapped:
            ip = ip.ipv4_mapped
        if not ip.is_global:
            raise ExtractionError("Esse endereço não pode ser acessado pelo Nexus.")


def _download(url: str) -> bytes:
    """Baixa a página seguindo redirecionamentos, checando cada destino."""
    try:
        with httpx.Client(timeout=settings.EXTRACT_TIMEOUT_S, headers=HEADERS, follow_redirects=False) as client:
            for _ in range(MAX_REDIRECTS + 1):
                _check_public_url(url)
                with client.stream("GET", url) as response:
                    if response.is_redirect and response.headers.get("location"):
                        url = urljoin(url, response.headers["location"])
                        continue
                    if response.status_code in (401, 402, 403, 451):
                        raise ExtractionError("A página bloqueou a leitura automática (paywall ou acesso restrito).")
                    if response.status_code >= 400:
                        raise ExtractionError(f"A página respondeu com erro {response.status_code}.")
                    if "html" not in response.headers.get("content-type", "").lower():
                        raise ExtractionError("O link não aponta para uma página de notícia.")
                    body = bytearray()
                    for chunk in response.iter_bytes():
                        body.extend(chunk)
                        if len(body) > settings.EXTRACT_MAX_BYTES:
                            raise ExtractionError("A página é grande demais para ser lida.")
                    return bytes(body)
            raise ExtractionError("O link faz redirecionamentos demais.")
    except httpx.TimeoutException:
        raise ExtractionError("A página demorou demais para responder.")
    except httpx.HTTPError:
        raise ExtractionError("Não foi possível acessar a página.")


def _format_date(iso: str | None) -> str:
    """'2026-02-24' -> '24 de fevereiro de 2026' (como no protótipo)."""
    try:
        year, month, day = (int(part) for part in (iso or "").split("-")[:3])
        return f"{day} de {MONTHS[month - 1]} de {year}"
    except (ValueError, IndexError):
        return iso or ""


def parse_article(html: bytes | str, url: str) -> Article:
    """Separa os campos da notícia a partir do HTML já baixado."""
    raw = trafilatura.extract(html, url=url, output_format="json", with_metadata=True,
                              include_comments=False, favor_precision=True)
    data = json.loads(raw) if raw else {}
    title = (data.get("title") or "").strip()
    text = (data.get("text") or "").strip()
    # O <h1> costuma vir como primeira linha do corpo; o título já tem campo próprio.
    first_line, _, rest = text.partition("\n")
    if title and first_line.strip() == title:
        text = rest.strip()
    if len(text) < MIN_TEXT_CHARS:
        raise ExtractionError("Não encontramos o texto completo da notícia — a página pode ter paywall.")
    return Article(
        title=title[:500],
        # "excerpt" vem da meta description, que em portais de notícia costuma ser a linha fina.
        subtitle=(data.get("excerpt") or data.get("description") or "")[:1_000],
        text=text[:100_000],
        author=(data.get("author") or "")[:300],
        date=_format_date(data.get("date")),
        source=url,
    )


def extract_article(url: str) -> Article:
    url = url.strip()
    return parse_article(_download(url), url)
