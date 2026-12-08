"""
=============================================================================
 AQUI ENTRA O MODELO DE IA DO NEXUS
=============================================================================
Este é o único arquivo do projeto que conhece o modelo. O resto do back-end
só usa três coisas daqui:

    model.load()                              carrega na subida do servidor
    model.ready                               True se há modelo carregado
    model.predict_false_probability(article)  P(notícia falsa), de 0 a 1

Como plugar o modelo de vocês:

 1. Coloque os artefatos treinados em backend/models/ e aponte a variável
    NEXUS_MODEL_PATH para eles:
      - scikit-learn: um arquivo .joblib ou .pkl com o Pipeline completo
        (vetorizador + classificador), salvo com joblib.dump(pipeline, ...)
      - Hugging Face: a pasta gerada por save_pretrained() (config.json,
        pesos e tokenizer)
 2. Defina NEXUS_MODEL_FALSE_LABEL com o rótulo que significa "falsa" no
    treino. Na subida, o log mostra os rótulos que o modelo conhece.
 3. Confira build_input(): ele precisa montar o texto EXATAMENTE como foi
    feito no treino.
 4. Se o modelo não é nenhum dos dois formatos acima (ONNX, PyTorch puro,
    um LLM, uma API externa...), escreva o carregamento em _load_custom() e a
    inferência em _predict_custom().

Sem NEXUS_MODEL_PATH, o servidor sobe sem modelo e a análise usa as regras
heurísticas de explanations.py (veja ALLOW_HEURISTIC_FALLBACK em settings.py).
"""
from __future__ import annotations

import logging
from pathlib import Path
from typing import Any, Optional

from . import settings
from .schemas import Article, Point

log = logging.getLogger("nexus.model")


def build_input(article: Article) -> str:
    """Monta o texto que vai para o modelo.

    IMPORTANTE: precisa ser igual ao pré-processamento usado no treino —
    mesmos campos, mesma ordem, mesmo separador, mesma limpeza (minúsculas,
    remoção de URLs, etc.). Se o modelo foi treinado só com o corpo da
    notícia, devolva apenas article.text. Diferenças aqui derrubam a
    acurácia em produção sem gerar nenhum erro visível.
    """
    parts = [article.title, article.subtitle, article.text]
    return "\n\n".join(part.strip() for part in parts if part and part.strip())


class NexusModel:
    def __init__(self, path: str, false_label: str):
        self.path = path
        self.false_label = false_label
        self.kind: Optional[str] = None   # "sklearn" | "huggingface" | "custom"
        self._model: Any = None

    @property
    def ready(self) -> bool:
        return self._model is not None

    # ------------------------------------------------------------------ load
    def load(self) -> None:
        """Chamado UMA vez, quando o servidor sobe (lifespan em main.py).

        Carregar o modelo a cada requisição deixaria cada análise lenta;
        aqui ele fica em memória e é reutilizado por todas as chamadas.
        """
        if not self.path:
            log.warning("NEXUS_MODEL_PATH não definido: a análise usará as regras heurísticas.")
            return

        path = Path(self.path)
        if path.suffix in (".joblib", ".pkl"):
            self.kind, self._model = "sklearn", self._load_sklearn(path)
            labels = [str(c) for c in self._model.classes_]
        elif path.is_dir() and (path / "config.json").exists():
            self.kind, self._model = "huggingface", self._load_huggingface(path)
            labels = [str(l) for l in self._model.model.config.id2label.values()]
        else:
            self.kind, self._model = "custom", self._load_custom(path)
            labels = None

        if labels is not None and self.false_label not in labels:
            raise RuntimeError(
                f"NEXUS_MODEL_FALSE_LABEL={self.false_label!r} não existe no modelo. "
                f"Rótulos disponíveis: {labels}"
            )
        log.info("Modelo %s carregado de %s (rótulos: %s)", self.kind, path, labels)

    def _load_sklearn(self, path: Path) -> Any:
        import joblib  # pip install scikit-learn joblib
        return joblib.load(path)

    def _load_huggingface(self, path: Path) -> Any:
        from transformers import pipeline  # pip install transformers torch
        # truncation corta textos acima de max_length tokens. Para notícias
        # longas, uma alternativa é dividir em trechos e fazer a média.
        return pipeline("text-classification", model=str(path), top_k=None,
                        truncation=True, max_length=512)

    def _load_custom(self, path: Path) -> Any:
        # >>> Carregamento de outro formato de modelo (ONNX, PyTorch, etc.) <<<
        raise NotImplementedError(
            f"Formato de modelo não reconhecido em {path}. "
            "Implemente NexusModel._load_custom() e _predict_custom() em app/model.py."
        )

    # --------------------------------------------------------------- predict
    def predict_false_probability(self, article: Article) -> float:
        """Probabilidade (0 a 1) de a notícia ser falsa ou inconsistente."""
        text = build_input(article)
        if self.kind == "sklearn":
            probability = self._predict_sklearn(text)
        elif self.kind == "huggingface":
            probability = self._predict_huggingface(text)
        else:
            probability = self._predict_custom(text)
        return min(1.0, max(0.0, float(probability)))

    def _predict_sklearn(self, text: str) -> float:
        classes = [str(c) for c in self._model.classes_]
        return self._model.predict_proba([text])[0][classes.index(self.false_label)]

    def _predict_huggingface(self, text: str) -> float:
        output = self._model(text)
        scores = output[0] if output and isinstance(output[0], list) else output
        return next(s["score"] for s in scores if str(s["label"]) == self.false_label)

    def _predict_custom(self, text: str) -> float:
        # >>> Inferência de outro formato de modelo; devolva P(falsa) <<<
        raise NotImplementedError("Implemente NexusModel._predict_custom() em app/model.py.")

    # --------------------------------------------------------------- explain
    def explain(self, article: Article) -> Optional[list[Point]]:
        """Opcional: pontos suspeitos produzidos pelo próprio modelo.

        Um classificador devolve só uma probabilidade; a tela precisa de
        pontos com explicação e trecho. Por isso main.py usa as regras de
        explanations.py quando este método devolve None. Se o modelo
        conseguir apontar trechos (atribuição de tokens com SHAP/LIME, ou um
        LLM pedindo JSON), devolva aqui uma lista de Point e ela será usada.
        """
        return None


# Instância única, compartilhada por todas as requisições.
model = NexusModel(settings.MODEL_PATH, settings.MODEL_FALSE_LABEL)
