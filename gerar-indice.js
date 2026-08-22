const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const arquivoDir = path.join(__dirname, 'blog', 'arquivo');
// O arquivo final será criado como /blog/arquivo/index.html
const outputFile = path.join(arquivoDir, 'index.html'); 

console.log('Lendo os posts para gerar o índice...');

// Pega todos os arquivos .html, mas ignora o index.html caso você rode o script mais de uma vez
const arquivos = fs.readdirSync(arquivoDir).filter(file => file.endsWith('.html') && file !== 'index.html');

let listaLinks = '';

arquivos.forEach(arquivo => {
    const filePath = path.join(arquivoDir, arquivo);
    const html = fs.readFileSync(filePath, 'utf-8');
    const $ = cheerio.load(html);
    
    // Tenta capturar o título da tag <h1>. Se não encontrar, pega da tag <title>.
    let titulo = $('h1').first().text().trim();
    if (!titulo) {
        titulo = $('title').first().text().trim().replace(' | Meu Site', '');
    }
    // Se o post não tiver título nenhum no HTML, usa o nome do próprio arquivo
    if (!titulo) {
        titulo = arquivo.replace('.html', '').replace(/-/g, ' ');
    }

    // Cria o item da lista com o link apontando para o arquivo correto
    listaLinks += `                <li><a href="/blog/arquivo/${arquivo}">${titulo}</a></li>\n`;
});

// Template HTML para a página de índice
const htmlFinal = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Arquivo do Blog | Meu Site</title>
    <!-- Substitua pelo caminho real do seu CSS -->
    <link rel="stylesheet" href="/styles.css">
</head>
<body>
    <header>
        <nav><a href="/">Voltar para Home</a> | <a href="/blog">Blog</a></nav>
    </header>
    <main class="post-container">
        <article>
            <h1>Arquivo de Postagens</h1>
            <p>Navegue por todas as publicações antigas do blog:</p>
            <ul>
${listaLinks}
            </ul>
        </article>
    </main>
</body>
</html>`;

fs.writeFileSync(outputFile, htmlFinal, 'utf-8');
console.log(`✅ Sucesso! O índice foi gerado com ${arquivos.length} links.`);
console.log('Acesse a página em /blog/arquivo/index.html');