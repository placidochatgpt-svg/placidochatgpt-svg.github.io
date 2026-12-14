"""Read-only public HTTP checks. No login, cookies, credentials or user data."""
import json
import re
import sys
import time
import xml.etree.ElementTree as ET
from html.parser import HTMLParser
from urllib.request import Request, urlopen
from urllib.parse import urlsplit

BASE='https://marvelitaliafans.it'
NS={'s':'http://www.sitemaps.org/schemas/sitemap/0.9'}
MAX_BYTES=12_000_000

def get(path):
    assert path.startswith('/') and not path.startswith('//'),path
    url=BASE+path
    for attempt in range(3):
        try:
            with urlopen(Request(url,headers={'User-Agent':'MIF-Public-Healthcheck/1.0','Accept-Encoding':'identity'}),timeout=25) as r:
                assert r.status==200,(path,r.status)
                assert urlsplit(r.geturl()).netloc=='marvelitaliafans.it',r.geturl()
                body=r.read(MAX_BYTES+1)
                assert len(body)<=MAX_BYTES,(path,'size limit')
                print(f'HTTP 200 {path}: {len(body)} bytes',flush=True)
                return body.decode('utf-8-sig')
        except Exception:
            if attempt==2:raise
            time.sleep(3*(attempt+1))

class Page(HTMLParser):
    def __init__(self):
        super().__init__();self.canonical=[];self.robots=[];self.links=set();self.scripts=[];self.current=[];self.disabled_shop=False
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag=='link' and a.get('rel')=='canonical':self.canonical.append(a.get('href'))
        if tag=='meta' and a.get('name')=='robots':self.robots.append(a.get('content',''))
        if tag=='a' and a.get('href'):
            self.links.add(a['href'])
            if a.get('aria-current')=='page':self.current.append(a['href'])
        if tag=='script' and a.get('src'):self.scripts.append(a['src'])
def parse(path):
    p=Page();p.feed(get(path));return p

for path in ('/','/archivio-tva/','/gioca/','/marvel-news/'):
    p=parse(path)
    assert p.canonical==[BASE+path],(path,p.canonical)
    assert 'noindex' not in ' '.join(p.robots).lower(),path
    for link in ('/','/archivio-tva/','/gioca/','/marvel-news/'):
        assert link in p.links,(path,'missing link',link)
    assert path in p.current,(path,'active navigation',p.current)
    assert sum(src.split('?')[0]=='/account/portal-account.js' for src in p.scripts)==1,(path,'account module count')
    print('PASS public navigation and canonical',path)
for path in ('/account/','/account/staff/'):
    p=parse(path)
    assert 'noindex' in ' '.join(p.robots).lower(),path
    print('PASS private noindex',path)

assert 'Sitemap: '+BASE+'/sitemap.xml' in get('/robots.txt')
def locations(path,kind):
    root=ET.fromstring(get(path))
    values=[e.text for e in root.findall('s:'+kind+'/s:loc',NS)]
    assert len(values)==len(set(values)),path
    assert all(v and v.startswith(BASE+'/') for v in values),path
    return set(values)
assert locations('/sitemap.xml','sitemap')=={BASE+p for p in ('/pages-sitemap.xml','/marvel-news/sitemap.xml','/marvel-news/news-sitemap.xml')}
assert locations('/pages-sitemap.xml','url')=={BASE+p for p in ('/','/archivio-tva/','/gioca/','/privacy/','/terms/')}
articles=locations('/marvel-news/sitemap.xml','url')
recent=locations('/marvel-news/news-sitemap.xml','url')
assert recent<=articles
assert BASE+'/marvel-news/' in articles and BASE+'/marvel-news/archivio/' in articles
sample=sorted(v for v in articles if re.fullmatch(BASE+r'/marvel-news/notizie/[a-f0-9]{16}/',v))
assert sample,'No published articles'
p=parse(sample[0][len(BASE):]);assert p.canonical==[sample[0]],sample[0]
print(f'PASS sitemaps: {len(sample)} indexed article URLs; {len(recent)} recent URLs')
calendar=json.loads(get('/archivio-tva/release-calendar.json'))
assert calendar['schema']=='mif-release-calendar-v1' and calendar['items']
feed=json.loads(get('/marvel-news/feed.json'))
assert feed['schema']=='marvel-news-published-v1' and isinstance(feed['items'],list)
assert not any(BASE+'/marvel-news/notizie/'+x['id']+'/' in articles for x in feed['items'] if x.get('spoiler'))
print('PASS public feed/calendar and spoiler sitemap exclusion')
print('PUBLIC_PORTAL_HEALTH_PASS — HTTP and markup only, not a visual or authenticated audit')
