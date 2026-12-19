"""Render English audio for offline play. See README for the two model files."""
import argparse
import hashlib
import json
from pathlib import Path
from extra_voice import extra_prompts
from card_audio import RATE, phrases, slower, write_pack

from kokoro_onnx import Kokoro
import numpy as np
import onnxruntime as rt

# Audio generation runs locally without runtime telemetry.
rt.disable_telemetry_events()

VOICE = 'af_heart'
FILES = {
    'kokoro-v1.0.onnx': '7d5df8ecf7d4b1878015a32686053fd0eebe2bc377234608764cc0ef3636a6c5',
    'voices-v1.0.bin': 'bca610b8308e8d99f32e6fe4197e7ec01679264efed0cac9140fe9c29f1fbf7d',
}


def prompts():
    cards = json.loads(Path('games/learn-cards.json').read_text())
    numbers = ['Zero'] + cards['numbers'][:-1]
    words = {
        word: word + '.'
        for group in ('numbers', 'colors', 'animals', 'vehicles', 'food', 'feelings', 'geometry',
                      'teens', 'weather', 'nature', 'clothes', 'home', 'music', 'body')
        for word in cards[group]
    }
    # Keep the original packs stable for existing offline installations.
    def take(keys):
        return {key: words.pop(key) for key in keys}

    basic = take(numbers[:11] + list(cards['colors'])[:10] + cards['animals'][:12] + cards['vehicles'][:10])
    yield 'playground-en', basic

    extra = take(cards['food'][:12] + cards['feelings'][:8] + cards['geometry'][:10] + cards['teens'][:10])
    for place in cards['positions'][:8]:
        target = {'Between': 'two boxes', 'Under': 'the table'}.get(place, 'the box')
        extra[place] = f'The rabbit is {place.lower()} {target}.'

    def math_lines(pairs, operation):
        for a, b in pairs:
            sign, result = ('+', a+b) if operation == 'plus' else ('−', a-b)
            key = f'{a} {sign} {b}'
            expression = f'{numbers[a]} {operation} {numbers[b].lower()}'
            yield key, f'What is {expression.lower()}?'
            yield f'{key} = {result}', f'{expression} equals {numbers[result].lower()}.'

    extra.update(math_lines(cards['adding'][:10], 'plus'))
    yield 'explore-en', extra

    reading, more_reading = {}, {}
    for i, word in enumerate(cards['letters']):
        letter = chr(65+i%26)
        link = 'is in' if letter == 'X' else 'is for'
        phrase = f'{letter} {link} {word.lower()}.'
        if i < 26:
            reading[letter] = phrase
        else:
            more_reading[letter + ' / ' + word] = phrase
    for i, (first, last) in enumerate(cards['rhymes']):
        target = reading if i < 10 else more_reading
        target[f'{first} / {last}'] = f'{first} rhymes with {last.lower()}.'
    yield 'reading-en', reading

    games = {'Big': 'Big.', 'Small': 'Small.', 'Count the carrots': 'Count the carrots.',
             'Well done': 'Well done!', 'Try again': 'Try again.'}
    more_games = {}
    for group, labels, old_size in [('numbers', numbers, 11), ('colors', cards['colors'], 10),
                                    ('animals', cards['animals'], 12), ('vehicles', cards['vehicles'], 10),
                                    ('food', cards['food'], 12), ('geometry', cards['geometry'], 10)]:
        prefix = 'Find ' if group in ('numbers', 'colors') else 'Find the '
        for i, word in enumerate(labels):
            target = games if i < old_size else more_games
            target[prefix + word] = f'{prefix}{word.lower()}.'
    yield 'activities-en', games

    words.update({'Left': 'The rabbit is to the left of the box.',
                  'Right': 'The rabbit is to the right of the box.',
                  'Near': 'The rabbit is near the box.', 'Far': 'The rabbit is far from the box.'})
    home = take(dict.fromkeys(word for group in ('weather', 'nature', 'clothes', 'home', 'music', 'body')
                              for word in cards[group]))
    yield 'vocabulary-en', words
    yield 'everyday-en', home
    for first, last in cards['opposites']:
        more_reading[f'{first} / {last}'] = f'{first} and {last.lower()}.'
    yield 'pairs-en', more_reading
    yield 'math-en', dict([*math_lines(cards['adding'][10:], 'plus'), *math_lines(cards['subtract'], 'minus')])
    yield 'find-en', more_games
    # Keep full utterances together, with their own intonation and punctuation.
    yield 'daily-en', {
        'daily/' + label: label if label.endswith('?') else label + '.'
        for row in cards['daily'] for label in row[:3]
    }


    yield from extra_prompts().items()


# Some very short clips acquire a vowel before the first consonant. Give the
# voice a lead-in, then cut in its silence well before the target word.
LEAD_IN = {
    'Cup.', 'Spoon.', 'Banana.', 'Soap.', 'Teeth.', 'Shirt.', 'Socks.', 'Shoes.', 'Hat.',
    'Up.', 'Car.', 'Stop.', 'Ball.', 'Blocks.', 'Again.', 'Blanket.', 'Light.', 'Sleep.',
    'Drink milk.', 'Brush teeth.', 'Brush my teeth.', 'Socks on.', 'Shoes off.',
    'Take shoes off.', 'Up, please.', 'Pick me up.', 'Stop here.', 'Stack blocks.',
    'Light off.', 'Light off, please.', 'Sleep well.', 'A red car.',
}


def isolated(engine, phrase, sounds, speed):
    for lead in ('Okay.', 'Okay!', 'Now.', 'Look.'):
        context = engine.tokenizer.phonemize(lead) + ' ' + sounds
        samples, rate = engine.create(context, voice=VOICE, is_phonemes=True, speed=speed, trim=False)
        frame = RATE // 100
        power = np.mean(samples[:len(samples)//frame*frame].reshape(-1, frame)**2, axis=1)
        voice = np.flatnonzero(power > 0.002**2)
        gaps = [(b-a, a, b) for a,b in zip(voice, voice[1:]) if 82 <= a <= 132 and b-a >= 8]
        if gaps:
            _, a, b = max(gaps)
            return samples[frame*((a+b)//2):], rate
    raise ValueError(f'Check lead-in for {phrase}')


def render(engine, phrase, *, daily=False):
    phonemes = engine.tokenizer.phonemize
    if len(phrase) > 2 and phrase[1:5] == ' is ':
        # Phonemize letter names in isolation so A never becomes the article "a".
        sounds = phonemes(phrase[0] + '.')[:-1] + ' ' + phonemes(phrase[2:])
    else:
        sounds = phonemes(phrase)
    # The verb ends with a voiced consonant, unlike the adjective.
    if phrase in ('Close door.', 'Close the door.'):
        sounds = 'klˈoʊz ' + phonemes(phrase[6:])
    speed = 0.88 if ' ' in phrase else 0.84
    if daily:
        # Speak each complete phrase in one breath, keeping connected speech.
        speed = {1: 0.83, 2: 0.80, 3: 0.77}[len(phrase.split())]
    if daily and phrase in LEAD_IN:
        samples, rate = isolated(engine, phrase, sounds, min(speed, 0.77))
    else:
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


def generate(engine, selected):
    # Reuse the same isolated words for phrases, including partial rebuilds.
    words = {}
    needed = set()
    if not selected or 'phrases-en' in selected:
        cards = json.loads(Path('games/learn-cards.json').read_text())
        needed = {word.capitalize() for deck in ('twowords', 'threewords')
                  for label in cards[deck] for word in label.split()}
    for name, lines in prompts():
        whole_pack = not selected or name in selected
        clips = {}
        for key, phrase in lines.items():
            if not whole_pack and key not in needed:
                continue
            pcm = (render(engine, phrase, daily=name == 'daily-en' or (name == 'more-people' and key.startswith('daily/'))) * 32767).astype('<i2').tobytes()
            if name in ('activities-en', 'find-en'):
                clips[key] = pcm
                if key in needed:
                    words[key] = slower(pcm)
            else:
                clips[key] = slower(pcm)
                if key in needed:
                    words[key] = clips[key]
        if whole_pack:
            write_pack(name, clips)
    if needed:
        write_pack('phrases-en', dict(phrases(words)))


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model_dir', type=Path)
    parser.add_argument('--packs', nargs='+', choices=[name for name, _ in prompts()] + ['phrases-en'])
    args = parser.parse_args()
    directory = args.model_dir
    for name, digest in FILES.items():
        with (directory/name).open('rb') as f:
            if hashlib.file_digest(f, 'sha256').hexdigest() != digest:
                raise ValueError(f'Unexpected model file: {name}')
    options = rt.SessionOptions()
    options.intra_op_num_threads = 3
    session = rt.InferenceSession(str(directory/'kokoro-v1.0.onnx'), options,
                                  providers=['CPUExecutionProvider'])
    engine = Kokoro.from_session(session, str(directory/'voices-v1.0.bin'))
    generate(engine, args.packs)
