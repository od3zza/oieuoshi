---
title: "Porque eu fiz uma extensão pra salvar textos destacados"
date: 2026-02-13
---

> Antes de mais nada, esse post, sem querer, virou quase um *estudo de caso* :D então separei em alguns tópicos pra ficar mais fluído, mas prometo que é rápido, fácil e *barato! Léeeeeegou!*

### Quantos GB tem na sua cuca?

**Quanta informação diária você acha que vê navegando na internet?** Eu nem estou considerando o tempo que você passa nas redes sociais. Não é fácil achar uma fonte confiável, mas apenas para ilustra—e pelo que encontrei: *0.4 zettabytes* de dados foram gerados em 2025 > isso é uns *400 milhões de terabytes* por dia > nosso cérebro processa uns *70 gigabytes* por dia.

Sejam esses valores precisos ou não, nós sabemos que é coisa pra caralho. E de tudo isso, se nós guardarmos efetivamente algumas centenas de megabytes na memória, eu diria que é otimismo. Não atoa estamos constantemente criando *bookmarks*, salvando links, baixando e enviando arquivos, mas tudo tem um limite, e eu diria que o nosso limite de capacidade de organização está *indo pra fita* junto com a nossa sanidade.

Eu descobri a necessidade e a importância de criar metodologias de organização durante o mestrado. E não tô falando de algo científico, mas de boas práticas para nos relacionarmos e lidarmos com dados que temos contato na internet. Ainda assim, continuo sofrendo, mas..

### Se ninguém faz, eu faço!

Dois dos meus maiores desafios sempre foi: catalogar referências *(pois quando se está na academia, tudo o que você lê tem importância — até memes, e catalogar já nas normas da ABNT pode salvar muito do seu tempo)* e salvar recortes de conteúdos textuais *(perdi a conta de quantas vezes li algo irado em um site e fechei, depois nunca mais achei)*. Pro primeiro desafio, descobri o [MyBib](https://www.mybib.com/), e compartilho com vocês. Nesse site você consegue salvar referências de livros, filmes, links, artigos, tudo! e já nas normas da ABNT ou outras dezenas nacionais e internacionais. Você pode nem precisar da ABNT, mas é uma ferramenta maneira pra organizar listas com informações mais precisas.

Para o segundo desafio, foi muito tempo testando. Inicialmente, eu salvava os links e separava por *tags* em sites de *feed RSS*, que são tipo bibliotecas que você salva sites e pode ler eles direto na plataforma e receber notificação de atualização. Porém, são pagos, caros e ruins. Então descobri algumas extensões, como [WebHighlights](https://web-highlights.com/), que você instala no navegador e consegue selecionar e salvar trechos de textos na *web*, separar por *tags*, etc. Porém, a versão *free* era horrível e a paga apenas em dólar (foda-se). Então descobri o [Glasp](https://glasp.co/), uma *startup* com um *webapp* como o anterior, mas focado em conhecimento compartilhado... você podia ver quem salvou as mesmas páginas que você, seguia outros usuários, algo como uma comunidade. Mas, novamente, tinha um milhão de funções desnecessárias, muitas vezes falhava, a versão paga é em dólar e a *free* é meio blé.

Então, com *fogo no rabo*, pra variar, pensei: MANO! VOU CRIAR ESSA PORRA!

**Uoshi Highlights surge em sua versão 1.0** HAHA! Sério. Passei semanas estudando um bocado de código que eu ainda não tinha precisado, abusando do Gemini pra me explicar muitas linhas que eu precisava criar, mas acabava perdido, e muitas horas pensando como essa ferramenta deveria ser — pra mim.

![](/assets/blog/porque-eu-fiz-uma-extensao-pra-salvar/1.png)

### E finalmente...

Eu tirei *váaaaaarias* *piras* sobre como seria essa ferramenta. Acabou que a melhor saída foi uma extensão pro navegador *(HTML, CSS e um bruto dum JS + repositório GIT)*. Basicamente, essa extensão reconhece textos que eu seleciono em uma página e armazena temporariamente, até eu selecionar outro texto ou fechar o navegador. Então, a extensão possui uma *pop-up* onde eu consigo visualizar tudo o que foi selecionado e o link de origem, definir uma cor para destacar o texto no site que estou lendo, também adicionar comentários sobre a página ou especificamente sobre o trecho destacado. Também adicionar *tags* pra eu não me perder.

![](/assets/blog/porque-eu-fiz-uma-extensao-pra-salvar/2.png)

*

*Trechinho [destacado no post](https://deniac.com/2026/01/31/todos-deveriamos-blogar-mais-e-nos-conectar-mais-com-estranhos/) do Deniac.*

*

Quando eu clico em 'Salvar Highlight', todas as informações são enviadas pra um arquivo *.json* que fica em um repositório no [GitHub](https://github.com/od3zza/oieuoshi.blogspot.com) e é espelhado por um código na página '[Destaques](https://oieuoshi.blogspot.com/p/destaques.html)' aqui no blog, onde eu posso acessar a qualquer momento pra conferir, pegar as referências e também compartilhar com o mundo.

Não foi a solução mais genial, pois não dou *dev*, mas funcionou bem demais pra mim.

![](/assets/blog/porque-eu-fiz-uma-extensao-pra-salvar/3.png)

Quem sabe o próximo passo é aprimorar a interface da *pop-up* e fazer com que reconheça também textos de PDF. *Que sonho...*

### Sobre a importância de compartilhar

Quem lê esse blog há mais tempo sabe que eu sou *heavy user* da rede, eu surfo o dia todo e troco muitos dados. Ter um espaço especialmente para organizar recortes é algo vital pra mim, principalmente em época de estudos. Acho que a blogosfera ainda é um espaço acolhedor e que resiste às pressões contemporâneas ao assumir seu próprio ritmo, quebrando lógicas produtivas e temporais. Mas mais do que isso, ainda é um espaço para compartilhar. Várias vezes recebi e-mail ou *inbox* nas redes de pessoas que encontraram algo legal ou que estavam procurando enquanto *fuçavam* minhas postagens ou as páginas, e é sobre isso.

Acho que hoje, mais do que nunca, nós precisamos de um espaço como esse, que não tenhamos a ansiedade das métricas, e possamos apenas *plantar e cultivar* aquilo que queremos. Não atoa eu amo tanto a filosofia dos [Jardins Digitais](https://oieuoshi.blogspot.com/2025/02/breve-historia-e-filosofia-do-jardim.html) e tantas outras disruptivas e subversivas, pois elas se preocupam com o florescer da nossa consciência sobre o modo com que nos relacionamos com a tecnologia e os dados.

Enfim. Acho que é isso, não entrei em detalhes técnicos, mas se alguém se interessar, consegue espiar o repositório no GitHub... talvez eu faça um tutorial pra vocês criarem suas próprias extensões de *highlights*, o que acham?
