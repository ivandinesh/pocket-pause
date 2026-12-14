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
audio = bytearray()
offsets = {}

for word in words:
    assert word not in offsets
    raw = subprocess.check_output([
        'ffmpeg', '-loglevel', 'error', '-f', 'lavfi', '-i', f'flite=text={word}:voice=slt',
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
    '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '32k', 'games/playground-en.mp3'
], input=audio, check=True)
Path('games/playground-en.json').write_text(json.dumps(offsets, indent=2) + '\n')
