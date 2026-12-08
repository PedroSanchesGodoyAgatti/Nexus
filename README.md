# Nexus

## Seu assistente na busca pela verdade

O **Nexus** é um projeto de inteligência artificial para apoiar a leitura crítica de notícias e reduzir o compartilhamento impulsivo de conteúdos potencialmente enganosos.

A proposta não é decidir pelo leitor se uma notícia é verdadeira ou falsa. O Nexus apresenta indicadores sobre o texto, o tom emocional, o sensacionalismo, as fontes e outros sinais que podem ajudar a pessoa a investigar melhor antes de confiar ou compartilhar uma informação.

> O Nexus não decide pelo leitor. Ele devolve tempo e evidências para que a razão prevaleça sobre a indignação digital.

## Contexto

O projeto foi desenvolvido no contexto da **Residência em IA — First Challenge**. O trabalho reúne pesquisa sobre desinformação, preparação de corpus, análise exploratória, treinamento de modelos de aprendizado de máquina e desenvolvimento de um protótipo web com extensão para navegador.

## Problema

Notícias falsas podem circular rapidamente, sobretudo quando usam linguagem emocional, títulos sensacionalistas e argumentos que confirmam crenças prévias. Um classificador que simplesmente mostra os rótulos “verdadeiro” ou “falso” pode criar uma falsa sensação de certeza e fazer com que o usuário deixe de verificar a informação por conta própria.

O Nexus foi pensado como uma alternativa mais transparente: em vez de substituir a avaliação humana, a ferramenta oferece sinais e perguntas para estimular o pensamento crítico.

## Objetivos

- Apoiar a análise crítica de notícias durante a navegação na web.
- Identificar padrões linguísticos associados a conteúdos potencialmente enganosos.
- Exibir indicadores compreensíveis em vez de depender apenas de um veredito binário.
- Incentivar a verificação de fontes, autoria, datas e outras evidências.
- Avaliar o comportamento dos usuários antes e depois do uso da ferramenta.
- Documentar vieses, limitações, decisões técnicas e riscos éticos do sistema.

## Como a solução funciona

O fluxo planejado do Nexus é:

1. O usuário acessa uma notícia pelo site ou pela extensão do navegador.
2. O sistema recebe o conteúdo textual necessário para a análise.
3. O texto passa por limpeza e normalização.
4. O modelo extrai características linguísticas e calcula indicadores.
5. A interface apresenta sinais de atenção, como tom emocional, sensacionalismo, características do texto e informações sobre fontes.
6. O usuário usa esses indicadores para decidir se deve pesquisar mais antes de confiar ou compartilhar a notícia.

O sistema não deve ser interpretado como um mecanismo de checagem factual automática. Um score de modelo mede padrões aprendidos nos dados de treinamento; ele não comprova a veracidade dos fatos descritos na notícia.

## Dados e preparação do corpus

O projeto utiliza o **Fake.br-Corpus** e prevê a integração de um corpus adicional com notícias publicadas entre 2018 e 2023.

Durante a análise dos dados, foram identificados riscos que afetam a generalização do modelo:

- diferenças de tamanho entre textos de classes distintas;
- duplicação de notícias ou de checagens sobre o mesmo assunto;
- concentração temática e temporal dos dados;
- uso de pistas artificiais, como capitalização e palavras presentes em textos de checagem;
- possibilidade de o modelo aprender características da fonte em vez do conteúdo da notícia.

Para reduzir esses riscos, o plano do projeto inclui normalização do tamanho dos textos, remoção de duplicatas, separação por pares ou assuntos, revisão das características utilizadas e avaliação separada por corpus.

## Aprendizado de máquina

O projeto utiliza técnicas supervisionadas e não supervisionadas.

### Técnicas supervisionadas

Foram testados modelos como:

- Regressão Logística;
- SVM calibrado;
- Extra Trees.

A representação textual utiliza TF-IDF, combinada com características linguísticas e medidas extraídas dos textos. O modelo final deve ser escolhido considerando desempenho, calibração, interpretabilidade e comportamento fora do domínio dos dados de treinamento.

### Técnica não supervisionada

O projeto prevê o uso de **K-Means** para investigar agrupamentos relacionados ao estilo de escrita. Essa análise pode ajudar a identificar padrões nos textos sem depender diretamente dos rótulos de treinamento.

## Avaliação

A avaliação não deve se limitar à acurácia. O projeto prevê o registro de:

- precisão e recall por classe;
- F1-score;
- matriz de confusão;
- curva de calibração;
- Brier score;
- teste com notícias atuais e de temas diferentes dos dados de treinamento;
- visualizações sobre tamanho dos textos, clusters, termos relevantes e erros do modelo.

A calibração é especialmente importante porque uma probabilidade calculada pelo modelo não deve ser apresentada como certeza factual.

## Validação com usuários

O projeto prevê uma avaliação com participantes reais, comparando o comportamento das mesmas pessoas antes e depois do uso do Nexus.

O protocolo planejado considera:

1. leitura de um conjunto de notícias sem o auxílio da ferramenta;
2. registro da confiança e da intenção de compartilhar cada conteúdo;
3. leitura de notícias equivalentes com o Nexus;
4. repetição das perguntas;
5. comparação das mudanças de comportamento, incluindo a decisão de pesquisar mais.

O objetivo é medir usabilidade e possíveis mudanças na tomada de decisão. A quantidade de participantes, o identificador anônimo e o consentimento devem ser documentados antes da execução do teste.

## Arquitetura e tecnologias

- **Linguagem:** Python
- **API:** FastAPI
- **Aprendizado de máquina:** scikit-learn
- **Processamento de linguagem:** spaCy e técnicas de normalização textual
- **Representação textual:** TF-IDF
- **Banco de dados:** PostgreSQL, com uso de Neon no protótipo publicado
- **Interface:** aplicação web responsiva
- **Extensão:** Manifest V3
- **Hospedagem do MVP:** Render
- **Gestão:** fluxo Kanban com divisão entre IA, backend, frontend, DevOps e prototipagem

## Estrutura recomendada do repositório

```text
nexus/
├── README.md
├── backend/
│   ├── app/
│   ├── models/
│   ├── preprocessing/
│   ├── requirements.txt
│   └── README.md
├── frontend/
│   ├── src/
│   └── README.md
├── extension/
│   ├── manifest.json
│   └── src/
├── notebooks/
│   ├── eda/
│   ├── supervised/
│   └── unsupervised/
├── data/
│   └── README.md
├── docs/
│   ├── metodologia.md
│   ├── etica-e-privacidade.md
│   ├── validacao.md
│   └── decisoes-tecnicas.md
├── reports/
├── tests/
└── .gitignore
```

Datasets completos, arquivos temporários, credenciais, bancos locais e modelos muito grandes não devem ser versionados diretamente. O repositório deve indicar como obter os dados e armazená-los localmente.

## Limitações conhecidas

O Nexus pode falhar diante de notícias bem escritas, conteúdos de temas pouco representados no treinamento e textos que usam padrões linguísticos diferentes dos dados conhecidos.

O modelo também pode reproduzir vieses do corpus. Por isso, a interface precisa explicar o que cada indicador mede, o que ele não mede e quais dados são enviados e armazenados durante a análise.

A privacidade é parte do produto. O texto analisado é enviado ao servidor no protótipo atual, e análises, avaliações e contatos podem ser armazenados no banco de dados. Essa informação deve aparecer de forma clara para o usuário, com consentimento adequado e revisão das práticas de retenção de dados conforme a LGPD.


## Materiais do projeto

- [Repositório do site]([https://github.com/belkiss-lino/nexus](https://github.com/PedroSanchesGodoyAgatti/Nexus))
- [Pasta de documentação no Google Drive](https://drive.google.com/drive/folders/1No_2WkfbyOqm55C0GkzCAxVk6XqCPPZH?usp=drive_link)
- [Apresentação e materiais finais](https://drive.google.com/drive/folders/1M0WRppKxx7cKUNcgEIrfjvUhrDHZlltd?usp=sharing)

## Equipe

Os materiais do projeto registram a participação de:

- Belkiss Lino
- Bruno Landim
- Luan Rufino
- Maria Stella Dias Barbosa
- Pedro Henrique Sanches Agatti Godoy
- Rodrigo da Silva Canario
