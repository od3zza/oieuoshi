const fs = require('fs');
const path = require('path');
const cheerio = require('cheerio');

const blogDir = path.join(__dirname, 'blog', 'arquivo');

console.log('Iniciando a correção dos links das imagens...');

// Pega todos os arquivos .html da pasta
const arquivos = fs.readdirSync(blogDir).filter(file => file.endsWith('.html'));
let postsAtualizados = 0;

arquivos.forEach(arquivo => {
    const filePath = path.join(blogDir, arquivo);
    const slug = path.basename(arquivo, '.html');
    
    // Lê o conteúdo atual do post
    const html = fs.readFileSync(filePath, 'utf-8');
    const $ = cheerio.load(html, { decodeEntities: false });
    
    const imagens = $('img');
    let htmlModificado = false;

    if (imagens.length > 0) {
        // Percorre todas as imagens do post
        imagens.each((i, el) => {
            const img = $(el);
            const src = img.attr('src');
            
            // Verifica se a imagem ainda está com um link externo (do Google)
            if (src && src.startsWith('http')) {
                // Monta o nome exato que o script anterior gerou
                const nomeImagem = `${slug}-${i + 1}.webp`;
                const novoCaminho = `/assets/blog/arquivo/${nomeImagem}`;
                
                // 1. Atualiza a tag <img>
                img.attr('src', novoCaminho);
                img.removeAttr('width');
                img.removeAttr('height');
                
                // 2. Atualiza a tag <a> pai (o Blogspot sempre cria um link em volta da imagem)
                const parentA = img.parent('a');
                if (parentA.length > 0 && parentA.attr('href') && parentA.attr('href').startsWith('http')) {
                    parentA.attr('href', novoCaminho);
                }
                
                htmlModificado = true;
            }
        });
    }

    // Se houve alguma alteração, salva o arquivo por cima
    if (htmlModificado) {
        fs.writeFileSync(filePath, $.html(), 'utf-8');
        postsAtualizados++;
    }
});

console.log(`\n✅ Sucesso! ${postsAtualizados} posts foram corrigidos.`);
console.log('Todos os links antigos do Blogspot foram substituídos pelos caminhos da pasta /assets.');