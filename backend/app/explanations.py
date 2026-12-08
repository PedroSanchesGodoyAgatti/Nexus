"""Pontos suspeitos por regras — mesma lógica de frontend/js/analyzer.js.

Papel no servidor:
  - COM modelo: o score vem do modelo (model.py) e estas regras só geram os
    pontos suspeitos que explicam o resultado na tela, porque um
    classificador devolve apenas uma probabilidade.
  - SEM modelo: além dos pontos, heuristic_score() calcula o score
    (8 + soma dos pesos, entre 3 e 96), igual ao modo demonstração.

As regras não verificam fatos; detectam sinais de linguagem comuns em
desinformação. Os pesos estão em cada regra e no cabeçalho do analyzer.js.
"""
from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass

from .schemas import Article, Point


@dataclass
class Signal:
    weight: int
    title: str
    description: str
    excerpt: str = ""


END = r"(?!\w)"  # fim de palavra que também funciona depois de "%"


def _rx(body: str) -> re.Pattern:
    return re.compile(body, re.IGNORECASE)


ANONYMOUS = _rx(
    r"\b(?:(?:segundo|de acordo com|conforme)\s+(?:fontes|uma fonte|pessoas pr[oó]ximas|interlocutores|"
    r"assessores|informa[cç][oõ]es de bastidores)|fontes?\s+(?:an[oô]nimas?|ligadas|pr[oó]ximas|do governo|"
    r"do planalto|de bras[ií]lia|que (?:preferiram|pediram)))" + END
)
ALARMIST = _rx(
    r"\b(?:alarmante|chocante|escandalos[oa]|esc[aâ]ndalo|absurd[oa]|revoltante|inacredit[aá]vel|"
    r"catastr[oó]fic[oa]|cat[aá]strofe|desastros[oa]|terr[ií]vel|p[aâ]nico|devastador[a]?|assustador[a]?|"
    r"bomb[aá]stic[oa]|explosiv[oa])s?" + END
)
ABSOLUTE = _rx(
    r"\b(?:comprova(?:m|do|da|r)?|cura (?:total|definitiva)|100\s?%|sem nenhuma d[uú]vida|definitivamente|"
    r"garantid[oa]s?|milagros[oa]s?|milagre|nunca antes vist[oa]|todos os (?:m[eé]dicos|cientistas|especialistas))" + END
)
SHARE = _rx(
    r"\b(?:compartilhe|repasse|divulgue|antes que (?:apaguem|tirem|censurem)|a (?:grande )?m[ií]dia "
    r"(?:n[aã]o mostra|esconde)|o que n[aã]o querem que voc[eê] saiba|ningu[eé]m est[aá] falando)" + END
)
GENERIC = _rx(
    r"\b(?:cr[ií]ticos (?:apontam|afirmam|dizem|alertam)|especialistas (?:alertam|afirmam|dizem)|"
    r"muitos acreditam|h[aá] quem diga|comenta-se|dizem que)" + END
)
NUMBERS = _rx(r"\b\d+(?:[.,]\d+)?\s?(?:%|por cento|mil|milh[oõ]es|bilh[oõ]es)" + END)
NUMBER_SOURCE = _rx(
    r"\b(?:ibge|ipea|datafolha|segundo (?:o|a|os|as|dados)|de acordo com (?:o|a|os|as|dados)|levantamento|"
    r"pesquisa (?:do|da)|estudo publicado|relat[oó]rio|banco central|minist[eé]rio)"
)
STOPWORDS = {"para", "sobre", "apos", "entre", "mais", "menos", "como", "diz", "afirma", "nova", "novo",
             "pode", "vai", "sera", "contra", "desde", "ate", "pelo", "pela"}


def _normalize(value: str) -> str:
    decomposed = unicodedata.normalize("NFD", value.lower())
    return "".join(ch for ch in decomposed if unicodedata.category(ch) != "Mn")


def _excerpt_at(text: str, index: int, length: int) -> str:
    """Trecho da frase em que o sinal aparece (com reticências se for longa)."""
    start = index
    while start > 0 and text[start - 1] not in ".!?\n":
        start -= 1
    end = index + length
    while end < len(text) and text[end] not in ".!?\n":
        end += 1
    left, right = max(start, index - 70), min(end, index + length + 90)
    out = re.sub(r"\s+", " ", text[left:right]).strip()
    return ("…" if left > start else "") + out + ("…" if right < end else "")


def _join_pt(items: list[str]) -> str:
    return items[0] if len(items) == 1 else ", ".join(items[:-1]) + " e " + items[-1]


def find_signals(article: Article) -> list[Signal]:
    """Aplica todas as regras e devolve os sinais encontrados, do mais grave ao mais leve."""
    text = article.text or ""
    signals: list[Signal] = []

    # 1. Fonte não identificada
    if m := ANONYMOUS.search(text):
        signals.append(Signal(22, "Fonte não identificada",
            "A informação é atribuída a fontes sem nome e sem documento oficial que a confirme. "
            "Procure a mesma notícia em canais oficiais ou em outros veículos.",
            _excerpt_at(text, m.start(), len(m.group()))))

    # 2. Afirmação absoluta ou "milagrosa"
    if m := ABSOLUTE.search(text):
        signals.append(Signal(20, "Afirmação absoluta sem evidência",
            "O texto apresenta uma conclusão definitiva sem citar o estudo, os dados ou a instituição que "
            "a sustentam. Pesquisas sérias costumam trazer ressalvas e referências.",
            _excerpt_at(text, m.start(), len(m.group()))))

    # 3. Apelo ao compartilhamento / "estão escondendo"
    if m := SHARE.search(text):
        signals.append(Signal(18, "Apelo ao compartilhamento",
            "O texto pede que a mensagem seja espalhada ou sugere que algo está sendo escondido — padrão "
            "frequente em conteúdo enganoso.",
            _excerpt_at(text, m.start(), len(m.group()))))

    # 4. Linguagem alarmista (peso cresce com a repetição, até 22)
    alarm = list(ALARMIST.finditer(text))
    if alarm:
        words = list(dict.fromkeys(m.group().lower() for m in alarm))[:3]
        signals.append(Signal(min(22, 10 + (len(alarm) - 1) * 4), "Linguagem alarmista",
            f"Palavras de forte carga emocional ({_join_pt(words)}) aparecem no texto. Esse recurso busca "
            "reação imediata em vez de informar.",
            _excerpt_at(text, alarm[0].start(), len(alarm[0].group()))))

    # 5. Opinião atribuída a grupo genérico
    if m := GENERIC.search(text):
        signals.append(Signal(12, "Opinião apresentada como fato",
            "O trecho atribui uma avaliação a um grupo genérico, sem identificar quem disse nem em que se baseia.",
            _excerpt_at(text, m.start(), len(m.group()))))

    # 6. Números sem fonte
    if (m := NUMBERS.search(text)) and not NUMBER_SOURCE.search(text):
        signals.append(Signal(10, "Número sem fonte",
            "O texto cita números ou percentuais sem indicar de onde vêm os dados.",
            _excerpt_at(text, m.start(), len(m.group()))))

    # 7. Formatação sensacionalista (CAIXA ALTA / exclamações)
    long_words = re.findall(r"[^\W\d_]{4,}", text)
    caps = [w for w in long_words if w.isupper()]
    exclamations = text.count("!")
    if (len(caps) >= 3 and len(caps) / max(1, len(long_words)) >= 0.1) or exclamations >= 3 or "!!" in text:
        idx = text.find(caps[0]) if len(caps) >= 3 else text.find("!")
        signals.append(Signal(14, "Formatação sensacionalista",
            "Excesso de palavras em caixa alta ou de pontos de exclamação, recurso usado para chamar atenção "
            "mais do que para informar.",
            _excerpt_at(text, idx, 1) if idx >= 0 else ""))

    # 8. Título que não conversa com o texto
    title = article.title or ""
    if title and len(text) >= 200:
        norm_text = _normalize(text)
        tokens = [t for t in re.split(r"[^a-z0-9]+", _normalize(title)) if len(t) > 3 and t not in STOPWORDS]
        if len(tokens) >= 3:
            found = sum(1 for t in tokens if t[: max(4, len(t) - 2)] in norm_text)
            if found / len(tokens) < 0.3:
                signals.append(Signal(12, "Título desalinhado do texto",
                    "Boa parte das palavras-chave do título não aparece no corpo da notícia. Títulos que "
                    "prometem mais do que o texto entrega são típicos de caça-cliques.", title))

    # 9. Metadados ausentes
    missing = [label for label, value in (("autor", article.author), ("data de publicação", article.date),
                                          ("fonte", article.source)) if not (value or "").strip()]
    if missing:
        signals.append(Signal(12 if len(missing) >= 2 else 6, "Autoria ou origem não informada",
            f"Faltam dados básicos para conferir a notícia: {_join_pt(missing)}. Matérias jornalísticas "
            "costumam informar quem escreveu, quando e onde foram publicadas."))

    signals.sort(key=lambda s: s.weight, reverse=True)
    return signals


def heuristic_score(signals: list[Signal]) -> int:
    """Score sem modelo: 8 + soma dos pesos, limitado entre 3 e 96."""
    return max(3, min(96, round(8 + sum(s.weight for s in signals))))


def to_points(signals: list[Signal], limit: int = 6) -> list[Point]:
    return [Point(title=s.title, description=s.description, excerpt=s.excerpt) for s in signals[:limit]]
