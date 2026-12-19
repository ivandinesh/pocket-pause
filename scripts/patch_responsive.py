"""Responsive presentation and existing-control placement, preserving game engines."""
from pathlib import Path
p=Path('index.html');s=p.read_text()
assert 'id="responsiveStyles"' not in s
s=s.replace('</head>','<style id="responsiveStyles">'+Path('app/responsive.css').read_text()+'</style></head>',1)
# Dock the same number pad on wide screens, retaining the mobile popover path.
needle='function positionSudokuPad(i){'
assert s.count(needle)==1
s=s.replace(needle,needle+"if(document.getElementById('sudokuPage').hasAttribute('data-wide')){syncResponsiveSudokuPad();return;}",1)
needle='if(rerender){saveSudoku();'
assert s.count(needle)==1
s=s.replace(needle,'syncResponsiveSudokuPad();'+needle,1)
# Number-pad actions precede the digits in the DOM; update all nine digits.
old="[...pad.querySelectorAll('button')].slice(0,9).forEach((b,n)=>{b.disabled=sudoku.board.flat().filter(v=>v===n+1).length>=9})"
new="[...pad.querySelectorAll('button')].filter(b=>/^[1-9]$/.test(b.textContent.trim())).forEach(b=>{b.disabled=sudoku.board.flat().filter(v=>v===+b.textContent.trim()).length>=9})"
assert s.count(old)==1
s=s.replace(old,new,1)
# Words keeps its own balance beside its hints; no collection-wide currency.
s=s.replace('<span id="pointsChip" class="points-chip" hidden><b id="globalPoints">100</b> pts</span>','')
s=s.replace("$('pointsChip').hidden=name!=='words';",'')
s=s.replace("$('globalPoints').textContent=wordGame.score;",'')
s=s.replace('</script>',Path('app/responsive.js').read_text()+'\n</script>',1)
s=s.replace("b.setAttribute('role','gridcell');if(v)", "b.setAttribute('role','gridcell');b.setAttribute('aria-label', 'Row '+(r+1)+', column '+(c+1)+', '+(v?(given?'given ':'entered ')+v:sudoku.notes[i]?.length?'notes '+sudoku.notes[i].join(', '):'empty'));if(v)")
p.write_text(s)
