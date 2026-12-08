
Residência em IA
FIRST CHALLENGE




Proposta de Desenvolvimento de uma Ferramenta para o Combate de Notícias Falsas - Nexus





Belkiss Lino 
Bruno Landim
Luan Rufino
Maria Stella Dias Barbosa
Pedro Henrique Sanches Agatti Godoy





2026

Sumário
Sumário	2
Problema	3
Objetivo de Nosso Projeto	6
Objetivos Gerais	6
Objetivos Específicos	6
Proposta de Projeto Final	7
Cronograma	9
Cronograma de Desenvolvimento do MVP	9
Fluxo de Trabalho e Subdivisões da Equipe	11
Divisão das Etapas de uma Tarefa	11
Subdivisões do Grupo em Tarefas	11
Metodologia	12
Guiding Questions	12
Análise Exploratória dos Dados	16
Aprendizado Supervisionado	17
Aprendizado Não Supervisionado	18
Tecnologias Utilizadas	19
Arquitetura e Tecnologias Utilizadas em Nosso Projeto	19
Interface	19
Casos de Uso	19
Interfaces (Figma)	24
Interface WEB	24
Interface MOBILE	27
Links Importantes	28
Referências Bibliográficas	29





Problema
A Crise Epistêmica da Desinformação e o Impacto Social
A proliferação sistemática de conteúdos manipulados ou deliberadamente fabricados — fenômeno amplamente categorizado sob o termo fake news ou desinformação — transcendeu o âmbito do mero ruído informacional para se consolidar como uma ameaça estrutural às democracias contemporâneas, à saúde pública e à estabilidade socioeconômica global. Segundo o Global Risks Report do Fórum Econômico Mundial, a desinformação e a má informação figuram sistematicamente entre os riscos globais mais severos a curto prazo, situando-se no topo das ameaças com potencial de desestabilização institucional em escala planetária.
A escala e a dinâmica de propagação desse fenômeno foram dimensionadas empiricamente em um estudo seminal publicado na revista Science por pesquisadores do Massachusetts Institute of Technology (MIT) (Vosoughi, Roy, & Aral, 2018). Analisando um corpus de aproximadamente 126 mil cascatas de notícias compartilhadas por cerca de 3 milhões de usuários no Twitter ao longo de mais de uma década, os pesquisadores demonstraram quantitativamente a disparidade entre a verdade e a falsidade:
A falsidade difunde-se significativamente mais rápido, mais fundo e de forma mais ampla do que a verdade em todas as categorias temáticas analisadas (política, ciência, economia, terrorismo e desastres).
Notícias falsas apresentam probabilidade 70% maior de serem compartilhadas do que notícias verdadeiras.
Enquanto uma narrativa factual raramente alcança mais de 1.000 pessoas, o percentil superior (1%) das cascatas de notícias falsas atinge rotineiramente entre 1.000 e 100.000 destinatários.
A velocidade de contágio da falsidade é cerca de seis vezes superior à de fatos comprovados, com destaque para temas políticos, onde essa assimetria é ainda mais pronunciada.
O estudo demonstrou ainda que essa discrepância não decorre preponderantemente de redes automatizadas de bots, mas do comportamento de usuários reais, estimulados pelo ineditismo (novelty) e pela forte carga emocional dos dados fabricados.
No cenário brasileiro, essa conjuntura ganha contornos de vulnerabilidade crítica devido ao padrão de consumo hiperconectado, fortemente ancorado em redes sociais e mensageiros instantâneos privados. De acordo com o Reuters Institute Digital News Report, o Brasil figura com frequência entre os líderes mundiais em índices de desconfiança e apreensão com a veracidade de informações consumidas online, com taxas de preocupação que superam a marca de 70% dos entrevistados.
As repercussões práticas desse ecossistema são severas e mensuráveis: desorientação em momentos de calamidade climática, crises sanitárias agravadas pela queda na adesão a campanhas vacinais, polarização afetiva disfuncional e contínua erosão da confiança nas instituições democráticas e no debate público.
O Fator Psicológico: O "Elefante", o "Condutor" e o Autoengano Moral
O cerne da resiliência da desinformação não reside unicamente nos algoritmos de engajamento ou na opacidade das redes de distribuição, mas na própria constituição cognitiva humana. Grande parte das abordagens convencionais incorre no erro de tratar a desinformação pelo prisma ingênuo do "modelo do déficit informacional", pressupondo que a aceitação de uma falsidade decorre da mera falta de acesso a fontes verificadas e que a simples apresentação de uma correção objetiva seria suficiente para sanar o juízo do leitor. A psicologia moral contemporânea demonstra que a mente humana não funciona sob essa lógica estritamente racional.
Em sua obra A Mente Moralista: Por que pessoas boas são divididas por política e religião (2012), o psicólogo social Jonathan Haidt desconstrói a premissa iluminista do raciocínio desinteressado. Haidt propõe a metáfora da mente dividida entre o Elefante e o seu Condutor:
"A mente é dividida em partes que às vezes entram em conflito. Como um condutor nas costas de um elefante, ambos têm sua vontade. O condutor representa os processos controlados, principalmente o raciocínio consciente; o elefante representa os processos automáticos, especialmente as intuições, reações viscerais e emoções morais. O condutor serve ao elefante, e não o contrário."
— Jonathan Haidt, The Righteous Mind (2012).
Segundo o modelo intuicionista social formulado por Haidt, as avaliações morais e de plausibilidade são primariamente intuitivas (o Elefante reage de forma imediata, atraído ou repelido por narrativas que confirmam seus vínculos de lealdade, medos intrínsecos e identidades grupais). O Condutor — associado à capacidade de articulação lógica, argumentação consciente e pensamento crítico — não opera como um juiz imparcial, mas como um assessor de imprensa ou advogado de defesa post-hoc. Seu papel evolutivo prioritário consiste em forjar justificativas verossímeis para embasar as decisões e crenças pré-determinadas pelo Elefante.
Esse mecanismo delineia duas posturas psicológicas assimétricas diante da informação:
A postura de validação complacente ("Posso acreditar nisso?"): Quando o indivíduo é confrontado com uma narrativa que favorece seus interesses morais, valida seus preconceitos ou ataca um grupo adversário, a mente adota a pergunta interna "Posso acreditar nisso?". Nesse estado, a barreira probatória exigida é mínima: qualquer elemento de verossimilhança aparente, rumor sem comprovação ou detalhe anedótico é admitido como suficiente pelo Condutor para conceder o aval de verdade.
A postura de refutação defensiva ("Sou obrigado a acreditar nisso?"): Inversamente, ao deparar-se com fatos objetivos ou desmentidos formais que contrariam suas inclinações, a mente adota a pergunta "Sou obrigado a acreditar nisso?". Aqui, a barreira de aceitação torna-se quase insuperável. O Condutor vasculha ativamente o conteúdo em busca de qualquer brecha, deslize retórico ou suspeita de viés na fonte para justificar o descarte imediato do fato e manter a integridade da crença do Elefante.
As Limitações das Respostas Dogmáticas e a Necessidade de Novos Paradigmas
Compreender o primado do Elefante sobre o Condutor elucida por que intervenções convencionais frequentemente falham ou geram efeitos adversos, como o fenômeno do tiro pela culatra (backfire effect).
Mecanismos que adotam respostas puramente dogmáticas ou rotulações opacas (classificadores binários do tipo "caixa-preta", que simplesmente carimbam um conteúdo como "FALSO" ou "ENGANOSO" sem detalhar a mecânica de inferência) colidem frontalmente com o instinto de defesa do usuário. Quando uma autoridade externa ou um algoritmo fechado decreta que uma notícia que a pessoa anseia aceitar é ilegítima, o Condutor não acata a decisão passivamente; ele imediatamente formula teses compensatórias ("o checador é enviesado", "trata-se de censura ideológica", "o algoritmo foi desenhado para ocultar a verdade").
Esse cenário expõe um gargalo metodológico expressivo no ecossistema de combate à desinformação: sistemas que não demonstram os vetores concretos e os padrões suspeitos da composição textual falham em engajar o raciocínio deliberativo do leitor. Diante da incapacidade humana de neutralizar intuitivamente seus próprios vieses de confirmação, torna-se premente a formulação de ferramentas analíticas que respeitem os limites da cognição, oferecendo elementos transparentes, verificáveis e desagregados capazes de dar suporte efetivo ao raciocínio crítico — temática que delineará a proposta tecnológica apresentada no capítulo subsequente



Objetivo de Nosso Projeto

Objetivos Gerais
Desenvolver uma extensão de navegador fundamentada em Inteligência Artificial que atue como suporte cognitivo à navegação web, identificando e mensurando indicadores textuais e estruturais em tempo real para apresentar evidências e divergências informacionais ao usuário, abstendo-se explicitamente de rotular de forma binária o conteúdo como verdadeiro ou falso, mesmo diante de alta probabilidade de inverdades. 	

Objetivos Específicos
O sistema realiza a medição de indicadores textuais e estruturais, distinguindo-os explicitamente da restrição de veracidade. 
Levantar, caracterizar e criticar os corpora disponíveis em língua portuguesa, documentando seus vieses temático, temporal, político e de formato.
Construir um pipeline reprodutível e versionado de extração e limpeza de dados que opere sobre HTML real desde o início do desenvolvimento.
Treinar e comparar modelos supervisionados de detecção de indicadores, selecionando não o de maior acurácia isolada, mas o de melhor relação entre desempenho, calibração e interpretabilidade.
Aplicar técnicas não supervisionadas para agrupamento de coberturas e detecção de anomalia estilística.
Avaliar o sistema com métricas de desempenho, de calibração e de generalização fora do domínio de treino.


Descrição do Projeto
Proposta de Projeto Final
Uma extensão de navegador que auxilia usuários a avaliar criticamente informações encontradas na internet, apresentando indicadores, evidências, fontes e possíveis divergências/incongruências, sem classificar diretamente a informação como verdadeira ou falsa, em caso de alta probabilidade de inverdades nas informações apresentadas.

Qual o Nicho Específico de usuários que pretendemos atingir?
Leitor brasileiro de notícias online, abrangendo público jovem, adulto e idoso. 

Que tipo de informação/texto será analisado?
Páginas de notícias de veículos jornalísticos brasileiros, em português. Conteúdo textual da matéria e seus metadados (título, autor, data, veículo). Podemos listar também o público fora do escopo: Redes sociais e mensagens encaminhadas, Conteúdo em vídeo ou áudio, Conteúdo atrás de paywall, Idiomas além do português.
Quais características do produto garantirão que o mesmo não faça o julgamento da notícia no lugar do usuário?
Presença ou ausência de fontes;
Diversidade e divergência de fontes;
Data e autoria da publicação;
Linguagem emocional ou sensacionalista;
Existência de informações sem evidências;
Similaridade com padrões encontrados na base de dados.
Onde a extensão vai funcionar?
Em navegadores baseados no Chromium; 

Quando o usuário estiver em uma página de notícias, o que e como a extensão vai analisar?
A aplicação analisará todo o HTML da página a fim de encontrar o corpo principal do texto na página e seus elementos adjacentes, e é a partir desses dados já “limpos” que a IA trabalhará em cima;

Como será Inicializada a análise?
A análise em si, não deve ser feita a depender de uma ação direta do usuário como o click de um botão na interface, mas “rodar” automaticamente toda vez que o mesmo acessar uma página de notícia. Agora, o acesso do resultado dessas análises devem estar disponíveis para visualização com um click do ícone da extensão na barra superior do navegador, além de pop ups que incitem o usuário a fazê-lo;



A API poderá ser disponibilizada a fim de ser Integrada em outros serviços (vide redes sociais e blogs) ?
Não em um primeiro momento, mas essa possibilidade pode ser explorada a posteriori condicionado ao sucesso do funcionamento de um MVP;
Investigação CBL: Guiding Questions




Cronograma
	Cronograma de Desenvolvimento do MVP
	Semana 1: Concepção, Escopo e Arquitetura do Projeto
Objetivo: Estabelecer as bases metodológicas do projeto e definir o escopo inicial. 
Tarefas realizadas
Tarefa 1: Construção da metodologia de trabalho;   
Tarefa 2: Alinhamento de escopo e planejamento inicial;  
Entregáveis Gerados: Documento de metodologia inicial validado e aprovado;

Semana 2: Seleção e Preparação do Dataset
Objetivo: Iniciar o ciclo de dados e formalizar a arquitetura e documentação do projeto. 
Tarefas realizadas: 
Tarefa 1: Preparação do DataSet (limpeza e estruturação inicial);  
 Tarefa 2: Atualização da Documentação Técnica (Semana 2).
Entregáveis Gerados:  DataSet estruturado para exploração e documentação atualizada.

Semana 3: Análise Exploratória e e Começo da Definição das Tecnologias de Servidor
Objetivo: Realizar a análise dos dados do projeto e pesquisar a infraestrutura de backend/servidor.   
Tarefas realizadas
01: Análise Exploratória dos Dados (EDA);   
02: Pesquisas e Definição de Infraestrutura para o Servidor;  
03: Início da Prototipação e Validação de Interface Web.  
Entregáveis Gerados:  Relatório de análise exploratória e diretrizes de infraestrutura definidas.

Semana 4: Modelo Supervisionado e Interface
Objetivo: Desenvolver os modelos supervisionados e início do desenvolvimento da interface.
Tarefas realizadas:
	01: Seleção e implementação dos Modelos supervisionados
	02: Comparação dos Resultados entre os Modelos
	03:  Início da criação d
Aprendizado Supervisionado (desenvolvimento dos primeiros modelos);   
Entregáveis Gerados:
	Protótipo no Figma;
	

Semana 5: Aprendizado Não Supervisionado e Desenvolvimento do FrontEnd;
Objetivo: Desenvolver os modelos Não Supervisionados e o desenvolvimento da interface FrontEnd
Tarefas realizadas:
01: Preparação e configuração do Servidor da aplicação;  
02: Instalação e Configuração do Banco de Dados no servidor;  
03: Conclusão do protótipo da interface de usuário. 
Entregáveis Gerados: 
link para test do Servidor: https://nexus-extensao-pura.onrender.com/api/health 

Semana 6: Integração do Modelo de IA com a API
Objetivo: O Objetivo essa semana é a integração de todos os módulos e documentos que até a semana foram tratados como 
Tarefas realizadas
01: Criação do Crawler / pipeline de coleta de dados; 
02: Desenvolvimento da Interface Web.
​03: Integração de Módulos e Testagem do MVP; 
04: Repositório GIT com todo o projeto devidamente organizado; 
Entregáveis Gerados: 
	Repositório do GIT devidamente organizado;
	Servidor acesso ao servidor da aplicação plenamente funcional através do link: https://nexus-40ot.onrender.com/ 
	


Semana 7: Validação com grupo de usuários e Finalização da Documentação
Objetivo: Consolidar a documentação final do projeto e homologar a entrega da primeira versão funcional. 
Tarefas realizadas:
01: Finalização da Documentação técnica e de usuário;  
02: Correções de bugs decorrentes da validação;  
03: Preparação do ambiente de produção e encerramento da fase de MVP. 
04: Preparação e participação do evento de Apresentação Final a ser Realizada no dia 08/10/2026;
Entregáveis Gerados:  
Documentação completa finalizada;
MVP completamente funcional acessível por em nuvem;


Fluxo de Trabalho e Subdivisões da Equipe
	Divisão das Etapas de uma Tarefa
Backlog (O que precisa ser feito): Repositório central de todas as tarefas planejadas, desde a coleta dos dados até o design da interface da extensão. 
A Fazer (To Do): Seleção das prioridades definidas para o ciclo de trabalho atual (como o treinamento do modelo supervisionado). 
Em Andamento (In Progress): Tarefas que estão ativamente sendo desenvolvidas. 
Revisão e Testes (Code Review): Etapa onde o código desenvolvido será validado em conjunto, garantindo a integração correta entre a IA e a extensão. 
Concluído (Done): Funcionalidades testadas, integradas e prontas para a apresentação.
Subdivisões do Grupo em Tarefas
	BackEnd - Caio, Maia Estela e Rodrigo
	DevOps - Luan
	Prototipagem - Luan
Programação Frontend - Bellkiss e Bruno Landim
	Inteligência Artificial - Todos os membros do Grupo

	



Metodologia
	Guiding Questions
1. Introdução, Contextualização e Fundamentos de IA
Como a desinformação se manifesta na era digital e por que a Inteligência Artificial é essencial para combatê-la?
A desinformação em massa gera impactos sociais, políticos e econômicos severos. O uso de sistemas automatizados de inteligência artificial justifica-se por superar amplamente a capacidade de escala da checagem de fatos tradicional humana. Esses projetos podem ter como meta tanto a classificação direta de notícias individuais quanto o rastreamento e detecção de campanhas coordenadas de boatos.
  
O que são Transformers e Large Language Models (LLMs), e como operam na detecção de desinformação?
Transformers são uma arquitetura de rede neural baseada no mecanismo de "atenção" que revolucionou o processamento de texto e serve de base para as principais IAs atuais. Nativamente estruturados com autoatenção (Self-Attention), permitem capturar contextos textuais longos.
LLMs (modelos de grande escala como GPT, BERT e LLaMA) podem ser usados tanto para gerar notícias falsas realistas quanto para analisar o contexto semântico e detectá-las.
  
O que é Fine-Tuning (Ajuste Fino) e como ele é aplicado em modelos pré-treinados?
É o processo de pegar um modelo que já foi pré-treinado em uma grande massa de dados e treiná-lo adicionalmente em um conjunto de dados específico (como um dataset de fake news). Envolve a especialização de parâmetros e técnicas de congelamento de camadas (freezing) de um modelo fundacional genérico para adaptá-lo ao domínio de combate à desinformação.

2. Abordagem A: Modelo Supervisionado (Classificação Direta)
O que é Análise Exploratória de Dados (EDA) Supervisionada e como analisar o balanceamento de classes e métricas textuais?
Consiste na análise estatística da proporção entre registros reais e falsos na base histórica (utilizando bibliotecas como Pandas) para identificar e mitigar vieses de predição. Também compreende o estudo da distribuição métrica por classe, como o comprimento dos textos (fake news tendem a possuir distribuições mais curtas e diretas) e a contagem de termos alarmistas por categoria.
  
Como funcionam a Tokenização, a Robustez Adversarial e os Embeddings Dinâmicos em PLN?
A tokenização divide o texto em pedaços menores (palavras, sílabas ou caracteres). Estratégias baseadas em sub-palavras (como BPE ou WordPiece) conferem robustez adversarial contra erros propositais e substituições alfanuméricas (ex: v4c1n4) criadas para burlar filtros. Embeddings transformam textos em números (vetores), permitindo capturar relações semânticas. Em versões dinâmicas e contextuais, palavras idênticas recebem representações vetoriais distintas dependendo da intenção e do contexto circundante.
  
O que é Vazamento de Dados (Data Leakage) e como a Estilometria auxilia na classificação?
O vazamento de dados é prevenido ao garantir que a vetorização e o cálculo de frequências ocorram exclusivamente na base de treino, sendo aplicados de forma cega na validação.A estilometria e análise de sentimentos extraem o tom emocional (subjetividade, medo, urgência) e o estilo de escrita, correlacionando-os diretamente aos rótulos de falso ou verdadeiro para identificar o sensacionalismo típico.
  
Como estruturar as partições de dados, hiperparâmetros e mitigar Overfitting e Underfitting?
Utiliza-se divisão estratificada (Stratified K-Fold) entre Treino, Validação e Teste para manter distribuições idênticas de classes. Os hiperparâmetros (taxa de aprendizado com decay, tamanho de lote e épocas) são definidos antes do treino para guiar o aprendizado.
  
O Underfitting (subajuste) ocorre quando o modelo é simples demais e não aprende os padrões. O Overfitting (sobreajuste) ocorre quando a IA decora o treino e perde a generalização; sua mitigação envolve regularização (Dropout, Weight Decay L2) para impedir que decore entidades sazonais.

3. Abordagem B: Modelo Não Supervisionado (Agrupamento e Descoberta)
Qual a função dos Algoritmos de Agrupamento (Clustering) e da Modelagem de Tópicos?
Modelos de clustering como K-Means, DBSCAN e HDBSCAN realizam a segmentação espacial de dados brutos sem rótulos para identificar ondas de boatos e redes de bots de forma autônoma. Técnicas de modelagem de tópicos, como LDA (Latent Dirichlet Allocation) e BERTopic, extraem a temática latente de milhares de textos simultaneamente sem necessidade de intervenção humana.
  
Como a EDA não supervisionada avalia densidade espacial e N-grams?
Analisa o espalhamento e densidade natural da massa textual bruta para mapear a existência de textos idênticos republicados massivamente por fontes distintas. O mapeamento global de N-grams rastreia estatisticamente termos e padrões combinatórios idênticos que se repetem de maneira síncrona em múltiplos canais digitais.
  
Por que aplicar Stopwords Customizadas, Redução de Dimensionalidade e Normalização L2?
Stopwords customizadas e filtros estilísticos removem jargões jornalísticos e termos neutros, forçando o algoritmo a agrupar textos pela essência narrativa da fraude, e não pelo estilo da redação.
  
Redutores como UMAP ou t-SNE contornam a maldição da dimensionalidade de embeddings densos de LLMs, viabilizando o cálculo de distâncias espaciais. A normalização L2 padroniza a magnitude dos vetores, permitindo que a similaridade de cosseno aproxime notícias curtas e longas com o mesmo teor.
  
Como definir o número de clusters, tratar ruídos/outliers e lidar com Concept Drift?
A quantidade ótima de grupos é definida por métodos matemáticos como o Método do Cotovelo (Elbow Method) e inicializações como K-Means++. Outliers e notícias avulsas legítimas são filtrados para não poluir os agrupamentos de campanhas coordenadas. O monitoramento de Concept Drift (deriva de conceito) é necessário porque narrativas falsas evoluem rapidamente no tempo, exigindo rotinas contínuas de re-treinamento.

4. Métricas de Avaliação, Interface (GUI) e Governança
Quais métricas validam o modelo supervisionado e como ponderar Precisão vs. Recall?
A validação utiliza a Matriz de Confusão para mapear Verdadeiros Positivos (VP), Verdadeiros Negativos (VN), Falsos Positivos (FP) e Falsos Negativos (FN). A acurácia geral mede acertos totais, mas pode ser enganosa em bases desbalanceadas. O foco em Precisão reduz FP para evitar censura indevida de notícias legítimas; o foco em Recall reduz FN para impedir o escape de notícias perigosas. O F1-Score (média harmônica entre ambos) serve como métrica robusta de balanço.
  
Como é validado o modelo não supervisionado e como operam o Silhouette Score e a Auditoria Humana?
O Coeficiente de Silhueta (Silhouette Score) calcula matematicamente a coesão interna e a separação externa dos agrupamentos, atestando se os clusters estão bem isolados e densos. Em conjunto, aplica-se auditoria qualitativa humana, na qual analistas e checadores avaliam amostras dos clusters para confirmar se eles representam campanhas coordenadas reais.
  
Quais elementos compõem a GUI e a Explicabilidade de IA (XAI)?
A interface pode ser desenvolvida com frameworks ágeis como Streamlit ou Gradio, integrando campos de entrada textual, raspagem automatizada via URL (web scraping) e botões de inferência. A explicabilidade (XAI) engloba mapas térmicos coloridos (highlighting) para indicar quais termos ativaram o mecanismo de atenção do Transformer, além de painéis com percentuais e probabilidades de confiança preditiva.
  
Quais são os desafios éticos, a auditoria de vieses e as aplicações de mercado dessas ferramentas?
A governança exige auditoria algorítmica constante sobre as bases de dados para evitar que a IA reproduza vieses históricos ou incorra em censura ideológica direcionada.
  
As soluções podem ser implementadas como extensões de navegador para usuários finais, sistemas automatizados de moderação interna em redes sociais ou ferramentas analíticas de apoio em redações jornalísticas.




Características linguísticas e temática usadas na análise do Nexus v2
1. Como as características são extraídas
O Nexus v2 calcula as características linguísticas sobre o texto processado de cada registo. No pipeline descrito, esse texto já passou pela limpeza e pelo corte por par: quando há um par de notícias, os textos são ajustados ao tamanho da notícia mais curta do par. O spaCy em português identifica tokens, frases e classes gramaticais; regras adicionais do código contam sinais como pontuação, URLs, negações e expressões de pedido ao leitor.
Para as taxas por 100 palavras, considera-se como palavra cada token que não seja espaço nem sinal de pontuação, segundo a tokenização do spaCy. Seja N o número desses tokens e V o número de verbos e auxiliares identificados pelo spaCy. As proporções são calculadas no texto da notícia, e não são julgamentos sobre a veracidade do conteúdo.
O modelo final do Nexus v2 usa 20 características numéricas. As features caixa_alta, pausalidade, atribuicao, numeros, subordinacao, fontes_vagas e prova_redes são calculadas ou consideradas no desenvolvimento, mas não fazem parte da lista final de 20. A nova feature categoria_assunto, criada por palavras-chave, é uma proposta exploratória separada e também não está incorporada ao modelo final.

2. As 20 características numéricas do modelo final 
Features numéricas usadas no modelo final do Nexus v2

index
Nº
Feature
Nome no código
Como é calculada
O que descreve
0
1
Emotividade
emotividade
(adjetivos + advérbios) ÷ (substantivos + verbos)
Relação entre palavras que qualificam/modificam e palavras de conteúdo. Não mede diretamente sentimento.
1
2
Adjetivos
adjetivos
100 × número de adjetivos ÷ número de palavras
Percentagem de palavras classificadas pelo spaCy como adjetivos.
2
3
Advérbios
adverbios
100 × número de advérbios ÷ número de palavras
Percentagem de palavras classificadas pelo spaCy como advérbios.
3
4
Substantivos
substantivos
100 × (substantivos comuns + nomes próprios) ÷ número de palavras
Percentagem de palavras classificadas como substantivos ou nomes próprios.
4
5
Verbos
verbos
100 × (verbos + auxiliares) ÷ número de palavras
Percentagem de palavras classificadas pelo spaCy como verbos ou auxiliares.
5
6
Subjuntivo e imperativo
subj_imperativo
100 × verbos no subjuntivo ou imperativo ÷ total de verbos
Frequência de formas verbais que o spaCy identifica como subjuntivo ou imperativo.
6
7
Verbos modais
modais
100 × verbos com lema 'poder', 'dever' ou 'precisar' ÷ total de verbos
Frequência desses três verbos, associados a possibilidade, necessidade ou obrigação.
7
8
Pronomes eu/você
pron_1_2_sing
100 × ocorrências da lista definida no código ÷ número de palavras
Formas selecionadas como 'eu', 'me', 'meu', 'tu' e 'você', reconhecidas como pronome ou determinante.
8
9
Pronomes nós/nosso
pron_1_plural
100 × ocorrências da lista definida no código ÷ número de palavras
Formas selecionadas como 'nós', 'nos', 'conosco' e 'nosso/nossa'.
9
10
Pronomes em geral
pronomes
100 × pronomes identificados pelo spaCy ÷ número de palavras
Percentagem de palavras classificadas pelo spaCy como pronomes.
10
11
Exclamações
exclamacoes
100 × número de sinais '!' ÷ número de palavras
Frequência de pontos de exclamação por 100 palavras.
11
12
Pausas
pausas
(vírgulas + ponto e vírgula + dois-pontos) ÷ número de frases
Média desses sinais de pontuação por frase.
12
13
Tamanho médio das frases
frase_media
Número de palavras ÷ número de frases
Número médio de palavras por frase, segundo a segmentação do spaCy.
13
14
Tamanho médio das palavras
palavra_media
Soma do comprimento dos tokens ÷ número de palavras
Comprimento médio dos tokens considerados palavras, em caracteres.
14
15
Diversidade de vocabulário
diversidade
MATTR: média da proporção de palavras diferentes em janelas de até 50 palavras
Estimativa da variedade de vocabulário, aproximadamente entre 0 e 1.
15
16
Links
links
100 × ocorrências de 'http://', 'https://' ou 'www.' ÷ número de palavras
Frequência de marcadores de URL. Não avalia se o link é confiável.
16
17
Condicional
condicional
100 × verbos identificados no modo condicional ÷ total de verbos
Percentagem de verbos que o spaCy identifica com morfologia condicional.
17
18
Interrogações
interrogacoes
100 × número de sinais '?' ÷ número de palavras
Frequência de pontos de interrogação por 100 palavras.
18
19
Negações
negacoes
100 × ocorrências da lista de negação ÷ número de palavras
Conta formas como 'não', 'nunca', 'jamais', 'nem', 'nada' e 'ninguém'.
19
20
Pedidos de ação
chamados
100 × pedidos identificados ÷ número de palavras
Conta expressões como 'compartilhe', 'envie' e verbos no imperativo fora de citações.




3. Como interpretar as taxas
A conversão de contagens em percentagens por 100 palavras (ou por total de verbos ) permite comparar textos de comprimentos diferentes com mais justiça do que comparar apenas contagens absolutas. Há exceções deliberadas: frase_media, palavra_media, diversidade e pausas usam unidades próprias, indicadas na tabela.
As features numéricas são posteriormente imputadas quando necessário, padronizadas e limitadas a uma faixa para que valores extremos não dominem a contribuição do bloco. No pipeline final, esse bloco recebe o peso definido pelo Nexus v2 antes de ser combinado com o TF‑IDF. Assim, as características linguísticas complementam os padrões lexicais do texto; não substituem a leitura nem a verificação das fontes.
4. Feature temática experimental: categoria_assunto
Além das 20 features numéricas, foi proposta uma variável temática chamada categoria_assunto. Ela procura atribuir uma categoria com base em listas explícitas de palavras e expressões no texto, sem usar o rótulo fake/true. A taxonomia inicial inclui Política e eleições, Saúde e medicina, Economia e finanças, Segurança e justiça, Religião, Esportes, Educação, Ciência e tecnologia, Meio ambiente e clima, Cultura e entretenimento e Sociedade e serviços públicos.
A regra conta palavras-chave distintas. Se houver pelo menos dois sinais e uma categoria tiver a maior contagem, atribui essa categoria; se houver empate no maior valor, atribui “Multitemática”; se os sinais forem insuficientes, atribui “Indeterminada”.
Esta variável é experimental: não é uma anotação oficial dos corpora, não foi incluída nas 20 colunas do modelo final e pode confundir assunto mencionado com assunto principal. Antes de a incorporar ao classificador, é necessário rever exemplos, medir a cobertura e comparar o modelo com e sem essa variável usando validação cruzada agrupada e o teste reservado intacto.
5. Características auxiliares que não entram no modelo final
•caixa_alta: proporção de tokens escritos inteiramente em maiúsculas. Foi excluída porque os corpora não preservam a capitalização da mesma forma; poderia revelar a origem do corpus, não a classe.
•pausalidade: sinais de pontuação por frase, em contagem mais ampla. No v2 foi substituída por pausas, que conta vírgula, ponto e vírgula e dois-pontos, pois parte da pontuação foi perdida no FakeTrueBr.
•atribuicao: ocorrências de verbos como “disse”, “afirmou” e “informou”, e de “segundo”, por 100 tokens. Foi deixada de fora porque a direção da associação mudava entre corpora.
•numeros: tokens que contêm algarismos por 100 tokens. Foi testada, mas não permaneceu entre as selecionadas para o modelo final.
•subordinacao: conectivos que o spaCy classifica como subordinativos por 100 tokens. Também não permaneceu na lista final selecionada.
•fontes_vagas: padrões como “moradores afirmam” ou “segundo especialistas”, por 100 tokens. Foi excluída porque é uma regra aproximada e pouco frequente.
•prova_redes: expressões como “circula nas redes” ou “viralizou”, por 100 tokens. Foi excluída por frequência e capacidade discriminativa insuficientes no desenvolvimento descrito.
6. Limites e interpretação responsável
As features descrevem propriedades superficiais ou gramaticais do texto. Uma notícia verdadeira pode conter muitas exclamações, e uma notícia falsa pode ter estilo formal, frases longas e referências a fontes. As associações aprendidas refletem os corpora e os rótulos disponíveis; não provam causalidade e não verificam se as alegações são factuais.
Por esse motivo, o resultado deve ser apresentado como apoio à reflexão crítica, acompanhado de explicações e incentivo à verificação independente de autoria, data, evidências e fontes.
 


Análise Exploratória dos Dados




Nos dois corpora, as distribuições de comprimento das notícias fake e true são bastante semelhantes. No Fake.br, a mediana parece estar em torno de 150 palavras; no FakeTrueBr, em torno de 90. Assim, a diferença mais visível neste gráfico está entre os corpora: os textos do Fake.br tendem a ser mais longos do que os do FakeTrueBr. Dentro de cada corpus, não se observa uma diferença evidente de comprimento entre fake e true.
Essa semelhança entre fake e true é esperada, em parte, porque o Nexus v2 ajusta os textos de cada par ao tamanho da notícia mais curta. Portanto, o gráfico não demonstra, por si só, que o modelo não use o comprimento como sinal; mostra que, após esse corte, os comprimentos de fake e true são parecidos. Além disso, a escala vertical dos dois painéis é diferente. Se quiseres comparar diretamente os comprimentos entre corpora, recomenda-se usar a mesma escala nos dois painéis e informar o número de notícias de cada grupo.



O gráfico apresenta a quantidade de notícias fake e true por assunto, juntando os dados de treino dos corpora Fake.br e FakeTrueBr. As categorias mais numerosas são Indeterminada (3.058 notícias) e Política e eleições (2.326), seguidas por Segurança e justiça (917). As restantes categorias têm menos exemplos; várias têm menos de 200 notícias. Visualmente, Política e eleições e Segurança e justiça têm mais registos true do que fake, enquanto Indeterminada apresenta mais registos fake. Essas diferenças descrevem a composição deste conjunto de dados e não demonstram que um assunto seja, por si só, mais verdadeiro ou mais falso.



O gráfico apresenta, separadamente para Fake.br e FakeTrueBr, os termos e bigramas mais associados a cada rótulo nos dados de treino. A escala horizontal mostra a razão entre as frequências dos termos nos documentos fake e true, em escala logarítmica de base 2. Barras à direita indicam termos relativamente mais frequentes em notícias fake; barras à esquerda, termos relativamente mais frequentes em notícias true. Por exemplo, um valor de +1 corresponde aproximadamente ao dobro da frequência relativa em fake; −1, ao dobro em true.
Os termos que mais distinguem as classes não são iguais nos dois corpora. No FakeTrueBr, por exemplo, aparecem no lado fake expressões como “urgente”, “mande” e “repassem”, enquanto no Fake.br aparecem outros termos. Essa diferença sugere que os padrões lexicais podem depender não só do rótulo, mas também do corpus, do estilo de publicação e do modo como os textos foram recolhidos.


O gráfico mostra o F1 do modelo para as classes fake e true dentro de cada assunto, calculado no conjunto de teste reservado. Visualmente, o F1 fica próximo de 0,9 ou acima na maioria dos assuntos apresentados. A diferença mais evidente parece estar em Educação: o F1 da classe fake é mais baixo (cerca de 0,8), enquanto o da classe true é próximo de 0,9. Isso sugere que, neste teste, o modelo teve mais dificuldade em equilibrar precisão e recall para identificar notícias fake classificadas como Educação.
Cada rótulo inclui o número total de notícias daquele assunto no teste. Por exemplo, “Educação (n=40)” representa 40 notícias no total, não necessariamente 40 notícias de cada classe. O F1 combina precisão e recall: um valor alto indica um equilíbrio melhor entre encontrar os casos daquela classe e evitar classificações incorretas.
Ressalvas para incluir:
As categorias foram inferidas por palavras-chave; não são classificações temáticas oficiais.
Categorias com poucos exemplos, como Economia e Cultura e entretenimento neste gráfico, podem ter resultados instáveis. Um F1 alto com uma amostra pequena não garante que o desempenho se repetiria em novos dados.
O gráfico não mostra o desempenho global do modelo: mostra métricas por assunto e por classe. Também não demonstra que o tema cause os erros ou acertos.
As categorias que não aparecem podem não ter atingido o mínimo de exemplos definido para serem exibidas, ou podem não conter exemplos suficientes das duas classes.
Evita concluir que “o modelo é 97% preciso” com base numa barra de F1: F1 não é acurácia nem precisão isolada. A formulação mais segura é que o F1 observado foi alto em determinados grupos do teste, com cautela especial para os assuntos com poucos exemplos.




O gráfico compara a probabilidade prevista pelo Nexus v2 de uma notícia ser fake (eixo horizontal) com a proporção de notícias realmente classificadas como fake naquele intervalo de probabilidades (eixo vertical). A linha tracejada representa a calibração ideal: por exemplo, entre as notícias às quais o modelo atribui cerca de 80% de probabilidade de serem fake, idealmente cerca de 80% deveriam ser fake. A curva do Nexus v2 permanece próxima da linha ideal, o que indica que as probabilidades parecem estar razoavelmente calibradas neste teste.



COLOQUE A EXPLICAÇÃO AQUI


COLOQUE A EXPLICAÇÃO AQUI



COLOQUE A EXPLICAÇÃO AQUI





COLOQUE A EXPLICAÇÃO AQUI




Modelo supervisionado do Nexus v2
1. Tarefa de classificação
O Nexus v2 é um modelo de aprendizado supervisionado que recebe um texto previamente rotulado e aprende a distinguir as classes fake e true. Depois do treinamento, recebe uma notícia nova e estima a probabilidade de ela pertencer a cada classe.
A finalidade do classificador é apoiar a análise crítica do usuário. A saída do modelo é uma previsão baseada em padrões aprendidos nos dados rotulados; não é uma verificação factual independente da notícia.
2. Dados usados para treinar e testar
O pipeline combina dois corpora brasileiros:
•Fake.br: 7.200 textos, organizados em 3.600 pares;
•FakeTrueBr: 2.568 textos, organizados em 1.284 pares.
A base processada descrita no notebook contém 9.768 textos antes da divisão entre treino e teste. Esses números são específicos da versão processada pelo Nexus v2.
A separação é feita de forma a manter relacionados os elementos de cada conjunto:
•No Fake.br, 20% dos pares são reservados para teste e os restantes ficam no treino.
•No FakeTrueBr, 30% dos grupos elegíveis de notícias comuns são destinados ao teste. Checagens pertencentes aos grupos enviados para teste são removidas do treino.
•O código agrupa pares que compartilham textos duplicados, para reduzir a possibilidade de conteúdo igual ou relacionado aparecer nos dois lados da avaliação.
Depois da limpeza específica de cada corpus, os textos de cada par também são truncados para terem o mesmo número de palavras: usa-se o comprimento do integrante mais curto. Sim, esse corte está relacionado aos pares, mas é uma regra de normalização do comprimento, distinta da divisão treino/teste. A limpeza é outra etapa; no FakeTrueBr, por exemplo, são removidas molduras de checagem e duplicatas conforme as regras do código. Cada texto continua sendo uma observação individual, com o seu próprio rótulo (fake ou true); o par serve para orientar o corte e manter exemplos relacionados na mesma divisão.
3. Representação de entrada do modelo
O classificador usa dois blocos de entrada: representação textual TF-IDF e características linguísticas numéricas.
3.1. TF-IDF
O texto é convertido em valores numéricos com TfidfVectorizer, utilizando unigramas e bigramas (ngram_range=(1, 2)). O pipeline também configura min_df=2, max_df=0.98, limite de 100.000 características, ponderação sublinear da frequência (sublinear_tf=True), conversão para minúsculas e normalização de acentos.
No texto preparado para o modelo, nomes próprios são mascarados segundo a lista construída com dados de treino e números são normalizados. O objetivo é reduzir a dependência de nomes e números específicos. O vocabulário do TF-IDF é ajustado dentro do pipeline de treino, evitando calcular as frequências a partir do conjunto de teste.
3.2. Características numéricas
O segundo bloco contém as 20 características linguísticas selecionadas no Nexus v2, calculadas para cada texto com apoio do spaCy e regras do código. Incluem proporções de classes gramaticais, pronomes e formas verbais; pontuação; tamanho médio de frases e palavras; diversidade vocabular; links; negações; condicionais e pedidos de ação.
Antes da classificação, o pipeline imputa valores ausentes pela mediana, padroniza as características com StandardScaler e limita valores extremos ao intervalo de −5 a +5 desvios padronizados. O bloco numérico recebe peso 0.05 na combinação com o TF-IDF. A feature experimental categoria_assunto não pertence às 20 colunas do modelo final e não é usada por esse classificador.
4. Algoritmo e treinamento
O classificador final é uma Regressão Logística, treinada sobre a representação combinada de TF-IDF e características numéricas. Os parâmetros registrados no código são:
Parâmetro
Valor
C
30,0
solver
liblinear
max_iter
3.000
class_weight
balanced
random_state
42
Peso do bloco numérico
0,05

O código não especifica outro valor de penalty; assim, a Regressão Logística usa a regularização L2 padrão do liblinear.
O notebook ajusta três variantes com a mesma arquitetura, mas diferentes composições de treino:
1.v2 só Fake.br;
2.v2 + notícias do FakeTrueBr, sem as checagens;
3.v2 + notícias + checagens limpas.
A variante indicada como escolhida no notebook é “v2 + notícias + checagens limpas”.
5. Validação cruzada e calibração
O notebook usa StratifiedGroupKFold com cinco folds e agrupamento por grupo para avaliar a inclusão das características numéricas e para gerar margens fora do fold utilizadas na calibração Platt. O agrupamento busca impedir que pares ou textos relacionados atravessem os folds.
Essa etapa deve ser descrita com precisão: o código usa validação cruzada agrupada na seleção/avaliação das features e na geração das margens de calibração. Isso não significa, por si só, que o desempenho completo do pipeline TF-IDF + features tenha sido estimado por validação cruzada completa.
A calibração de Platt é ajustada sobre as margens fora do fold do treino. Os parâmetros registrados são aproximadamente 1,19 para o coeficiente e 0,023 para o intercepto. Na classificação apresentada no notebook, a decisão entre fake e true usa o limiar P(fake) ≥ 0,5.
6. Resultados reportados
A tabela apresenta os valores registrados para o teste reservado. Precisão, recall e F1 nas três primeiras colunas avaliam especificamente a classe fake; F1-macro considera as duas classes.
Recorte do teste
Precisão — fake
Recall — fake
F1 — fake
F1-macro
AUC-ROC
Fake.br
92,47%
92,08%
92,28%
92,29%
0,9761
FakeTrueBr
90,44%
87,23%
88,81%
89,00%
0,9599
Conjunto dos dois corpora
92,15%
91,29%
91,72%
91,75%
Não informado no resumo registrado

O recall da classe fake reportado no resumo do notebook foi 0,9208 para Fake.br e 0,8723 para FakeTrueBr. A curva de calibração apresentada para o teste reportou Brier score de 0,060. As métricas descrevem o resultado nos dados avaliados; não garantem o mesmo desempenho em outras notícias, fontes ou períodos.
7. Figuras diretamente ligadas à avaliação do classificador
Para documentar o funcionamento supervisionado, recomenda-se incluir somente figuras de avaliação do modelo:
1.Matrizes de confusão por corpus (04_matrizes_confusao.png): mostram os acertos e os erros no teste, separando Fake.br e FakeTrueBr. Permitem distinguir falsas notícias classificadas como verdadeiras de notícias verdadeiras classificadas como falsas.
2.Curva de calibração Platt (05_calibracao_platt.png): compara as probabilidades previstas com as frequências observadas no teste. A linha diagonal representa a calibração ideal.
As figuras de composição temática, comprimento dos textos e termos associados são análises exploratórias dos dados; não são necessárias para descrever exclusivamente a arquitetura, o treinamento ou a avaliação do modelo supervisionado.
8. Limitações da avaliação
As três variantes de composição do treino foram comparadas usando o mesmo conjunto de teste. Como o teste participou dessa comparação e da escolha da variante, ele não constitui uma avaliação totalmente independente após a seleção. Os valores apresentados permitem comparar as variantes nesse conjunto, mas, para uma estimativa final independente, seria necessário avaliar a variante escolhida em um novo conjunto externo não utilizado no desenvolvimento.
Além disso, a Regressão Logística aprende associações entre as palavras/características e os rótulos existentes nos corpora. Ela pode refletir diferenças de estilo, fonte, assunto, recolha ou qualidade das anotações. A probabilidade calculada não verifica se as alegações da notícia são factuais.
Por isso, o Nexus v2 deve ser apresentado como um classificador de apoio à análise crítica, e não como um sistema capaz de confirmar automaticamente a veracidade de uma notícia.



	Aprendizado Não Supervisionado




Tecnologias Utilizadas
	Arquitetura e Tecnologias Utilizadas em Nosso Projeto

	Dado a complexidade do desenvolvimento de extensões utilizando Majestic 3, o padrão da Indústria nesta parte do desenvolvimento, decidimos utilizar apenas HTML e CSS a criação do MVP (em um primeiro momento). Por tanto, a abordagem de desenvolvimento utilizada foi a utilização de um API REST, baseado em um servidor utilizando o serviço de hospedagem Render, rodando Linux configurado utilizando Docker. No backend foi utilizando Python usando o framework FAST API, sendo que o Frontend da página web foi utilizado HTML, CSS e JavaScript;
	
Interface
		Casos de Uso
Caso de Uso 01: Primeira Análise de Notícia (Texto)
Identificação: Primeira Análise de Notícia (Texto)
Atores: Usuário
Pré-Condições: A aplicação web deve estar se comunicando com o servidor.
Pós-Condições: O resultado da análise deve ser exibido em tela e a notícia deve ser adicionada à lista de histórico local.
Fluxo Principal:
O usuário acessa a aplicação pelo navegador e é direcionado para a tela inicial (Home).
Na tela inicial, clica no botão "Fazer Primeira Análise".
Na tela de análise, cola o texto da matéria juntamente com os metadados disponíveis (título, subtítulo, autor, data e link/fonte).
O sistema gera e apresenta um card com as informações estruturadas em campos editáveis:
Título
Subtítulo
Texto da Notícia
Autor
Data
Fonte/Link
O usuário revisa os dados e clica em “Confirmar”.
A tela é atualizada com o resultado da análise e a notícia é incluída no "Histórico de Análises" (painel lateral esquerdo).
Fluxos Alternativos:
Erro de Conexão com o Servidor: Se a comunicação falhar ao confirmar a análise, a aplicação exibirá uma mensagem de erro com o botão "Atualizar" para tentar reenviar os dados.
Correção/Complementação de Informações: O usuário poderá ajustar ou preencher qualquer metadado faltante diretamente no card antes da confirmação, sendo obrigatório apenas o campo "Texto da Notícia".

Caso de Uso 02: Análise de Notícia (Texto)
Identificação: Análise de Notícia (Texto)
Atores: Usuário
Pré-Condições: A aplicação web deve estar se comunicando com o servidor.
Pós-Condições: O resultado da análise deve ser apresentado e a nova entrada registrada no histórico.
Fluxo Principal:
O usuário acessa a aplicação e é direcionado para a tela de "Nova Análise", onde já visualiza as consultas anteriores no painel lateral esquerdo.
Seleciona a aba/opção "Colar Notícia".
Cola o conteúdo da matéria e seus respectivos metadados.
O sistema exibe o card de revisão com os campos:
Título
Subtítulo
Texto da Notícia
Autor
Data
Fonte/Link
O usuário confirma os dados.
A página carrega o resultado da análise e adiciona a notícia ao histórico lateral.
O usuário pode reiniciar o fluxo a qualquer momento clicando no botão "Nova Análise".
Fluxos Alternativos:
Erro de Conexão com o Servidor: Caso a requisição falhe, o sistema exibe aviso de instabilidade e permite reprocessamento pelo botão "Atualizar".
Edição de Campos Extraídos: O usuário pode corrigir qualquer informação no card antes de confirmar o envio (mantendo obrigatório o corpo do texto).


Caso de Uso 03: Análise de Notícia (Link)
Identificação: Análise de Notícia (Link)
Atores: Usuário
Pré-Condições:
A aplicação web deve estar se comunicando com o servidor;
O usuário deve possuir a URL/link da matéria jornalística a ser analisada.
Pós-Condições: O resultado da análise deve ser gerado e a notícia inserida no histórico.
Fluxo Principal:
Na tela de "Nova Análise", o usuário seleciona a opção "Analisar com o Link".
O usuário insere a URL da notícia e solicita a extração.
O sistema raspa/extrai os dados da página web e preenche automaticamente o card de conferência com os campos:
Título
Subtítulo
Texto da Notícia
Autor
Data
Fonte/Link
O usuário valida os campos preenchidos e clica em “Confirmar”.
A aplicação processa a matéria, exibe o diagnóstico completo e insere o título no “Histórico de Análises”.
O usuário pode clicar em “Nova Análise” para realizar uma nova checagem.
Fluxos Alternativos:
Falha de Extração da URL: Se a página estiver inacessível, com paywall ou com bloqueio de leitura, a aplicação notificará o usuário e permitirá que ele preencha os dados ou cole o texto manualmente.
Erro de Conexão: Ao confirmar, se houver queda de comunicação, a tela exibirá opção para “Reenviar a Solicitação”.
Ajuste Manual de Metadados: Caso a extração traga informações incorretas (ex.: autor ou data ausentes), o usuário poderá editá-las livremente antes de submeter.

Caso de Uso 04: Consulta de Notícia Analisada Anteriormente
Identificação: Consulta de Notícia Analisada Anteriormente
Atores: Usuário
Pré-Condições:
A aplicação deve estar aberta no navegador;
Deve haver pelo menos uma análise salva no armazenamento local (localStorage/cookies).
Pós-Condições: A tela principal exibe o relatório detalhado da análise selecionada.
Fluxo Principal:
O usuário visualiza os títulos das matérias listadas na área de "Histórico de Análises" (painel lateral esquerdo).
Clica sobre o título da notícia desejada.
O sistema recupera os dados salvos localmente e renderiza a tela de resultado com as conclusões e os pontos suspeitos da matéria selecionada.
Fluxos Alternativos:
Registro Local Ausente ou Danificado: Se o armazenamento local tiver sido limpo ou corrompido, o sistema notificará o usuário de que o registro não foi localizado e sugerirá a realização de uma nova checagem.

Caso de Uso 05: Exclusão de Notícia do Histórico
Identificação: Exclusão de Notícia do Histórico
Atores: Usuário
Pré-Condições: Deve haver pelo menos um item registrado no histórico lateral.
Pós-Condições: A notícia selecionada é eliminada do armazenamento local e removida da lista na interface.
Fluxo Principal:
No painel de "Histórico de Análises", o usuário passa o cursor ou localiza o item desejado e clica no ícone de exclusão (lixeira).
A aplicação abre uma janela modal de confirmação ("Deseja remover esta análise do histórico?").
O usuário confirma a remoção.
O sistema exclui o registro do dispositivo e atualiza a lista visual imediatamente.
Fluxos Alternativos:
Cancelamento da Exclusão: Se o usuário fechar o modal ou clicar em "Cancelar", a ação é abortada e a notícia permanece inalterada na listagem.

Caso de Uso 06: Limpeza Completa do Histórico
Identificação: Limpeza Completa do Histórico
Atores: Usuário
Pré-Condições: O histórico lateral deve conter uma ou mais análises registradas.
Pós-Condições: Todos os registros locais de análises são excluídos e o painel lateral passa a exibir o estado vazio.
Fluxo Principal:
O usuário clica na opção "Limpar Histórico" no painel lateral esquerdo.
O sistema exibe um aviso de alerta indicando que todas as análises salvas serão apagadas permanentemente.
O usuário clica em "Confirmar Limpeza".
A aplicação limpa o armazenamento local e altera a lista para exibir uma mensagem como "Nenhuma análise recente".
Fluxos Alternativos:
Desistência: Caso o usuário cancele a operação no modal de confirmação, nenhum dado é apagado.

Caso de Uso 07: Avaliação da Análise na Página de Detalhes
Identificação: Avaliação da Análise na Página de Detalhes
Atores: Usuário
Pré-Condições:
A aplicação deve estar com conexão ativa com o servidor;
O usuário deve estar na página de visualização de uma análise concluída.
Pós-Condições: O formulário de validação com as respostas do usuário é enviado ao servidor para retroalimentar o modelo e medir a experiência.
Fluxo Principal:
Na tela de resultado da análise, o usuário rola até a seção inferior de "Avaliação e Feedback".
O usuário preenche o questionário estruturado:
Pesquisa aprofundada: Informa se realizou buscas adicionais por conta própria após ler o resultado ("Sim" ou "Não");
Veredito sobre a notícia: Seleciona se considera a matéria "Verdadeira" ou "Falsa";
Qualidade geral da análise: Indica se a análise gerada pela aplicação foi boa/satisfatória;
Utilidade dos pontos suspeitos: Avalia se os trechos e indícios destacados pela ferramenta foram úteis para a sua compreensão.
Clica em "Enviar Avaliação".
O sistema valida os campos, envia os dados ao servidor e bloqueia novas edições, exibindo a confirmação: "Avaliação registrada com sucesso!".
Fluxos Alternativos:
Campos Obrigatórios Pendentes: Caso tente enviar com respostas em branco, o sistema destaca visualmente os itens pendentes e impede a submissão até o preenchimento.
Falha de Rede no Envio: Em caso de perda de conexão com o servidor, uma notificação de aviso é exibida, preservando as opções marcadas para que o usuário tente reenviar sem perder o que preencheu.


Caso de Uso 08: Avaliação da Análise Através de Pop-up
Identificação: Avaliação da Análise Através de Pop-up
Atores: Usuário
Pré-Condições:
A aplicação web deve estar conectada ao servidor;
Uma análise deve ter sido recém-concluída e apresentada em tela;
O usuário ainda não deve ter enviado feedback para a análise em questão.
Pós-Condições: As respostas do questionário são persistidas no servidor ou o pop-up é descartado sem interferir na navegação do usuário.
Fluxo Principal:
Ao tentar sair da tela de resultado (clicando em "Nova Análise", selecionando outro item do histórico ou fechando a página), a aplicação aciona uma janela sobreposta (pop-up/modal).
O modal exibe como pergunta inicial obrigatória: "Você pesquisou mais profundamente sobre a notícia após ver nossa análise?" acompanhada dos botões "Sim" e "Não".
O usuário seleciona uma das opções ("Sim" ou "Não").
O formulário exibe as perguntas seguintes:
Veredito: "Na sua visão, esta notícia é Verdadeira ou Falsa?" ([Verdadeira] / [Falsa]);
Qualidade: "A análise fornecida pela aplicação foi boa?" ([Sim] / [Não]);
Utilidade dos Pontos: "Os indícios e pontos suspeitos destacados foram úteis?" ([Sim] / [Não]).
O usuário responde às perguntas e clica em "Enviar Avaliação".
O sistema transmite o feedback para o servidor em segundo plano, fecha o pop-up e prossegue normalmente com a ação de navegação que o usuário havia solicitado.
Fluxos Alternativos:
Dispensa do Pop-up: Se o usuário clicar em "Agora não", no botão de fechar ('X') ou fora da caixa do modal, a janela é encerrada de imediato sem salvar dados, liberando a navegação sem atrito.
Erro de Conexão no Envio: Se o envio falhar por instabilidade de rede, a aplicação encerra o pop-up para não travar a experiência do usuário e exibe um alerta temporário discreto informando a indisponibilidade.
Interfaces (Figma)
Interface WEB
	







Interface MOBILE



Links Importantes
Protótipo no Figma
https://www.figma.com/design/a8cbMIpX5I6J0QIRnE5Cs8/Nexus-Interface-Web?node-id=0-1&t=LiWXSxWr63rcZyUy-1 
Link para o nosso Repositório no GitHub
https://github.com/PedroSanchesGodoyAgatti/Nexus 
Nosso Drive Compartilhado dedicado ao Projeto
https://drive.google.com/drive/folders/1No_2WkfbyOqm55C0GkzCAxVk6XqCPPZH
Nossa documentação Final
https://docs.google.com/document/d/1xuDZdhwzdo1gA-7DJRbP8APUF9olK3CCh7sAxFk6bwE/edit?usp=sharing 
	
	Documentação de Tecnologia e Instruções de Uso da API:
	https://docs.google.com/document/d/1PLSUWjy1bSQOw2633gzsrrLxiqpC1uCpC-j4MH6M54E/edit?usp=sharing 
