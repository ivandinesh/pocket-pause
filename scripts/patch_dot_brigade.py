"""Insert the app card and accessible game shell before catalogue initialization."""
from pathlib import Path

index = Path('index.html')
html = index.read_text()
card = '''<button class="game-card" id="dotBrigadeCard" type="button">
  <span class="mini-art brigade-art" aria-hidden="true">
    <svg viewBox="0 0 48 48" fill="none" stroke="currentColor" stroke-width="2.3">
      <circle cx="24" cy="13" r="4" fill="#bdcff4"/>
      <circle cx="12" cy="23" r="3.5" fill="#c9e6dc"/>
      <circle cx="36" cy="23" r="3.5" fill="#c9e6dc"/>
      <path d="M18 34v-7a6 6 0 0 1 12 0v7M7 37v-4a5 5 0 0 1 7-4.6M41 37v-4a5 5 0 0 0-7-4.6"
        stroke-linecap="round"/>
    </svg>
  </span>
  <span class="card-copy"><b>Dot Brigade</b><small>Clear 12 levels of doors and swarms</small></span>
  <span class="arrow">→</span>
</button>'''
page = '''<section id="dotBrigadePage" class="page" aria-labelledby="dotBrigadeTitle">
  <header class="brigade-header">
    <button class="back-button" type="button" aria-label="Back to games">←</button>
    <h1 id="dotBrigadeTitle">Dot Brigade</h1>
    <button class="brigade-button" type="button" data-brigade-pause disabled>Pause</button>
  </header>
  <dl class="brigade-hud">
    <div><dt>Wave</dt><dd data-brigade-wave>1 / 3</dd></div>
    <div><dt>Time</dt><dd data-brigade-time>60s</dd></div>
    <div><dt>Squad</dt><dd data-brigade-squad>1</dd></div>
    <div><dt>Shields</dt><dd data-brigade-shields>3</dd></div>
    <div><dt>Score</dt><dd data-brigade-score>0</dd></div>
  </dl>
  <div class="brigade-arena" tabindex="0" role="group" aria-label="Play field. Recruits on the left, swarm in the middle, weapons on the right. Drag or use the left and right arrows.">
    <div class="brigade-lanes" aria-hidden="true">
      <span>Recruits</span><span>Swarm</span>
      <span>Weapons <small data-brigade-weapon hidden>Spread</small></span>
    </div>
    <canvas width="360" height="440" aria-hidden="true"></canvas>
    <div class="brigade-door" data-brigade-door="recruits" role="img" aria-label="Recruit door, 4 points left">
      <strong>4</strong>
    </div>
    <div class="brigade-door" data-brigade-door="weapons" role="img" aria-label="Weapon door, 5 points left">
      <strong>5</strong>
    </div>
    <div class="brigade-boss" hidden>Boss <progress aria-label="Boss health" max="48" value="48"></progress></div>
    <span class="brigade-relay" hidden>Supply chain +50</span>
    <div class="brigade-overlay">
      <h2>Getting the field ready</h2>
      <p></p>
      <div class="brigade-medal" role="img" data-brigade-stars hidden></div>
      <div class="brigade-results">
        <button type="button" class="brigade-button" data-brigade-next hidden>Next level</button>
        <button type="button" class="brigade-button" data-brigade-retry hidden>Play again</button>
        <button type="button" class="brigade-button" data-brigade-load hidden>Try again</button>
      </div>
    </div>
  </div>
  <div class="brigade-controls">
    <button class="brigade-button" type="button" data-brigade-direction="-1" aria-label="Move left">←</button>
    <button type="button" class="brigade-button brigade-level-select" data-brigade-level aria-haspopup="dialog" disabled>
      <span data-brigade-level-number>Level 1</span>
      <small>Best <b data-brigade-best>0</b></small>
    </button>
    <button class="brigade-button" type="button" data-brigade-direction="1" aria-label="Move right">→</button>
  </div>
  <dialog class="brigade-levels" aria-labelledby="dotBrigadeLevelsTitle">
    <header>
      <h2 id="dotBrigadeLevelsTitle">Levels</h2>
      <form method="dialog">
        <button type="submit" class="brigade-button" aria-label="Close levels">×</button>
      </form>
    </header>
    <p data-brigade-cleared></p>
    <div class="brigade-level-grid"></div>
    <p>Clear the boss for one star. Catch both types of drop and finish without a hit for the other two.</p>
  </dialog>
  <p class="brigade-status" role="status"></p>
</section>'''
loader = Path('app/dot-brigade-loader.js').read_text()
insertion = """
document.getElementById('app').insertAdjacentHTML('beforeend', `""" + page + """`);
document.querySelector('.game-grid').insertAdjacentHTML('beforeend', `""" + card + """`);
""" + loader
css = Path('games/dot-brigade.css').read_text()
html = html.replace('</head>', '<style>\n' + css + '</style>\n</head>', 1)
module = html.index('<script type="module">')
end = html.index('</script>', module)
index.write_text(html[:end] + '\n' + insertion + '\n' + html[end:])
