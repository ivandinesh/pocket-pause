"""Insert the app card and accessible game shell before catalogue initialization."""
from pathlib import Path

index = Path('index.html')
html = index.read_text()
card = '''<button class="game-card" id="dotBrigadeCard" type="button">
  <span class="mini-art brigade-art" aria-hidden="true">
    <svg viewBox="0 0 64 64" aria-hidden="true">
      <path d="M7 56 18 7h28l11 49Z" fill="#b3cef0"/>
      <path d="m6 56 12-49m40 49L46 7" stroke="#698ac6" stroke-width="3"/>
      <rect x="14" y="12" width="36" height="17" rx="4" fill="#13b594"/>
      <path d="M23 20h9m-4.5-4.5v9M42 16h-6v4h4a2.3 2.3 0 0 1 0 5h-5" fill="none" stroke="white" stroke-width="2.4"/>
      <g fill="#3674ef" stroke="#244eb0" stroke-width="1.5">
        <circle cx="19" cy="47" r="7"/><circle cx="45" cy="47" r="7"/>
        <circle cx="32" cy="42" r="9"/>
      </g>
      <rect x="25" y="39" width="14" height="6" rx="3" fill="#193675"/>
      <path d="M28 42h3m2 0h3" stroke="#79f5ff" stroke-width="2"/>
    </svg>
  </span>
  <span class="card-copy"><b>Dot Brigade</b><small>Run the bridge and grow your squad</small></span>
  <span class="arrow">→</span>
</button>'''
page = '''<section id="dotBrigadePage" class="page" aria-labelledby="dotBrigadeTitle">
  <header class="brigade-header">
    <button class="back-button" type="button" aria-label="Back to games">←</button>
    <h1 id="dotBrigadeTitle">Dot Brigade</h1>
    <div class="brigade-actions">
      <button class="brigade-button" type="button" data-brigade-sound aria-label="Sound" aria-pressed="false">♪</button>
      <button class="brigade-button" type="button" data-brigade-pause disabled aria-label="Pause"><svg aria-hidden="true" width="18" height="18" viewBox="0 0 18 18" fill="currentColor"><rect x="3" y="2" width="4" height="14" rx="1"/><rect x="11" y="2" width="4" height="14" rx="1"/></svg></button>
    </div>
  </header>
  <dl class="brigade-hud">
    <div><dt>Gate</dt><dd data-brigade-wave>1 / 4</dd></div>
    <div><dt>Time</dt><dd data-brigade-time>35s</dd></div>
    <div><dt>Squad</dt><dd data-brigade-squad>1</dd></div>
    <div><dt>Fire</dt><dd data-brigade-fire>Normal</dd></div>
    <div><dt>Score</dt><dd data-brigade-score>0</dd></div>
  </dl>
  <div class="brigade-arena" tabindex="0" role="group" aria-label="Bridge run. Drag or use left and right arrows to steer your leader. Your squad fires automatically.">
    <canvas width="360" height="560" aria-hidden="true"></canvas>
    <div class="brigade-boss" hidden>Boss <progress aria-label="Boss health" max="100" value="100"></progress></div>
    <div class="brigade-overlay">
      <svg class="brigade-hero" aria-hidden="true" viewBox="0 0 110 110">
        <defs>
          <linearGradient id="db-shell" x1="0" x2=".35" y2="1"><stop stop-color="#98f1ff"/><stop offset=".48" stop-color="#2687fe"/><stop offset="1" stop-color="#1b43bd"/></linearGradient>
          <radialGradient id="db-skin" cx=".4" cy=".35" r=".65"><stop stop-color="#ffe2ae"/><stop offset="1" stop-color="#ec965b"/></radialGradient>
        </defs>
        <circle cx="55" cy="55" r="52" stroke="white" stroke-width="3" fill="#387eda"/>
        <circle cx="55" cy="55" r="49" fill="#a2e8ff"/>
        <g stroke="#102c68" stroke-width="3" stroke-linejoin="round">
          <path d="M22 94Q22 73 55 73T88 94Q55 119 22 94Z" fill="url(#db-shell)"/>
          <path d="M39 78 55 97 71 78" fill="#123476"/>
          <path d="M11 59Q9 11 55 10Q101 11 99 59L86 76H24Z" fill="url(#db-shell)"/>
          <rect x="19" y="39" rx="22" width="72" height="45" fill="url(#db-skin)"/>
          <path d="M12 48Q55 31 98 48L95 55Q53 42 15 55Z" fill="#3479ec"/>
          <rect x="9" y="50" width="13" height="23" rx="6" fill="url(#db-shell)"/>
          <rect x="88" y="50" width="13" height="23" rx="6" fill="url(#db-shell)"/>
        </g>
        <path d="M48 12Q55 10 62 12L65 40H45Z" fill="#ffda59"/>
        <path d="M55 15 58 22 66 23 60 28 62 36 55 32 48 36 50 28 44 23 52 22Z" fill="#ffec7d" stroke="#ee9213" stroke-width="1.5"/>
        <path d="M21 37Q25 23 38 20" fill="none" stroke="#bcefff" stroke-width="5" stroke-linecap="round"/>
        <g fill="#302446">
          <ellipse cx="39" cy="60" rx="4" ry="6"/><ellipse cx="71" cy="60" rx="4" ry="6"/>
          <path d="M44 69Q55 72 66 68Q57 87 44 69Z"/>
        </g>
        <g fill="white"><circle cx="38" cy="58" r="1.6"/><circle cx="70" cy="58" r="1.6"/>
          <path d="M47 70Q55 72 63 69L61 72Q55 75 49 73Z"/></g>
        <g fill="#f58965"><ellipse cx="32" cy="68" rx="5" ry="2.8"/><ellipse cx="78" cy="68" rx="5" ry="2.8"/></g>
        <path d="M43 91 55 98 67 91V96L55 103 43 96Z" fill="#ffde58"/>
      </svg>
      <h2>Getting the field ready</h2>
      <p></p>
      <button class="brigade-button brigade-start" type="button" hidden>Start run</button>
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
    <p>Beat the boss for one star. Reach the squad goal and finish without a hit for the other two.</p>
  </dialog>
  <p class="brigade-status" aria-live="polite" role="status"></p>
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
