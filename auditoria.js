const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const blogDir = path.join(__dirname, 'blog', 'arquivo');
const outputFile = path.join(__dirname, 'relatorio_blog.csv');

console.log('Iniciando a auditoria dos posts. Isso pode levar alguns segundos...');

// Pega todos os HTMLs, ignorando o index.html da lista
const arquivos = fs.readdirSync(blogDir).filter(file => file.endsWith('.html') && file !== 'index.html');

// Cabeçalho do arquivo CSV
let csvContent = "Arquivo;Tamanho (KB);Data;Categoria;Qtd Imagens;Tipos de Imagem;Qtd Links Internos\n";

arquivos.forEach(arquivo => {
    const filePath = path.join(blogDir, arquivo);
    const stats = fs.statSync(filePath);
    const tamanhoKB = (stats.size / 1024).toFixed(2);
    
    const html = fs.readFileSync(filePath, 'utf-8');
    const $ = cheerio.load(html, { decodeEntities: false });
    
    // Captura Categoria (Tag) e Data geradas no nosso template padrão
    const categoria = $('.category').first().text().trim() || 'N/A';
    const dataPost = $('time').first().attr('datetime') || 'N/A';
    
    // Análise de Imagens
    const imagens = $('img');
    const qtdImagens = imagens.length;
    const extensoesImagens = new Set();
    
    imagens.each((i, el) => {
        const src = $(el).attr('src');
        if (src) {
            // Extrai a extensão final do link da imagem
            const ext = path.extname(src.split('?')[0]).toLowerCase();
            if (ext) extensoesImagens.add(ext);
        }
    });
    const tiposImagens = qtdImagens > 0 ? Array.from(extensoesImagens).join(', ') : 'Nenhuma';

    // Análise de Links Internos (links que começam com "/" e não com "http")
    const links = $('a');
    let qtdLinksInternos = 0;
    
    links.each((i, el) => {
        const href = $(el).attr('href');
        if (href && href.startsWith('/')) {
            qtdLinksInternos++;
        }
    });

    // Adiciona a linha ao CSV
    csvContent += `${arquivo};${tamanhoKB};${dataPost};${categoria};${qtdImagens};${tiposImagens};${qtdLinksInternos}\n`;
});

// Salva o relatório no disco
fs.writeFileSync(outputFile, csvContent, 'utf-8');

console.log(`✅ Auditoria concluída com sucesso! Foram analisados ${arquivos.length} posts.`);
console.log(`Abra o arquivo "relatorio_blog.csv" na raiz do seu projeto.`);