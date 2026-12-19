"""Generate useful static game guides and search assets; the app bundle remains the offline core."""
from pathlib import Path
from html import escape
from urllib.parse import quote
import json,os,re,struct,zlib
from search_catalogue import games as catalogue, by_id, kids, collections, paths
root=Path('dist');origin='https://www.dopop.fun'
preview=os.environ.get('VERCEL_ENV')=='preview'
app=(root/'index.html').read_text()
analytics=re.search(r'<!-- DOPOP_FARO_BASELINE -->\s*<script>.*?</script>',app,re.S)
assert analytics,'Shared production telemetry loader missing'
for name in ('theme.js','theme-colors.js'):(root/name).write_text((Path('app')/name).read_text())
(root/'guide.css').write_text(Path('seo/guide.css').read_text())
(root/'guide-client.js').write_text(Path('seo/guide-client.js').read_text())
brand='<a class="brand" href="/" aria-label="DoPop home"><span class="brand-mark" aria-hidden="true"><i></i><i></i><i></i><i></i></span>dopop</a>'
def structured(data):return '<script type="application/ld+json">'+json.dumps(data,ensure_ascii=False).replace('<','\\u003c')+'</script>'
def page(title,description,path,content,schema):
    canonical=origin+path
    image,alt=social.get(path,('/social-card.png','DoPop blue dot mark on a pale dotted background'))
    head='''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#fbfcff">'''
    head+='<title>'+escape(title)+'</title><meta name="description" content="'+escape(description,quote=True)+'"><link rel="canonical" href="'+canonical+'"><meta name="robots" content="'+('noindex,follow' if preview else 'index,follow')+'">'
    for prop,value in [('og:type','website'),('og:site_name','DoPop'),('og:title',title),('og:description',description),('og:url',canonical),('og:image',origin+image),('og:image:width','1200'),('og:image:height','630'),('og:image:alt',alt)]:head+='<meta property="'+prop+'" content="'+escape(value,quote=True)+'">'
    head+='<meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+escape(title,quote=True)+'"><meta name="twitter:description" content="'+escape(description,quote=True)+'"><meta name="twitter:image" content="'+origin+image+'">'
    head+='<script src="/theme-colors.js"></script><script src="/theme.js"></script><link rel="stylesheet" href="/guide.css"><script src="/guide-client.js" defer></script>'+structured(schema)+analytics[0]+'</head>'
    return head+'<body><header>'+brand+'<a href="/">Play all games</a></header><main id="homePage">'+content+'</main><footer class="guide-footer"><p class="home-foot"><a href="/">Play all games</a><a href="/games">Game guides</a><a href="/kids">Kids</a><a href="/?privacy=1">Privacy &amp; analytics</a></p><p>No ads, accounts or purchases. Saves stay on this device.</p></footer></body></html>'
def link(item):
    return '<a href="'+item['path']+'">'+escape(item['name'])+'</a>'

def grid(entries):
    return '<ul class="game-list">'+''.join('<li>'+link(g)+'<p>'+escape(g['summary'])+'</p></li>' for g in entries)+'</ul>'

def crumbs(entries):
    return '<nav class="breadcrumbs" aria-label="Breadcrumb"><ol>'+''.join('<li>'+('<a href="'+url+'">'+escape(label)+'</a>' if url else escape(label))+'</li>' for label,url in [('Home','/')]+entries)+'</ol></nav>'

def breadcrumb_schema(entries):
    return {'@type':'BreadcrumbList','itemListElement':[{'@type':'ListItem','position':i,'name':name,'item':origin+path} for i,(name,path) in enumerate([('Home','/')]+entries,1)]}

def write(path,title,description,content,schema):
    dest=root/(path[1:]+'.html')
    dest.parent.mkdir(exist_ok=True,parents=True)
    dest.write_text(page(title,description,path,content,schema))

def directory(path,title,description,heading,intro,sections,parents):
    items=[]
    body=crumbs(parents+[(heading,None)])+'<section class="directory"><p class="eyebrow">Free to play · No ads · No login</p><h1>'+escape(heading)+'</h1>'+intro
    for label,entries in sections:
        body+='<h2>'+escape(label)+'</h2>'+grid(entries)
        items.extend(entries)
    body+='</section>'
    entries=[{'@type':'ListItem','position':i,'name':g['name'],'url':origin+g['path']} for i,g in enumerate(items,1)]
    schema={'@context':'https://schema.org','@graph':[{'@type':'CollectionPage','name':heading,'url':origin+path,'mainEntity':{'@type':'ItemList','itemListElement':entries}},breadcrumb_schema(parents+[(heading,path)])]}
    write(path,title,description,body,schema)

def related(row,group):
    start=group.index(row)
    next_items=[group[(start+n)%len(group)] for n in (1,2,-1)]
    return '<h2>Try next</h2><ul class="related">'+''.join('<li>'+link(g)+'</li>' for g in next_items)+'</ul>'

def detail(row,parents,section,play,steps,label,suggestion,group):
    name=escape(row['name'])
    path=row['path']
    image='/cards/'+row['id']+'.jpg'
    card=Path('seo'+image)
    if card.is_file():
        (root/'cards').mkdir(exist_ok=True)
        (root/image[1:]).write_bytes(card.read_bytes())
    else:
        raise ValueError('Missing preview for '+path)
    social[path]=(image,row['name']+' in DoPop')
    body=crumbs(parents+[(row['name'],None)])
    body+='<article><p class="eyebrow">'+escape(section)+'</p><h1>'+name+'</h1><p>'+escape(row['summary'])+'</p>'
    body+='<a class="play-link" data-play-game="'+row['id']+'" href="'+play+'">Play '+name+' →</a>'
    body+=steps+'<h2>'+escape(label)+'</h2><p>'+escape(suggestion)+'</p>'
    if 'controls' in row:
        body+='<h2>Controls and progress</h2><p>'+escape(row['controls'])+'</p><p>'+escape(row['progress'])+'</p>'
        body+='<h2>Offline play and saves</h2><p>Open DoPop online and wait for Ready for offline play before disconnecting. Saves belong to this browser. Export a backup from Offline &amp; saves before clearing site data.</p>'
    else:
        body+='<p class="note">Free to play, with no ads or login. For offline play, open <a href="/#playground">Playground</a> online first and wait for the offline download to finish.</p>'
    body+=related(row,group)+'</article>'
    url=origin+path
    entity={'@type':['WebApplication','VideoGame'] if 'controls' in row else 'WebApplication','@id':url+'#game','name':row['name'],'url':url,'image':origin+image,'description':row['summary'],'applicationCategory':'EducationalApplication' if row['group'] in ('cards','littleGames') else 'GameApplication','operatingSystem':'Any device with a modern web browser','browserRequirements':'Requires JavaScript to play','isAccessibleForFree':True}
    schema={'@context':'https://schema.org','@graph':[{'@type':'WebPage','@id':url,'url':url,'name':row['title'],'description':row['meta_description'],'mainEntity':{'@id':url+'#game'}},entity,breadcrumb_schema(parents+[(row['name'],path)])]}
    write(path,row['title'],row['meta_description'],body,schema)

social={}
directory('/games','Free Puzzle & Browser Game Guides | DoPop','Explore 42 free games by category, from word games to number puzzles and arcade games. Read the rules and play with no ads or login.','Find your next game',
    '<p>Choose a category or browse all 42 games. Each guide includes rules, a first move to try and a link to play.</p><a class="play-link" href="/kids">Explore games and flashcards for kids →</a>',
    [('Browse by category',collections),('All game guides',catalogue)],[])
for group in collections:
    members=[by_id[key] for key in group['games']]
    directory(group['path'],'Free '+group['name']+' Online | DoPop',group['summary']+' No ads or login.',group['name'],
        '<p>'+escape(group['summary'])+'</p><p>'+escape(group['tip'])+'</p>',[('Choose a game',members)],[('Game guides','/games')])
    for game in members:
        steps='<h2>How to play</h2><ol>'+''.join('<li>'+escape(step)+'</li>' for step in game['steps'])+'</ol>'
        detail(game,[('Game guides','/games'),(group['name'],group['path'])],group['name'],'/?via=guide&amp;game='+quote(game['id']),steps,'A useful starting point',game['tip'],members)

shelves={'cards':'Picture flashcards with English audio','littleGames':'Matching and counting games','toys':'Free play, music and drawing'}
groups={key:[k for k in kids if k['group']==key] for key in shelves}
directory('/kids','Free Toddler Games & Talking Flashcards | DoPop',f'Explore {len(kids)} free activities for kids. Pop balloons, match shapes or hear English words with picture flashcards. No ads or login.','Games and flashcards for kids',
    '<p>For a first tap, try Balloon Pop. For a quiet moment together, choose a picture deck and take turns naming what you see. Tap a card to hear the word in English.</p><a class="play-link" href="/#playground">Open Playground →</a>',
    [(title,groups[key]) for key,title in shelves.items()],[])
decks=json.loads(Path('games/learn-cards.json').read_text())
extra=json.loads(Path('games/extra-cards.json').read_text())
for k in kids:
    key=k['group']
    if key=='cards':
        deck_id='daily' if k['id'].startswith('daily') else k['id']
        count=len(decks[deck_id])+len(extra.get(deck_id, []))
        instructions=f'<h2>Explore the {count} cards</h2><p>Tap the picture to hear it in English. Swipe or use the arrows to move between cards. Tap again to repeat the audio.</p>'
        if k['id'].startswith('daily'):
            instructions=f'<h2>Explore {count} everyday pictures</h2><p>Tap a line to hear it in English. Tap the picture to hear the highlighted line. Swipe the picture or use the arrows to change cards.</p>'
    elif key=='littleGames':
        instructions='<h2>How to play together</h2><p>Tap the large picture to hear the prompt again. Give your child time to choose a picture below it. A new round follows a correct answer.</p>'
    else:
        instructions='<h2>Play at your own pace</h2><p>Use the sound button to switch audio on or off. The circular arrow starts the activity over. Use the back arrow to choose another toy.</p>'
    detail(k,[('Kids','/kids')],shelves[key],'/?via=guide#playground/'+k['id'],instructions,'Try this together',k['tip'],groups[key])
(root/'sitemap.xml').write_text('<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'+''.join('<url><loc>'+origin+p+'</loc></url>'for p in paths)+'</urlset>\n')
(root/'robots.txt').write_text('User-agent: *\nAllow: /\n\nSitemap: '+origin+'/sitemap.xml\n')
# Original dot-mark artwork, encoded with the standard library; no imported art/font.
w,h=1200,630;dots=[(480+x*120,195+y*120)for y in range(3)for x in range(3)if(x,y)!=(0,0)];rows=[]
for y in range(h):
    row=bytearray()
    for x in range(w):
        hit=any((x-dx)**2+(y-dy)**2<=39**2 for dx,dy in dots)
        color=(79,120,236,255) if hit else (220,231,249,255) if(x%26==0 and y%26==0) else (249,251,255,255)
        row.extend(color)
    rows.append(b'\0'+row)
def chunk(t,d):return struct.pack('!I',len(d))+t+d+struct.pack('!I',zlib.crc32(t+d)&0xffffffff)
png=b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',w,h,8,6,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows),9))+chunk(b'IEND',b'')
(root/'social-card.png').write_bytes(png)
print(f'SEO: {len(paths)} routes and {len(social)} gameplay previews.')
