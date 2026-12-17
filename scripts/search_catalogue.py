"""One catalogue for directory links, telemetry allowlists and clean routes."""
import json
from pathlib import Path

def read(name):
    return json.loads((Path(__file__).resolve().parents[1] / 'seo' / (name + '.json')).read_text())

games, kids, collections = map(read, ['games', 'kids', 'collections'])
by_id = {g['id']:g for g in games}
assigned = [key for group in collections for key in group['games']]
assert sorted(assigned) == sorted(by_id), 'Assign every game to exactly one collection'
for group in collections:
    group['path'] = '/games/' + group['slug']
    for key, title in group['games'].items():
        by_id[key].update(title=title + ' | DoPop', group=group['slug'], path='/games/'+by_id[key]['slug'])
for k in kids:
    k['path'] = '/kids/' + k['slug']
    k['title'] = k['name'] + (' – Free Audio Cards' if k['group']=='cards' and 'Audio' not in k['name'] else ' – Free Play') + ' | DoPop'
    k['meta_description'] = k['summary'] + ' No ads or login.'
paths = ['/', '/games', '/kids'] + [g['path'] for g in games+kids+collections]
assert len(paths)==len(set(paths))
