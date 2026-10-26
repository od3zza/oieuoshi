import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import * as cheerio from "cheerio";
import TurndownService from "turndown";

// ---------- Configuração ----------
const BLOG = "https://oieuoshi.blogspot.com";
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../.."); // raiz do repo
const POSTS_DIR = path.join(ROOT, "blog");
const ASSETS_DISK = path.join(ROOT, "assets", "blog"); // onde salva no disco
const ASSETS_URL = "/assets/blog";                      // como aparece no post
const MAP_FILE = path.join(ROOT, "blog", "scripts", "blogger-map.json");

const BLOGGER_IMG = /googleusercontent\.com|bp\.blogspot\.com|ggpht\.com/;
const PARA = "§§P§§";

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

// ---------- Limpeza do HTML do Blogger -> Markdown ----------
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
  $($("div").get().reverse()).each((_, el) => $(el).replaceWith(`<p>${$(el).html()}</p>`));

  const td = new TurndownService({
    headingStyle: "atx",
    bulletListMarker: "-",
    emDelimiter: "*",
    codeBlockStyle: "fenced",
  });
  td.keep(["iframe"]);

  return td
    .turndown($.html())
    .replaceAll(PARA, "\n\n")
    .replace(/\u00a0/g, " ")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

// ---------- Slug sem colisão ----------
const fileExists = (p) => fs.access(p).then(() => true, () => false);

async function uniqueSlug(base) {
  const taken = new Set(Object.values(map));
  let slug = base;
  for (let i = 2; taken.has(slug) || (await fileExists(path.join(POSTS_DIR, `${slug}.md`))); i++) {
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

  await fs.mkdir(POSTS_DIR, { recursive: true });
  await fs.writeFile(
    path.join(POSTS_DIR, `${slug}.md`),
    `---\ntitle: ${JSON.stringify(title)}\ndate: ${date}\n---\n\n${body}\n`
  );

  map[id] = slug;
  created++;
  console.log(`+ ${slug}`);
}

await fs.mkdir(path.dirname(MAP_FILE), { recursive: true });
await fs.writeFile(MAP_FILE, JSON.stringify(map, null, 2) + "\n");
console.log(`\n${created} post(s) novo(s).`);