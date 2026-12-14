"""Check static public URLs and noindex boundaries before uploading Pages."""
from pathlib import Path
from html.parser import HTMLParser
import xml.etree.ElementTree as ET
from urllib.parse import urlsplit
ROOT=Path(__file__).resolve().parents[1]
BASE='https://marvelitaliafans.it'
NS={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
class Head(HTMLParser):
    def __init__(self):
        super().__init__();self.canonical=[];self.meta={};self.titles=0;self.in_head=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='head':self.in_head=True
        if not self.in_head:return
        if tag=='title':self.titles+=1
        if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
        if tag=='meta':
            k=a.get('name') or a.get('property')
            if k:self.meta.setdefault(k,[]).append(a.get('content',''))
    def handle_endtag(self,tag):
        if tag=='head':self.in_head=False
def parse(path):
    h=Head();h.feed((ROOT/path).read_text(encoding='utf-8'));return h
public={'/':'index.html','/gioca/':'gioca/index.html','/privacy/':'privacy/index.html','/terms/':'terms/index.html'}
urls=[x.text for x in ET.parse(ROOT/'pages-sitemap.xml').findall('s:url/s:loc',NS)]
assert len(urls)==len(set(urls))
assert set(urls)=={BASE+p for p in [*public,'/archivio-tva/']}
for path,file in public.items():
    h=parse(file);assert h.canonical==[BASE+path],file
    assert h.titles==1 and len(h.meta.get('description',[]))==1 and h.meta['description'][0],file
    assert 'noindex' not in ' '.join(h.meta.get('robots',[])).lower(),file
    if path in ('/','/gioca/'):
        assert h.meta.get('og:url')==[BASE+path]
        for k in ('og:title','og:description','og:type','og:locale'):assert len(h.meta.get(k,[]))==1,(file,k)
for file in ['account/index.html','account/staff/index.html']:
    h=parse(file);assert 'noindex' in ' '.join(h.meta.get('robots',[])).lower(),file
sitemaps=[x.text for x in ET.parse(ROOT/'sitemap.xml').findall('s:sitemap/s:loc',NS)]
assert len(sitemaps)==len(set(sitemaps)) and set(sitemaps)=={BASE+p for p in ['/pages-sitemap.xml','/marvel-news/sitemap.xml','/marvel-news/news-sitemap.xml']}
assert 'Sitemap: '+BASE+'/sitemap.xml' in (ROOT/'robots.txt').read_text(encoding='utf-8')
print('PASS: public canonical URLs, sitemap index, metadata and private noindex')
