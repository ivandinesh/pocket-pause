"""Pack mono English clips for the offline Playground. Only needed for audio generation."""
import json
from pathlib import Path
import subprocess

RATE = 24000
TEMPO = 0.88
GAP = bytes(round(0.10 * RATE) * 2)
WORD_PAUSE = bytes(round(0.12 * RATE) * 2)


def slower(pcm):
    # Change tempo without shifting pitch. Pad the filter tail to protect final consonants.
    audio = subprocess.run([
        'ffmpeg', '-loglevel', 'error', '-ar', str(RATE), '-ac', '1', '-f', 's16le',
        '-i', '-', '-af', f'atempo={TEMPO}', '-f', 's16le', '-'
    ], input=pcm + GAP, check=True, stdout=subprocess.PIPE).stdout
    return audio[:round(len(pcm) / (2 * TEMPO)) * 2]


def write_pack(name, clips):
    offsets = {}
    audio = bytearray()
    for key, pcm in clips.items():
        # Leave space for small MP3 decoder seek offsets.
        audio.extend(GAP)
        offsets[key] = [round(len(audio) / (RATE*2), 5), round(len(pcm) / (RATE*2), 5)]
        audio.extend(pcm)
        audio.extend(GAP)
    path = Path('games') / name
    subprocess.run([
        'ffmpeg', '-loglevel', 'error', '-y', '-ar', str(RATE), '-ac', '1', '-f', 's16le',
        '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '56k', str(path.with_suffix('.mp3'))
    ], input=audio, check=True)
    path.with_suffix('.json').write_text(json.dumps(offsets, indent=2) + '\n')


def phrases(words):
    cards = json.loads(Path('games/learn-cards.json').read_text())
    for deck in ('twowords', 'threewords'):
        for label in cards[deck]:
            yield label, WORD_PAUSE.join(words[word.capitalize()] for word in label.split())
