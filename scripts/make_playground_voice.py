"""Render English audio for offline play. See README for the two model files."""
import argparse
import hashlib
import json
from pathlib import Path
import subprocess

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime as rt

RATE = 24000
VOICE = 'af_heart'
FILES = {
    'kokoro-v1.0.onnx': '7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5',
    'voices-v1.0.bin': 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d',
}


def prompts():
    cards = json.loads(Path('games/learn-cards.json').read_text())
    numbers = 'Zero One Two Three Four Five Six Seven Eight Nine Ten'.split()
    colors = 'Red Orange Yellow Green Blue Purple Pink Brown Black White'.split()
    animals = 'Cat Dog Rabbit Bear Lion Panda Elephant Pig Fox Koala Tiger Frog'.split()
    vehicles = 'Car Bus Train Airplane Boat Truck Bicycle Tractor Helicopter Rocket'.split()
    basic = {word: word + '.' for word in numbers + colors + animals + vehicles}
    yield 'playground-en', basic

    extra = {word: word + '.' for group in ('food', 'feelings', 'geometry', 'teens')
             for word in cards[group]}
    for place in cards['positions']:
        target = {'Between': 'two boxes', 'Under': 'the table'}.get(place, 'the box')
        extra[place] = f'The rabbit is {place.lower()} {target}.'
    for a, b in cards['adding']:
        key = f'{a} + {b}'
        expression = f'{numbers[a]} plus {numbers[b].lower()}'
        extra[key] = f'What is {expression.lower()}?'
        extra[f'{key} = {a+b}'] = f'{expression} equals {numbers[a+b].lower()}.'
    yield 'explore-en', extra

    reading = {}
    for i, word in enumerate(cards['letters']):
        letter = chr(65+i)
        link = 'is in' if letter == 'X' else 'is for'
        reading[letter] = f'{letter} {link} {word.lower()}.'
    for first, last in cards['rhymes']:
        reading[f'{first} / {last}'] = f'{first} rhymes with {last.lower()}.'
    yield 'reading-en', reading

    # Render the whole request in one take so the stress falls on the target word.
    games = {'Big': 'Big.', 'Small': 'Small.', 'Count the carrots': 'Count the carrots.',
             'Well done': 'Well done!', 'Try again': 'Try again.'}
    for word in numbers + colors:
        games['Find ' + word] = f'Find {word.lower()}.'
    for word in animals + vehicles + cards['food'] + cards['geometry']:
        games['Find the ' + word] = f'Find the {word.lower()}.'
    yield 'activities-en', games


def render(engine, phrase):
    phonemes = engine.tokenizer.phonemize
    if len(phrase) > 2 and phrase[1:5] == ' is ':
        # Phonemize letter names in isolation so A never becomes the article "a".
        sounds = phonemes(phrase[0] + '.')[:-1] + ' ' + phonemes(phrase[2:])
    else:
        sounds = phonemes(phrase)
    speed = 0.88 if ' ' in phrase else 0.84
    samples, rate = engine.create(sounds, voice=VOICE, is_phonemes=True, speed=speed, trim=False)
    if rate != RATE or not np.isfinite(samples).all():
        raise ValueError(phrase)
    # Trim the model's long pauses, retaining quiet consonants and the natural release.
    active = np.flatnonzero(np.abs(samples) > 0.0015)
    start = max(0, active[0] - int(RATE * 0.065))
    end = active[-1] + int(RATE * 0.105)
    samples = samples[start:end].copy()
    # Match the loudness of voiced frames while keeping headroom for peaks.
    frames = samples[:len(samples)//480*480].reshape(-1, 480)
    power = np.mean(frames**2, axis=1)
    rms = np.sqrt(np.mean(power[power > power.max() * 0.01]))
    samples *= min(0.105 / rms, 0.78 / np.max(np.abs(samples)))
    fade = np.linspace(0, 1, RATE // 200)
    samples[:len(fade)] *= fade
    samples[-len(fade):] *= fade[::-1]
    print(f'{len(samples)/RATE:.2f} {phrase} {sounds}', flush=True)
    return samples


def generate(engine, name, lines):
    offsets = {}
    audio = bytearray()
    for key, phrase in lines.items():
        samples = render(engine, phrase)
        # Separate clips to protect against small MP3 decoder seek offsets.
        audio.extend(bytes(RATE // 5))
        offsets[key] = [round(len(audio) / (RATE*2), 5), round(len(samples) / RATE, 5)]
        audio.extend((samples * 32767).astype('<i2').tobytes())
        audio.extend(bytes(RATE // 5))
    path = Path('games') / name
    subprocess.run([
        'ffmpeg', '-loglevel', 'error', '-y', '-ar', str(RATE), '-ac', '1', '-f', 's16le',
        '-i', '-', '-codec:a', 'libmp3lame', '-b:a', '56k', str(path.with_suffix('.mp3'))
    ], input=audio, check=True)
    path.with_suffix('.json').write_text(json.dumps(offsets, indent=2) + '\n')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model_dir', type=Path)
    directory = parser.parse_args().model_dir
    for name, digest in FILES.items():
        with (directory/name).open('rb') as f:
            if hashlib.file_digest(f, 'sha256').hexdigest() != digest:
                raise ValueError(f'Unexpected model file: {name}')
    options = rt.SessionOptions()
    options.intra_op_num_threads = 3
    session = rt.InferenceSession(str(directory/'kokoro-v1.0.onnx'), options,
                                  providers=['CPUExecutionProvider'])
    engine = Kokoro.from_session(session, str(directory/'voices-v1.0.bin'))
    for name, lines in prompts():
        generate(engine, name, lines)
