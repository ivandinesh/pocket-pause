"""Regenerate the checked-in English audio sprite using FFmpeg with Flite (SLT).
Only synthesized prompts ship. No recordings, voice database or engine are embedded.
"""
from pathlib import Path
import array
import json
import subprocess

words = """
One Two Three Four Five Six Seven Eight Nine Ten Zero
Red Orange Yellow Green Blue Purple Pink Brown Black White
Cat Dog Rabbit Bear Lion Panda Elephant Pig Fox Koala Tiger Frog
Car Bus Train Airplane Boat Truck Bicycle Tractor Helicopter Rocket
Circle Triangle Square Star Heart Diamond
""".split()
words += ["Big", "Small", "Find", "Find the", "Count the carrots", "Well done", "Try again"]
rate = 16000
def generate(name, prompts):
    audio = bytearray()
    offsets = {}
    for word, phrase in prompts.items():
        raw = subprocess.check_output([
            'ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i', f'flite=text={phrase}:voice=slt',
            '-af', 'atempo=0.92', '-ar', str(rate), '-ac', '1', '-f', 's16le', '-'
        ])
        samples = array.array('h', raw)
        # Even out loudness across short words and pad both sides for seeking.
        scale = 23500 / max(map(abs, samples))
        audio.extend(bytes(rate // 5))
        start = len(audio) / (rate * 2)
        audio.extend(array.array('h', (int(s * scale) for s in samples)).tobytes())
        audio.extend(bytes(rate // 5))
        offsets[word] = [round(start - .05, 4), round(len(samples) / rate + .135, 4)]

    subprocess.run([
        'ffmpeg', '-loglevel', 'error', '-y', '-ar', str(rate), '-ac', '1', '-f', 's16le',
        '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '32k', 'games/'+name+'.mp3'
    ], input=audio, check=True)
    Path('games/'+name+'.json').write_text(json.dumps(offsets, indent=2) + '\n')


cards = json.loads(Path("games/learn-cards.json").read_text())
generate("playground-en", {word: word for word in words})

# Keep the original cache entry and decode the two new packs only when requested.
extra = {w: w for key in ("food", "feelings", "geometry", "teens")
         for w in cards[key] if w not in words}
for place in cards["positions"]:
    target = {"Between": "two boxes", "Under": "the table"}.get(place, "the box")
    extra[place] = f"The rabbit is {place.lower()} {target}."
for a, b in cards["adding"]:
    question = f"{a} + {b}"
    extra[question] = f"What is {a} plus {b}?"
    extra[question+" = "+str(a+b)] = f"{a} plus {b} equals {a+b}."
generate("explore-en", extra)

# Spell out the letter names for the synthesizer to avoid reading single letters as articles.
names = "ay bee see dee ee eff gee aitch eye jay kay ell em en oh pee cue are ess tee you vee".split()
names.extend(["double you", "ex", "why", "zee"])
reading = {}
for i, word in enumerate(cards['letters']):
    link = 'is in' if word == 'Fox' else 'is for'
    reading[chr(65+i)] = f"{names[i]} {link} {word.lower()}."
for first, last in cards['rhymes']:
    reading[first+" / "+last] = f"{first} rhymes with {last.lower()}."
generate("reading-en", reading)
