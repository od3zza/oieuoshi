# 📦 Documentação do Blog Backup

Este arquivo documenta detalhadamente a estrutura do backup do blog removido de oieuoshi.vercel.app em 2026-06-09. Use como referência para reconstruir o sistema ou restaurar funcionalidades específicas.

---

## 📋 Índice

1. [Estrutura de Diretórios](#estrutura-de-diretórios)
2. [Arquivos de Script (API)](#arquivos-de-script-api)
3. [GitHub Workflows](#github-workflows)
4. [Estrutura da Pasta Blog](#estrutura-da-pasta-blog)
5. [Seção Blogroll](#seção-blogroll)
6. [Como Restaurar](#como-restaurar)

---

## 📂 Estrutura de Diretórios

```
blog-backup/
├── blog/                          # Pasta principal com todos os posts
│   ├── index.html                 # Página índice do blog
│   ├── template                   # Templates HTML para os posts
│   ├── arquivo/                   # Posts antigos (2012-2013) - congelados
│   ├── contos/                    # Seção de contos
│   ├── ensaios/                   # Seção de ensaios
│   ├── misc/                      # Miscelânea
│   ├── nao-durmo/                 # Seção "não durmo"
│   ├── poesias/                   # Seção de poesias
│   ├── traducoes/                 # Seção de traduções
│   ├── ttrpg/                     # Seção de TTRPG/RPG
│   └── workflow/                  # Posts sobre workflows
├── blogroll/                      # Página de blogroll (lista de outros blogs)
│   └── index.html                 # Página do blogroll
├── lib/                           # Recursos e dados do blog
│   ├── garden/                    # Sistema de garden (registro de posts)
│   │   ├── garden.json            # Registro de todos os posts
│   │   ├── garden.json.backup     # Backup do garden.json
│   │   ├── garden.js              # Script do garden
│   │   └── dates.json             # Datas de criação e atualização dos posts
│   └── interact/                  # Sistema de interação do blog
│       ├── likes.json             # Contadores de likes por post
│       └── likes.js               # Script de likes
├── api/                           # Scripts de automação
│   ├── atualizar_garden.py        # Detecta e registra novos posts
│   ├── gerar_rss.py               # Gera feed.xml (RSS 2.0)
│   ├── like.js                    # API para contagem de likes
│   └── blogroll.js                # API serverless para listar blogs
└── .github/workflows/             # Automações GitHub Actions
    ├── atualizar_garden.yml       # Workflow: detectar novos posts
    ├── dates.yml                  # Workflow: gerar datas dos posts
    └── rss.yml                    # Workflow: gerar feed RSS
```

---

## 📄 Arquivos de Script (API)

### 1. `api/atualizar_garden.py`

**Propósito:** Detectar automaticamente novos posts adicionados ao blog e registrá-los no arquivo `lib/garden/garden.json`.

**O que faz:**
- Varre a pasta `/blog` em busca de arquivos `.html`
- Ignora a pasta `/blog/arquivo` (posts históricos)
- Extrai o título do HTML (procura em `<h1>` ou `<title>`)
- Remove badges de status (🌱 🌿 🌳) do título
- Cria um novo registro com:
  - `slug`: identificador único (nome da pasta ou arquivo)
  - `title`: título extraído
  - `path`: caminho completo do arquivo
  - `format`: categoria (poesia, ensaio, conto, etc.)
  - `tags`: array vazio (para preenchimento manual)
  - `links`: array vazio (para preenchimento manual)

**Mapeamento de Categorias:**
```python
"poesias"    → "poesia"
"ensaios"    → "ensaio"
"contos"     → "conto"
"nao-durmo"  → "ensaio"
"traducoes"  → "traducao"
"ttrpg"      → "ttrpg"
"workflow"   → "misc"
"misc"       → "misc"
```

**Acionado por:**
- GitHub Actions (`.github/workflows/atualizar_garden.yml`)
- Dispara a cada `push` em arquivos dentro de `blog/**/*.html`

**Dependências:**
- Arquivo `lib/garden/garden.json` deve existir
- Posts devem ter arquivo `.html` (pode ser `index.html` ou nomeado)

---

### 2. `api/gerar_rss.py`

**Propósito:** Gerar o arquivo `feed.xml` (RSS 2.0) com os últimos 50 posts do blog.

**O que faz:**
- Carrega datas dos posts de `lib/garden/dates.json`
- Processa todos os `.html` da pasta `/blog` (exceto `/blog/arquivo`)
- Extrai título, descrição e URL
- Ordena por data (mais recente primeiro)
- Gera `feed.xml` em formato RSS 2.0
- Suporta URLs com slug automático: `/blog/ensaios/meu-post` → `https://oieuoshi.vercel.app/blog/ensaios/meu-post`

**Lógica de Datas:**
1. Tenta carregar data de `lib/garden/dates.json`
2. Fallback: procura padrão de data em português no HTML ("15 de março de 2024")
3. Se não encontrar data: ignora o post (melhor do que publicar com data errada)

**Configuração:**
```python
SITE_URL   = "https://oieuoshi.vercel.app"
BLOG_DIR   = "blog"
DATES_JSON = "lib/garden/dates.json"
OUTPUT     = "feed.xml"
FEED_TITLE = "Uoshi"
FEED_DESC  = "o jardim digital e caótico de um designer multidisciplinar"
MAX_ITEMS  = 50  # máximo de posts no feed
```

**Acionado por:**
- GitHub Actions (`.github/workflows/rss.yml`)
- Cron: toda segunda-feira às 9h UTC

**Dependências:**
- Arquivo `lib/garden/dates.json` deve existir
- Python 3 com suporte a XML

---

### 3. `api/like.js`

**Propósito:** Fornecer API serverless para contagem de likes nos posts.

**O que faz:**
- Funciona como proxy seguro para GitHub Contents API
- Nunca expõe o token GitHub no frontend
- Aceita requisições GET e POST

**Endpoints:**

#### GET `/api/like?slug=blog/ensaios/meu-post`
Retorna a contagem atual de likes:
```json
{ "count": 42 }
```

#### POST `/api/like`
Incrementa contagem em 1:
```json
{ "slug": "blog/ensaios/meu-post" }
```
Resposta:
```json
{ "count": 43 }
```

**Funcionamento:**
- Lê arquivo `lib/interact/likes.json` via GitHub API
- Incrementa contador do slug especificado
- Escreve volta ao repositório com commit automático
- Usa autenticação OAuth do Vercel

**Configuração Necessária:**
No painel do Vercel → Settings → Environment Variables:
```
GITHUB_TOKEN = seu fine-grained token
```
O token precisa de permissões:
- Repositório: `od3zza/oieuoshi`
- Permissions: `Contents: Read and Write`

**Validações:**
- Rejeita slugs que não começam com `blog/`
- CORS habilitado apenas para `https://oieuoshi.vercel.app`
- Timeout para falhas de rede (5s)

---

### 4. `api/blogroll.js`

**Propósito:** Fornecer API serverless que busca feeds RSS/Atom de outros blogs e retorna os posts mais recentes.

**O que faz:**
- Funciona como agregador de blogs (blogroll)
- Busca feeds RSS/Atom de uma lista predefinida de blogs
- Extrai o post mais recente de cada feed
- Evita problemas de CORS rodando no servidor (não no frontend)
- Retorna array de blogs ordenados por data de atualização

**Endpoint:**

#### GET `/api/blogroll`
Retorna lista de blogs com posts mais recentes:
```json
[
  {
    "name": "tristezinhas cotidianas",
    "url": "http://www.tristezinhascotidianas.com.br",
    "favicon": "https://www.google.com/s2/favicons?...",
    "titulo": "Título do post mais recente",
    "link": "link do post",
    "data": "2026-06-08T15:30:00Z"
  },
  ...
]
```

**Funcionamento:**
- Lista de blogs pré-configurada com URLs e feeds RSS
- Para cada feed, faz requisição com timeout de 5s
- Extrai primeira entrada (item RSS ou entry Atom)
- Processa tags XML e metadados de data
- Retorna ordenado por data mais recente

**Blogs Inclusos:**
A lista inclui aproximadamente 25+ blogs brasileiros de cultura, cinema, contos, tecnologia e reflexão. Exemplos:
- tristezinhas cotidianas
- BMRTT
- caderninho
- caldo de marola
- camundonguinha
- Cine África
- convergência cinéfila
- domingo
- DOWNLOAD CULT
- Fabled Lands
- Facada no Fígado
- fugi de casa
- ground control to major confusion
- Hey I'm With The Band
- barnsworthburning
- kalopsia
- marrrina
- Mysterious Chanting
- onde as estrelas são selvagens
- PorceLana
- SPACE MONSTER
- TechDemo
- WILBUR D.
- Neolíria
- DENIAC
- A Ilha em Circe

**Extração de Dados:**
- **Título:** procura em `<title>` (RSS) ou `<entry><title>`
- **Link:** procura em `<link>` ou atributo `href="..."`
- **Data:** procura em `pubDate`, `published`, `updated`, `dc:date` (nessa ordem)
- **Favicon:** gerado via Google Favicon API

**Tratamento de Erros:**
- Timeout de 5 segundos por feed (evita travamentos)
- Se feed falhar, não impede outros (continua lista)
- Fallback para data zero se não conseguir parsear
- User-Agent customizado: `"Uoshi-Blogroll/1.0"`

**Funcionamento Técnico:**
```javascript
// Regex para extrair tags XML
const tag = (xml, name) => {
  // Tenta CDATA primeiro, depois tag normal
  // Retorna conteúdo limpo
}

// Extrai apenas primeira entrada do feed
const extrairPost = (feedXml) => {
  // Busca <item>...</item> (RSS) ou <entry>...</entry> (Atom)
  // Extrai title, link, pubDate/updated
}

// Fetch com timeout
const fetchFeed = async (blog) => {
  // AbortController para timeout de 5s
  // Headers customizados
  // Parse XML manual (não usa DOMParser)
}
```

---

## 📚 Seção Blogroll

### 1. `.github/workflows/atualizar_garden.yml`

**Nome:** "Atualizar Garden"

**Gatilho:**
- Push em qualquer arquivo dentro de `blog/**/*.html`
- Ou manualmente (workflow_dispatch)

**Execução:**
1. Checkout do repositório
2. Executa `python3 api/atualizar_garden.py`
3. Se houver mudanças, faz commit automático: `"chore: adiciona novos posts ao garden.json [skip ci]"`
4. Push das mudanças

**Permissões:** `contents: write` (para fazer commits)

**Frequência:** Sempre que alguém faz push de novo post

---

### 2. `.github/workflows/dates.yml`

**Nome:** "Gerar datas dos posts"

**Gatilho:**
- Qualquer push em qualquer branch

**Execução:**
1. Checkout com histórico completo (`fetch-depth: 0`)
2. Para cada arquivo `.html` em `/blog`:
   - Detecta data de criação (primeiro commit: `git log --diff-filter=A`)
   - Detecta data de atualização (último commit: `git log`)
3. Gera `lib/garden/dates.json` com estrutura:
   ```json
   {
     "/blog/ensaios/meu-post.html": {
       "created": "2024-03-15",
       "updated": "2024-06-09"
     }
   }
   ```
4. Faz commit e push das mudanças

**Nota:** Preserva datas antigas de `created` para não perder histórico

**Permissões:** `contents: write`

**Frequência:** Sempre que há push

---

### 3. `.github/workflows/rss.yml`

**Nome:** "Gerar Feed"

**Gatilho:**
- Cron: Toda segunda-feira às 9h UTC (0 9 * * 1)
- Ou manualmente (workflow_dispatch)

**Execução:**
1. Checkout com histórico completo
2. Executa `python3 api/gerar_rss.py`
3. Se houver mudanças em `feed.xml`, faz commit: `"chore: atualiza feed.xml [skip ci]"`
4. Push das mudanças

**Permissões:** `contents: write`

**Frequência:** Uma vez por semana (segunda-feira)

---

## 📚 Seção Blogroll

### Estrutura

```
blogroll/
└── index.html      # Página estática do blogroll
```

**Propósito:** Página web que exibe lista de blogs amigos/relacionados com os posts mais recentes de cada um.

**Conteúdo:**
- Página HTML estática
- Integra com `/api/blogroll` para buscar feeds em tempo real
- Exibe favicons, nomes dos blogs, títulos de posts, datas
- Links diretos para blogs e posts

**Funcionamento:**
1. Página carrega no frontend
2. JavaScript chama `GET /api/blogroll`
3. Recebe lista de blogs com posts recentes
4. Renderiza na página
5. Pode incluir cache no frontend para melhor performance

**Blogs Agregados:**
Cerca de 25+ blogs brasileiros focados em:
- Cultura e cinema
- Literatura e contos
- Tecnologia
- Reflexão pessoal
- Arte e criatividade

---

## 🗂️ Pastas lib/garden e lib/interact

### lib/garden/

**Propósito:** Armazena dados sobre o registro de posts do blog (garden).

**Conteúdo:**

#### `garden.json`
- **Descrição:** Registro principal de todos os posts do blog
- **Formato:** JSON array com objetos de posts
- **Estrutura de cada post:**
  ```json
  {
    "slug": "meu-post",
    "title": "Título do Post",
    "path": "/blog/ensaios/meu-post.html",
    "format": "ensaio",
    "tags": [],
    "links": []
  }
  ```
- **Mantido por:** `api/atualizar_garden.py` (automático)
- **Criado em:** Primeira execução (manual ou via workflow)

#### `garden.json.backup`
- Backup da versão anterior do garden.json
- Preserva histórico em caso de falhas

#### `dates.json`
- **Descrição:** Datas de criação e atualização de cada post
- **Gerado por:** `.github/workflows/dates.yml` (automático)
- **Estrutura:**
  ```json
  {
    "/blog/ensaios/meu-post.html": {
      "created": "2024-03-15",
      "updated": "2026-06-09"
    }
  }
  ```
- **Atualizado:** A cada push (via GitHub Actions)
- **Usado por:** `api/gerar_rss.py` para datas do feed

#### `garden.js`
- Script JavaScript para interagir com o garden
- Pode ser usado no frontend para listar/filtrar posts

---

### lib/interact/

**Propósito:** Armazena dados de interação dos usuários com posts (likes).

**Conteúdo:**

#### `likes.json`
- **Descrição:** Contadores de likes por post
- **Formato:** Objeto com slug → contagem
- **Estrutura:**
  ```json
  {
    "blog/ensaios/meu-post": 42,
    "blog/contos/outro-post": 15
  }
  ```
- **Mantido por:** `api/like.js` (API serverless)
- **Atualizado:** A cada like (POST `/api/like`)
- **Repositório:** GitHub (persistência via API)

#### `likes.js`
- Script JavaScript frontend para fazer requisições ao `/api/like`
- Incrementa likes quando usuário clica no botão

---

### lib/bloglist.js

**Propósito:** Renderizar a lista de posts do blog no frontend.

**O que faz:**
- Carrega `garden.json` e agrupa posts por ano
- Ordena posts de forma cronológica (mais recentes primeiro)
- Suporta filtro por tag via `?tag=X` na URL
- Suporta filtro por formato via `?formato=X` na URL
- Renderiza lista dinâmica no elemento `#blog-lista`

**Integração:**
```html
<div id="blog-lista"></div>
<script src="/lib/bloglist.js"></script>
```

**Funcionamento:**
- Fetch de `/lib/garden/garden.json`
- Lê parâmetros da URL (URLSearchParams)
- Filtra por tags e formato se fornecidos
- Carrega datas de `/lib/garden/dates.json` (opcional)
- Renderiza posts agrupados por ano em HTML

**Dependências:**
- `lib/garden/garden.json` deve existir
- Página deve ter `<div id="blog-lista"></div>`

---

### lib/blogroll.js

**Propósito:** Renderizar a lista de blogs agregados no frontend.

**O que faz:**
- Busca endpoint `/api/blogroll` para obter lista de blogs
- Formata datas de forma relativa (hoje, ontem, há X dias, etc.)
- Renderiza blogs ordenados por atualização mais recente
- Exibe favicon, título, link e data relativa de cada blog

**Integração:**
```html
<div id="blogroll-lista"></div>
<script src="/lib/blogroll.js"></script>
```

**Funcionamento:**
- Fetch de `/api/blogroll`
- Recebe array de blogs com metadados
- Calcula datas relativas usando função `dataRelativa()`
- Renderiza lista dinâmica no elemento `#blogroll-lista`

**Dependências:**
- `/api/blogroll` endpoint deve estar disponível (API serverless)
- Página deve ter `<div id="blogroll-lista"></div>`

---

## ⚙️ GitHub Workflows

### Organização Temática

```
blog/
├── index.html              # Página principal do blog
├── template                # Templates HTML base para posts
├── arquivo/                # 📦 HISTÓRICO (2012-2013) - congelado
│   └── [centenas de posts antigos]
├── contos/                 # Ficção curta
├── ensaios/                # Textos reflexivos/argumentativos
├── misc/                   # Diversos/miscelânea
├── nao-durmo/              # Seção temática (também mapeada como "ensaio")
├── poesias/                # Versos e poemas
├── traducoes/              # Traduções de obras outras
├── ttrpg/                  # TTRPG/Pen & Paper
└── workflow/               # Posts sobre processos/workflows
```

### Formato dos Posts

**Opção 1: Pasta com index.html** (recomendado para posts com assets)
```
blog/ensaios/meu-post/
├── index.html              # POST_SLUG = "meu-post"
├── imagem.jpg
└── arquivo-associado.pdf
```

**Opção 2: HTML direto**
```
blog/ensaios/meu-post.html  # POST_SLUG = "meu-post"
```

### Estrutura HTML esperada

```html
<!DOCTYPE html>
<html>
<head>
    <title>Título do Post - Uoshi</title>
</head>
<body>
    <h1>Título do Post 🌱</h1>
    <!-- conteúdo aqui -->
</body>
</html>
```

**Notas:**
- Badge status opcional em `<h1>`: 🌱 (seedling), 🌿 (growing), 🌳 (mature)
- Será removida automaticamente dos títulos em feeds/garden
- Datas em português são extraídas: "15 de março de 2024"

### Arquivo `/blog/arquivo/`

Contém posts históricos de 2012-2013 (centenas de arquivos). Propósito:
- Preservar histórico completo
- Não aparecer em feeds RSS (excluído por `if "/arquivo" in dirpath`)
- Servir como backup histórico
- Não ser processado pelos scripts de automação

---

## 🔄 Como Restaurar

### Restaurar Blog Completo

```bash
# Voltar à pasta blog original
mv blog-backup/blog ./blog

# Voltar à pasta blogroll
mv blog-backup/blogroll ./blogroll

# Restaurar pastas lib
mv blog-backup/lib/garden ./lib/
mv blog-backup/lib/interact ./lib/

# Restaurar scripts de API
mv blog-backup/api/atualizar_garden.py ./api/
mv blog-backup/api/gerar_rss.py ./api/
mv blog-backup/api/like.js ./api/
mv blog-backup/api/blogroll.js ./api/

# Restaurar workflows
mv blog-backup/.github/workflows/atualizar_garden.yml ./.github/workflows/
mv blog-backup/.github/workflows/dates.yml ./.github/workflows/
mv blog-backup/.github/workflows/rss.yml ./.github/workflows/
```

### Restaurar Apenas Blogroll com Interações

```bash
# Restaurar blogroll + dados de likes
mv blog-backup/blogroll ./blogroll
mv blog-backup/api/blogroll.js ./api/
mv blog-backup/lib/interact ./lib/
```

### Restaurar Apenas um Post

```bash
# Exemplo: recuperar um post específico
cp -r blog-backup/blog/ensaios/meu-post ./blog/ensaios/

# Se o post foi deletado recentemente, também restaurar entrada no garden
# Editar ./lib/garden/garden.json manualmente ou usar api/atualizar_garden.py
```

### Acessar Histórico de Posts

Todos os posts históricos (2012-2013) estão em:
```
blog-backup/blog/arquivo/
```

Arquivos são nomeados como:
```
2012-05-10_Adentrando_a_imaginação_de_Philip_Pullman.html
2012-07-11_Cine___Book__Esse_tal_Scott_Pilgrim.html
2013-11-18_Adentrando_ao_Limiar_das_Colinas_Sombrias__A_Terra.html
```

---

## 🔗 Dependências Externas

### No site principal (`/`)

Estes arquivos/pastas **dependem** do blog e foram inclusos no backup:

- `feed.xml` — Gerado por `gerar_rss.py`, servido em `/feed.xml`
- `lib/garden/garden.json` — Mantido por `atualizar_garden.py`
- `lib/garden/dates.json` — Gerado por `dates.yml`
- `lib/interact/likes.json` — Atualizado por `/api/like.js`
- Página `/blogroll` — Depende de `/api/blogroll` para buscar feeds

### Configurações Necessárias

Se restaurar o blog, certifique-se de:

1. **Variáveis de Ambiente Vercel:**
   ```
   GITHUB_TOKEN = token fine-grained com permissão Contents: Read and Write
   ```

2. **Arquivo `lib/garden/garden.json`** deve existir:
   ```json
   [
     {
       "slug": "meu-post",
       "title": "Título do Post",
       "path": "/blog/ensaios/meu-post.html",
       "format": "ensaio",
       "tags": [],
       "links": []
     }
   ]
   ```

3. **Arquivo `lib/interact/likes.json`** deve existir:
   ```json
   {
     "blog/ensaios/meu-post": 0
   }
   ```

---

## 📊 Estatísticas (ao fazer backup)

- **Total de posts:** centenas (principalmente no `/arquivo`)
- **Categorias do blog:** 8 (poesias, ensaios, contos, misc, ttrpg, nao-durmo, traducoes, workflow)
- **Blogs no blogroll:** ~25+ blogs brasileiros agregados
- **Arquivos de API:** 4 (2 Python + 2 JavaScript)
- **Workflows:** 3 (automações GitHub Actions)
- **Pastas lib:** 2 (garden + interact com registros completos)
- **Posts ativos:** depende do `garden.json` (feed RSS original limitava a 50)
- **Contadores de likes:** preservados em `lib/interact/likes.json`

---

## ⚠️ Pontos de Atenção

1. **`/blog/arquivo/`** contém posts muito antigos (2012-2013) — dados históricos
2. **Datas precisas** dependem de `git log` — precisão melhora com histórico completo
3. **Like counter** é persistido em GitHub via `lib/interact/likes.json` — dados não foram perdidos
4. **Garden.json** deve ser restaurado para que posts apareçam em listagens — é essencial
5. **RSS feed** foi **desativado** após remoção do blog — regenerar se restaurar
6. **Sitemap** foi **atualizado** para remover blog e blogroll — regenerar se restaurar
7. **CORS** em `/api/like.js` está restrito a `oieuoshi.vercel.app` — ajuste se domínio mudar
8. **Blogroll** depende de feeds RSS externos — pode haver timeouts se feeds estiverem lentos
9. **Lista de blogs** em `api/blogroll.js` pode ficar desatualizada — adicione/remova blogs conforme necessário
10. **lib/garden/** e **lib/interact/** foram movidas para backup — essenciais para funcionamento do blog

---

## 📝 Notas Finais

Este backup foi criado em **2026-06-09** durante remoção completa do blog e blogroll do site.

**O que foi movido:**
- Pasta `/blog` (posts e categorias)
- Pasta `/blogroll` (página agregadora)
- `/lib/garden` (registro de posts e datas)
- `/lib/interact` (contadores de likes)
- `/lib/bloglist.js` (renderizador de lista de posts)
- `/lib/blogroll.js` (renderizador de lista de blogs agregados)
- 4 scripts de API (Python + JavaScript)
- 3 workflows de automação
- Documentação completa (este arquivo)

**Atualizações no site principal:**
- `feed.xml` - Desativado (apenas header RSS, sem posts)
- `sitemap.xml` - Atualizado para incluir apenas seções ativas
- Mantidas: multimedia, notas, tattoo, sobre, index.html

Todos os arquivos, estruturas e automações estão preservados exatamente como eram para facilitar:
- Reconstrução completa do sistema de blog
- Migração para novo sistema de CMS/blog
- Recuperação de posts ou blogroll específicos
- Análise do código de automação
- Manutenção da lista de blogs agregados
- Restauração de dados de likes de usuários

Para dúvidas sobre estrutura específica, consulte comentários inline nos scripts Python/JavaScript nos respectivos arquivos de origem ou nesta documentação.

---

**Criado em:** 2026-06-09  
**Versão do backup:** 3.1 (inclui bloglist.js e blogroll.js de /lib)
