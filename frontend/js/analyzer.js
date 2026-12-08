/* ==========================================================================
   Nexus — analisador heurístico (MODO DEMONSTRAÇÃO)

   O QUE ISTO É
   Um conjunto de regras que procura, no texto, sinais de linguagem comuns em
   desinformação. Ele NÃO verifica se os fatos são verdadeiros: não consulta
   bases de dados, agências de checagem nem outras fontes. Uma notícia falsa
   escrita em tom sóbrio passa; uma notícia verdadeira escrita em tom alarmista
   é penalizada. Existe só para a interface funcionar sem servidor.

   COMO FUNCIONA
   1. Cada regra abaixo testa o texto (ou os metadados) e, se encontra o sinal,
      cria um "ponto suspeito" com um peso, uma explicação e o trecho em que o
      sinal aparece.

        Regra                               Peso
        Fonte não identificada              22
        Afirmação absoluta sem evidência    20
        Apelo ao compartilhamento           18
        Linguagem alarmista                 10 a 22 (cresce com a repetição)
        Formatação sensacionalista          14
        Opinião apresentada como fato       12
        Título desalinhado do texto         12
        Número sem fonte                    10
        Autoria/origem não informada        6 (1 campo) ou 12 (2+ campos)

   2. score = 8 + soma dos pesos, limitado entre 3 e 96.
      O "8" é uma base fixa; os limites evitam afirmar 0% ou 100%.
      ATENÇÃO: apesar de a tela exibir "% de probabilidade de inconsistência",
      esse número é uma soma de pesos escolhidos à mão, não uma probabilidade
      estatística. Com o modelo de IA no servidor, ele passa a ser de fato a
      probabilidade que o modelo atribui à classe "falsa".

   3. Veredito pelo score (função verdictFromScore):
        >= 60  Potencialmente Falsa
        >= 35  Inconclusiva
         < 35  Provavelmente Confiável

   4. Os pontos são ordenados por peso e a tela mostra no máximo 6.

   QUANDO HOUVER SERVIDOR
   Com API_BASE_URL preenchida em js/config.js, a análise vem do back-end
   FastAPI (backend/app/main.py → backend/app/model.py) e este arquivo deixa de
   ser usado, exceto verdictFromScore, que serve de apoio caso o servidor
   devolva só o score. As mesmas regras foram portadas para Python em
   backend/app/explanations.py, onde geram os pontos suspeitos que acompanham
   o score do modelo.

   Formato de saída (o mesmo esperado do servidor):
   { score: 0-100, verdict: { level: 'false'|'doubt'|'ok', label }, points: [{ title, description, excerpt }] }
   ========================================================================== */
window.NexusAnalyzer = (function () {
  'use strict';

  // Fim de palavra que também funciona com letras acentuadas.
  var END = '(?![A-Za-zÀ-ÿ])';
  function rx(body, flags) { return new RegExp(body, flags || 'i'); }

  var RX = {
    anonymous: rx('\\b(?:(?:segundo|de acordo com|conforme)\\s+(?:fontes|uma fonte|pessoas pr[oó]ximas|interlocutores|assessores|informa[cç][oõ]es de bastidores)|fontes?\\s+(?:an[oô]nimas?|ligadas|pr[oó]ximas|do governo|do planalto|de bras[ií]lia|que (?:preferiram|pediram)))' + END),
    alarmist: rx('\\b(?:alarmante|chocante|escandalos[oa]|esc[aâ]ndalo|absurd[oa]|revoltante|inacredit[aá]vel|catastr[oó]fic[oa]|cat[aá]strofe|desastros[oa]|terr[ií]vel|p[aâ]nico|devastador[a]?|assustador[a]?|bomb[aá]stic[oa]|explosiv[oa])s?' + END, 'gi'),
    absolute: rx('\\b(?:comprova(?:m|do|da|r)?|cura (?:total|definitiva)|100\\s?%|sem nenhuma d[uú]vida|definitivamente|garantid[oa]s?|milagros[oa]s?|milagre|nunca antes vist[oa]|todos os (?:m[eé]dicos|cientistas|especialistas))' + END),
    share: rx('\\b(?:compartilhe|repasse|divulgue|antes que (?:apaguem|tirem|censurem)|a (?:grande )?m[ií]dia (?:n[aã]o mostra|esconde)|o que n[aã]o querem que voc[eê] saiba|ningu[eé]m est[aá] falando)' + END),
    generic: rx('\\b(?:cr[ií]ticos (?:apontam|afirmam|dizem|alertam)|especialistas (?:alertam|afirmam|dizem)|muitos acreditam|h[aá] quem diga|comenta-se|dizem que)' + END),
    numbers: rx('\\b\\d+(?:[.,]\\d+)?\\s?(?:%|por cento|mil|milh[oõ]es|bilh[oõ]es)' + END),
    numberSource: rx('\\b(?:ibge|ipea|datafolha|segundo (?:o|a|os|as|dados)|de acordo com (?:o|a|os|as|dados)|levantamento|pesquisa (?:do|da)|estudo publicado|relat[oó]rio|banco central|minist[eé]rio)')
  };

  var STOPWORDS = ['para', 'sobre', 'apos', 'entre', 'mais', 'menos', 'como', 'diz', 'afirma', 'nova', 'novo', 'pode', 'vai', 'sera', 'contra', 'desde', 'ate', 'pelo', 'pela'];

  function normalize(s) {
    return String(s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // Trecho da frase em que o padrão aparece (com reticências se for longa).
  function excerptAt(text, index, length) {
    var start = index;
    while (start > 0 && !/[.!?\n]/.test(text[start - 1])) start--;
    var end = index + length;
    while (end < text.length && !/[.!?\n]/.test(text[end])) end++;
    var from = Math.max(start, index - 70);
    var to = Math.min(end, index + length + 90);
    var out = text.slice(from, to).replace(/\s+/g, ' ').trim();
    if (from > start) out = '…' + out;
    if (to < end) out = out + '…';
    return out;
  }

  function joinPt(items) {
    if (items.length <= 1) return items.join('');
    return items.slice(0, -1).join(', ') + ' e ' + items[items.length - 1];
  }

  function verdictFromScore(score) {
    if (score >= 60) return { level: 'false', label: 'Potencialmente Falsa' };
    if (score >= 35) return { level: 'doubt', label: 'Inconclusiva' };
    return { level: 'ok', label: 'Provavelmente Confiável' };
  }

  function analyze(article) {
    var text = String(article.text || '');
    var points = [];
    var m;

    function add(weight, title, description, excerpt) {
      points.push({ weight: weight, title: title, description: description, excerpt: excerpt || '' });
    }

    // 1. Fontes não identificadas
    if ((m = RX.anonymous.exec(text))) {
      add(22, 'Fonte não identificada',
        'A informação é atribuída a fontes sem nome e sem documento oficial que a confirme. Procure a mesma notícia em canais oficiais ou em outros veículos.',
        excerptAt(text, m.index, m[0].length));
    }

    // 2. Afirmações absolutas ou "milagrosas"
    if ((m = RX.absolute.exec(text))) {
      add(20, 'Afirmação absoluta sem evidência',
        'O texto apresenta uma conclusão definitiva sem citar o estudo, os dados ou a instituição que a sustentam. Pesquisas sérias costumam trazer ressalvas e referências.',
        excerptAt(text, m.index, m[0].length));
    }

    // 3. Apelo ao compartilhamento / discurso de "estão escondendo"
    if ((m = RX.share.exec(text))) {
      add(18, 'Apelo ao compartilhamento',
        'O texto pede que a mensagem seja espalhada ou sugere que algo está sendo escondido — padrão frequente em conteúdo enganoso.',
        excerptAt(text, m.index, m[0].length));
    }

    // 4. Linguagem alarmista
    var alarm = text.match(RX.alarmist) || [];
    if (alarm.length) {
      var words = alarm.map(function (w) { return w.toLowerCase(); })
        .filter(function (w, i, arr) { return arr.indexOf(w) === i; }).slice(0, 3);
      var first = text.search(rx(RX.alarmist.source, 'i'));
      add(Math.min(22, 10 + (alarm.length - 1) * 4), 'Linguagem alarmista',
        'Palavras de forte carga emocional (' + joinPt(words) + ') aparecem no texto. Esse recurso busca reação imediata em vez de informar.',
        excerptAt(text, first, alarm[0].length));
    }

    // 5. Opinião atribuída a grupo genérico
    if ((m = RX.generic.exec(text))) {
      add(12, 'Opinião apresentada como fato',
        'O trecho atribui uma avaliação a um grupo genérico, sem identificar quem disse nem em que se baseia.',
        excerptAt(text, m.index, m[0].length));
    }

    // 6. Números sem fonte
    if ((m = RX.numbers.exec(text)) && !RX.numberSource.test(text)) {
      add(10, 'Número sem fonte',
        'O texto cita números ou percentuais sem indicar de onde vêm os dados.',
        excerptAt(text, m.index, m[0].length));
    }

    // 7. Formatação sensacionalista (CAIXA ALTA / exclamações)
    var longWords = text.split(/[^A-Za-zÀ-ÿ]+/).filter(function (w) { return w.length >= 4; });
    var caps = longWords.filter(function (w) { return w === w.toUpperCase() && w !== w.toLowerCase(); });
    var exclamations = (text.match(/!/g) || []).length;
    if ((caps.length >= 3 && caps.length / Math.max(1, longWords.length) >= 0.1) || exclamations >= 3 || /!{2,}/.test(text)) {
      var idx = caps.length >= 3 ? text.indexOf(caps[0]) : text.indexOf('!');
      add(14, 'Formatação sensacionalista',
        'Excesso de palavras em caixa alta ou de pontos de exclamação, recurso usado para chamar atenção mais do que para informar.',
        idx >= 0 ? excerptAt(text, idx, 1) : '');
    }

    // 8. Título que não conversa com o texto
    var title = String(article.title || '');
    if (title && text.length >= 200) {
      var normText = normalize(text);
      var tokens = normalize(title).split(/[^a-z0-9]+/)
        .filter(function (t) { return t.length > 3 && STOPWORDS.indexOf(t) === -1; });
      if (tokens.length >= 3) {
        var found = tokens.filter(function (t) { return normText.indexOf(t.slice(0, Math.max(4, t.length - 2))) !== -1; }).length;
        if (found / tokens.length < 0.3) {
          add(12, 'Título desalinhado do texto',
            'Boa parte das palavras-chave do título não aparece no corpo da notícia. Títulos que prometem mais do que o texto entrega são típicos de caça-cliques.',
            title);
        }
      }
    }

    // 9. Metadados ausentes
    var missing = [];
    if (!String(article.author || '').trim()) missing.push('autor');
    if (!String(article.date || '').trim()) missing.push('data de publicação');
    if (!String(article.source || '').trim()) missing.push('fonte');
    if (missing.length) {
      add(missing.length >= 2 ? 12 : 6, 'Autoria ou origem não informada',
        'Faltam dados básicos para conferir a notícia: ' + joinPt(missing) + '. Matérias jornalísticas costumam informar quem escreveu, quando e onde foram publicadas.');
    }

    // Consolidação: ordena por peso, soma e limita o score (ver cabeçalho).
    points.sort(function (a, b) { return b.weight - a.weight; });
    var total = points.reduce(function (sum, p) { return sum + p.weight; }, 0);
    var score = Math.max(3, Math.min(96, Math.round(8 + total)));

    return {
      score: score,
      verdict: verdictFromScore(score),
      points: points.slice(0, 6).map(function (p) {
        return { title: p.title, description: p.description, excerpt: p.excerpt };
      })
    };
  }

  return { analyze: analyze, verdictFromScore: verdictFromScore };
})();
