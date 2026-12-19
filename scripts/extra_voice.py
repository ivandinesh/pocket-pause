"""Prompts shared by the expanded picture decks. Keep the original packs intact."""
import json
from pathlib import Path


def extra_prompts():
    cards = json.loads(Path('games/extra-cards.json').read_text())
    numbers = ['zero','one','two','three','four','five','six','seven','eight','nine','ten']
    groups = {
        'world': 'animals vehicles nature weather',
        'things': 'food home clothes colors',
        'people': 'body feelings music daily',
        'words': 'twowords threewords rhymes opposites',
        'count': 'numbers teens adding',
        'minus': 'subtract',
        'space': 'geometry positions',
    }
    packs = {}
    # Reuse the original recordings for matching numbers and shape names.
    base = json.loads(Path('games/learn-cards.json').read_text())
    seen = set(base['teens']) | set(base['geometry'])
    for group, items in cards.items():
        clips = {}
        for item in items:
            if group == 'daily':
                for label in item[:3]:
                    clips['daily/'+label] = label + '.'
            elif group in ('adding','subtract'):
                a,b = item
                sign, op, total = ('+', 'plus', a+b) if group == 'adding' else ('−','minus', a-b)
                key = f'{a} {sign} {b}'
                phrase = f'{numbers[a]} {op} {numbers[b]}'
                clips[key] = f'What is {phrase}?'
                clips[f'{key} = {total}'] = f'{phrase.capitalize()} equals {numbers[total]}.'
            elif group in ('rhymes','opposites'):
                a,b = item.split(' / ')
                link = 'rhymes with' if group == 'rhymes' else 'and'
                clips[item] = f'{a} {link} {b.lower()}.'
            else:
                clips[item] = item + '.'
        clips = {k:v for k,v in clips.items() if k not in seen}
        seen.update(clips)
        target = next(k for k, members in groups.items() if group in members.split())
        packs.setdefault('more-'+target, {}).update(clips)
    return packs
