import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";

// ---------- Configuração ----------
const BLOG = "https://oieuoshi.blogspot.com";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."); // raiz do repo
const POSTS_DIR = path.join(ROOT, "blog");
const ASSETS_DISK = path.join(ROOT, "assets", "blog"); // onde salva no disco
const ASSETS_URL = "/assets/blog";                      // como aparece no post
const MAP_FILE = path.join(ROOT, "blog", "scripts", "blogger-map.json");

// Coloque aqui o que vai no <head> de cada post, por exemplo o CSS do seu site:
// const HEAD_EXTRA = `<link rel="stylesheet" href="/style.css">`;
const HEAD_EXTRA = "";

const BLOGGER_IMG = /googleusercontent\.com|bp\.blogspot\.com|ggpht\.com/;
const PARA = "§§P§§";
const BLOCK_START = /^<(p|ul|ol|h[1-6]|blockquote|pre|table|figure|iframe|hr)[\s>/]/i;

// ---------- Mapa de posts já importados (ID do Blogger -> slug) ----------
const map = await fs.readFile(MAP_FILE, "utf8").then(JSON.parse).catch(() => ({}));

// ---------- Lê todos os posts do feed ----------
async function fetchAllEntries() {
  const all = [];
  for (let start = 1; ; ) {
    const url = `${BLOG}/feeds/posts/default?alt=json&max-results=150&start-index=${start}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Feed falhou: HTTP ${res.status}`);
    const entries = (await res.json()).feed.entry ?? [];
    all.push(...entries);
    if (entries.length < 150) break;
    start += entries.length;
  }
  return all;
}

// ---------- Imagens ----------
// troca /w400-h291-rw/ ou /s1600/ por /s0/ (tamanho original)
const originalSize = (url) => url.replace(/\/(?:s\d+|w\d+-h\d+)[^/]*\//, "/s0/");

async function downloadImage(url, slug, n) {
  const res = await fetch(originalSize(url));
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const type = (res.headers.get("content-type") ?? "").split(";")[0];
  const ext =
    { "image/jpeg": "jpg", "image/png": "png", "image/gif": "gif", "image/webp": "webp" }[type] ?? "png";
  const dir = path.join(ASSETS_DISK, slug);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, `${n}.${ext}`), Buffer.from(await res.arrayBuffer()));
  return `${ASSETS_URL}/${slug}/${n}.${ext}`;
}

// ---------- Limpeza do HTML do Blogger ----------
async function cleanContent(html, slug) {
  // <br><br> vira separador de parágrafo
  html = html.replace(/(<br\s*\/?>\s*){2,}/gi, PARA);
  const $ = cheerio.load(html, null, false);

  // desembrulha links que só envolvem a imagem (padrão do Blogger)
  $("a").each((_, a) => {
    const $a = $(a);
    if ($a.find("img").length && !$a.text().trim() && BLOGGER_IMG.test($a.attr("href") ?? "")) {
      $a.replaceWith($a.find("img").first());
    }
  });

  // baixa imagens do Blogger; as que já são suas ou externas ficam como estão
  let n = 1;
  for (const img of $("img").get()) {
    const src = $(img).attr("src") ?? "";
    if (!BLOGGER_IMG.test(src)) continue;
    try {
      $(img).attr("src", await downloadImage(src, slug, n++));
    } catch (e) {
      console.warn(`  ! imagem não baixada (${src}): ${e.message}`);
    }
  }

  // remove todos os atributos de formatação (style, class, id...)
  const keep = {
    a: ["href"],
    img: ["src", "alt"],
    iframe: ["src", "width", "height", "allowfullscreen", "title"],
  };
  $("*").each((_, el) => {
    const allowed = keep[el.tagName] ?? [];
    for (const attr of Object.keys(el.attribs ?? {})) {
      if (!allowed.includes(attr)) $(el).removeAttr(attr);
    }
  });

  $("a[name]").remove();
  $("span, font").each((_, el) => $(el).replaceWith($(el).contents()));
  // div vira só uma quebra de parágrafo (evita <p> dentro de <p>)
  $($("div").get().reverse()).each((_, el) => $(el).replaceWith(`${PARA}${$(el).html()}${PARA}`));

  // monta os parágrafos
  const paragraphs = $.html()
    .replace(/(§§P§§\s*){2,}/g, PARA)
    .replace(/&nbsp;|\u00a0/g, " ")
    .split(PARA)
    .map((chunk) => chunk.trim())
    .filter((chunk) => chunk && chunk !== "<br>" && chunk !== "<br/>")
    .map((chunk) => (BLOCK_START.test(chunk) ? chunk : `<p>${chunk}</p>`));

  return paragraphs.join("\n\n");
}

// ---------- Página HTML ----------
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function buildPage(title, date, body) {
  const pretty = new Date(`${date}T12:00:00Z`).toLocaleDateString("pt-BR", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} - Uoshi</title>
${HEAD_EXTRA}
</head>
<body>
<article>
<h1>${esc(title)}</h1>
<time datetime="${date}">${pretty}</time>

${body}
</article>
</body>
</html>
`;
}

// ---------- Slug sem colisão ----------
const exists = (p) => fs.access(p).then(() => true, () => false);

async function uniqueSlug(base) {
  const taken = new Set(Object.values(map));
  let slug = base;
  for (let i = 2; taken.has(slug) || slug === "scripts" || (await exists(path.join(POSTS_DIR, slug))); i++) {
    slug = `${base}-${i}`;
  }
  return slug;
}

// ---------- Principal ----------
let created = 0;

for (const entry of await fetchAllEntries()) {
  const id = entry.id.$t.split("post-").pop();
  if (map[id]) continue; // já importado

  const href = entry.link.find((l) => l.rel === "alternate")?.href;
  if (!href) continue;

  const baseSlug = new URL(href).pathname.split("/").pop().replace(/\.html$/, "");
  const slug = await uniqueSlug(baseSlug);

  const title = entry.title.$t;
  const date = entry.published.$t.slice(0, 10); // AAAA-MM-DD
  const body = await cleanContent(entry.content?.$t ?? "", slug);

  const dir = path.join(POSTS_DIR, slug);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(path.join(dir, "index.html"), buildPage(title, date, body));

  map[id] = slug;
  created++;
  console.log(`+ ${slug}`);
}

await fs.mkdir(path.dirname(MAP_FILE), { recursive: true });
await fs.writeFile(MAP_FILE, JSON.stringify(map, null, 2) + "\n");
console.log(`\n${created} post(s) novo(s).`);