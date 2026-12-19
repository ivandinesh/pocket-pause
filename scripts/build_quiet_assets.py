"""Emit same-origin content-addressed modules/data before final offline hashing."""
from pathlib import Path
import hashlib,json
root=Path('dist');assets=root/'assets';assets.mkdir(exist_ok=True)
def emit_bytes(data, suffix):
    name=hashlib.sha256(data).hexdigest()+suffix
    (assets/name).write_bytes(data)
    return '/assets/'+name
def emit(source):
    return emit_bytes(Path(source).read_bytes(), Path(source).suffix)
mapping={key:emit(source)for key,source in [('core','games/quiet-core.js'),('ui','games/quiet-ui.js'),('css','games/quiet-ui.css'),('specs','games/quiet-specs.json')]}
mapping['levels']={spec['id']:emit('games/quiet-levels/'+spec['id']+'.json')for spec in json.loads(Path('games/quiet-specs.json').read_text())}
brigade = emit_bytes(b'\n'.join(Path(name).read_bytes() for name in
    ('games/dot-brigade-levels.js', 'games/dot-brigade-core.js', 'games/dot-brigade-art.js', 'games/dot-brigade.js')), '.js')
p=root/'index.html';s=p.read_text();assert s.count('__DOT_BRIGADE_MODULE__')==1
speech = {
    emit('games/'+pack+'.mp3'): json.loads(Path('games/'+pack+'.json').read_text())
    for pack in ('playground-en', 'explore-en', 'reading-en', 'activities-en',
                 'vocabulary-en', 'everyday-en', 'pairs-en', 'math-en', 'find-en', 'phrases-en', 'daily-en',
                 'more-world', 'more-things', 'more-people', 'more-count', 'more-minus', 'more-words', 'more-space')
}
playground = emit_bytes('\n'.join([
    Path('games/playground.js').read_text(),
    Path('games/learn-art.js').read_text().replace('__LEARN_CARDS__', Path('games/learn-cards.json').read_text()).replace(
        '__EXTRA_CARDS__', Path('games/extra-cards.json').read_text()),
    Path('games/learn-extra.js').read_text(),
    Path('games/learn-more.js').read_text(),
    Path('games/learn-world.js').read_text(),
    Path('games/learn.js').read_text().replace('__SPEECH_PACKS__', json.dumps(speech, separators=(',', ':')))
]).encode(), '.js')
loader = Path('app/playground.js').read_text().replace('__PLAYGROUND_MODULE__', playground)
end = s.index('</script>', s.index('<script type="module">'))
s = s[:end] + '\n' + loader + '\n' + s[end:]
s = s.replace('</head>', '<style>' + Path('games/playground.css').read_text() + '</style></head>', 1)
s=s.replace('__DOT_BRIGADE_MODULE__', brigade);assert s.count('__QUIET_ASSETS__')==1;s=s.replace('__QUIET_ASSETS__',json.dumps(mapping,separators=(',',':')));p.write_text(s)
release=json.loads((root/'offline-release.json').read_text())
for path in [mapping[k]for k in ('core','ui','css','specs')]+list(mapping['levels'].values())+[brigade, playground, *speech]:release['assets'].append({'url':path,'sha':hashlib.sha256((root/path[1:]).read_bytes()).hexdigest()})
# The pre-packaging regression suite also exercises the worker. Rebuild its
# contract now; build_security repeats this after externalizing startup scripts.
for asset in release['assets']:
    asset['sha']=hashlib.sha256((root/('index.html'if asset['url']=='/'else asset['url'][1:])).read_bytes()).hexdigest()
template=Path('pwa/sw.js').read_text()
from search_catalogue import paths as search_paths
routes=search_paths[1:]
release['release']=hashlib.sha256((json.dumps(release['assets'])+template+json.dumps(routes)+Path('vercel.json').read_text()).encode()).hexdigest()[:20]
(root/'sw.js').write_text(template.replace('__RELEASE__',json.dumps(release['release'])).replace('__ASSETS__',json.dumps(release['assets'])).replace('__GAME_ROUTES__',json.dumps(routes)))
(root/'offline-release.json').write_text(json.dumps(release,indent=2))
(root/'quiet-assets.json').write_text(json.dumps(mapping,indent=2))
print('Emitted 16 deferred packs; engines and UI excluded from the startup script')
