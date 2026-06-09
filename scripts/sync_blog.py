import os
import requests
import feedparser
from bs4 import BeautifulSoup
from urllib.parse import urljoin, urlparse

FEED_URL = "https://oieuoshi.blogspot.com/feeds/posts/default"
IMG_DIR = "assets/blog"
POSTS_DIR = "posts"

os.makedirs(IMG_DIR, exist_ok=True)
os.makedirs(POSTS_DIR, exist_ok=True)

def download_image(url):
    try:
        filename = os.path.basename(urlparse(url).path)
        path = os.path.join(IMG_DIR, filename)
        if not os.path.exists(path):
            img_data = requests.get(url).content
            with open(path, 'wb') as handler:
                handler.write(img_data)
        return f"/{IMG_DIR}/{filename}"
    except:
        return url # Retorna a URL original se falhar

def run():
    feed = feedparser.parse(FEED_URL)
    for entry in feed.entries:
        # Título como nome do arquivo
        safe_title = "".join([c if c.isalnum() else "-" for c in entry.title]).lower()
        file_path = os.path.join(POSTS_DIR, f"{safe_title}.html")
        
        # Processar conteúdo
        soup = BeautifulSoup(entry.content[0].value, 'html.parser')
        
        # Download de imagens
        for img in soup.find_all('img'):
            if img.get('src'):
                img['src'] = download_image(img['src'])
        
        # Salvar arquivo HTML
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(f"<h1>{entry.title}</h1>\n")
            f.write(str(soup))

if __name__ == "__main__":
    run()