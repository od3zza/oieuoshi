# Relatório de Análise de CSS - Projeto oieuoshi

**Data:** 2026-06-21

## 1. Objetivo

Este relatório documenta a análise de uso de estilos CSS no arquivo `lib/style.css`, comparando com todas as páginas HTML do projeto.
O objetivo é identificar quais seletores estão efetivamente sendo usados e quais podem ser considerados mortos (não utilizados).

## 2. Metodologia

A análise foi realizada em dois passos:

1. Extração de todas as classes e IDs presentes nos arquivos HTML do projeto.
2. Extração de todos os seletores de classe e ID definidos em `lib/style.css`.
3. Comparação entre os seletores definidos e os seletores usados.

Também foi verificado se alguns seletores podem ser utilizados dinamicamente via JavaScript, embora o foco principal tenha sido o uso estático em HTML.

## 3. Resultados principais

### 3.1 Seletores realmente usados no projeto

- `.container`
- `.content`
- `.footer`
- `.gallery`
- `.main`
- `.sidebar`
- `.top-nav`
- `#bg-gif`
- `#logo`

### 3.2 Seletores presentes no HTML, mas não definidos no CSS

Esses seletores aparecem no HTML, mas não foram encontrados definidos em `lib/style.css`:

- `.sections`
- `.sidebar-text`
- `#imagens`
- `#meus-grifos`
- `.home-page`

### 3.3 Seletores CSS definidos, mas não usados no projeto

A análise encontrou **94 seletores não usados** no CSS. Entre eles estão:

- classes de artigos e notas: `.article-card`, `.article-title`, `.articles-container`
- classes de comentários: `.comments-form`, `.comments-list`, `.comment-author`
- classes de destaques/anotações: `.highlight`, `.highlight-text`, `.highlights-container`
- classes de dark mode: `.dark-mode`
- classes de jardim digital: `.gd-node`, `.gd-related-post`, `.gd-tag`, `.gd-footer`
- classes de post e status: `.post-date`, `.post-footer`, `.post-status`, `.growing`, `.seedling`
- classes de like: `.like-btn`, `.like-count`, `.like-icon`, `.liked`
- classes de lightbox: `.lightbox-overlay`, `.lightbox-image`
- classes de footnotes: `.expanding-footnote`, `.footnote-ref`, `.footnote-text`, `.toggle-btn`
- classes de estados e controles gerais: `.loading`, `.error`, `.success`, `.empty-state`, `.menu`, `.no-comments`

Além disso, o CSS contém várias IDs que são cores e valores hexadecimais inseridos no arquivo por meio de padrões de correspondência; essas entradas não são IDs válidos usados pelo HTML.

## 4. Observações específicas

### 4.1 Mismatch de ID de fundo

O HTML usa `#bg-gif` como identificador para o elemento de background, e o CSS também define `#bg-gif`.
Este relatório corrige a análise anterior que considerou `#bg-video`.

### 4.2 Estruturas HTML comuns

O projeto tem um padrão de layout consistente em várias páginas:

- `.container`
- `.sidebar`
- `.sidebar-text`
- `.sections`
- `.main` ou `.content`
- `.gallery`
- `.footer`

### 4.3 Classes ou IDs típicos sem estilo

O projeto usa alguns identificadores estruturais sem regras CSS associadas. Isso pode significar que eles são estilizados por outro arquivo ou que ainda precisam ser adicionados.

## 5. Recomendações

### 5.1 Limpeza imediata

Remover seletores mortos em `lib/style.css` que não são usados no HTML atual do projeto. Isso inclui:

- todo o bloco de estilo de comentários
- todo o bloco de estilo de lightbox
- todo o bloco de estilo do jardim digital
- todo o bloco de estilos de post/status/like
- todo o bloco de footnotes/expanding-footnote
- todo o bloco de dark mode, se não estiver ativo em qualquer página

### 5.2 Correções de estilo ausente

Adicionar ou revisar definições CSS para:

- `.sections`
- `.sidebar-text`
- `#imagens`
- `#meus-grifos`
- `.home-page`

Esses seletores estão presentes no HTML e podem precisar de regras visuais.

### 5.3 Verificação futura

Revisar o arquivo novamente quando as páginas de `audiovisual` e `notas` estiverem ajustadas, porque a estrutura do projeto tende a evoluir e alguns estilos podem voltar a ser necessários.

## 6. Próximos passos sugeridos

1. Manter apenas os estilos realmente usados e mover todas as regras não utilizadas para um arquivo de análise temporário antes de excluir.
2. Adicionar os estilos faltantes aos seletores usados no HTML.
3. Validar o visual em pelo menos uma página de cada área do site (`index.html`, `audiovisual`, `multimedia`, `notas`, `sobre`, `tatuagem`).
4. Considerar a criação de um CSS mais enxuto com base nas classes efetivamente usadas.

## 7. Arquivos analisados

Foram cobertos todos os arquivos `.html` do repositório, incluindo páginas nas pastas:

- `audiovisual/`
- `multimedia/`
- `notas/`
- `pintura/`
- `playground/`
- `sobre/`
- `tatuagem/`

---

Relatório gerado para consulta futura. Se quiser, posso também criar uma versão reduzida do CSS contendo apenas os estilos utilizados atualmente.