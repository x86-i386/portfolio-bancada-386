const motionControl = document.querySelector('.motion-toggle');
const reducedMotionPreference = matchMedia('(prefers-reduced-motion: reduce)');
const motionKey = 'miguel-portfolio-motion';
let motionPaused = false;
try { motionPaused = localStorage.getItem(motionKey) === 'paused'; } catch {}
document.documentElement.classList.toggle('motion-paused', motionPaused);
if (motionControl) {
  function updateMotion() {
    document.documentElement.classList.toggle('motion-paused', motionPaused);
    motionControl.hidden = reducedMotionPreference.matches;
    motionControl.setAttribute('aria-pressed', String(motionPaused));
    motionControl.textContent = motionPaused ? 'Ativar animações' : 'Pausar animações';
  }
  updateMotion();
  reducedMotionPreference.addEventListener('change', updateMotion);
  motionControl.addEventListener('click', () => {
    motionPaused = !motionPaused;
    try { localStorage.setItem(motionKey, motionPaused ? 'paused' : 'playing'); } catch {}
    updateMotion();
  });
}

const filters = document.querySelector('.filters');
if (filters) {
  filters.hidden = false;
  const buttons = [...filters.querySelectorAll('button')];
  const cards = [...document.querySelectorAll('.project-card')];
  filters.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-filter]');
    if (!button) return;
    const selected = button.dataset.filter;
    for (const option of buttons) {
      option.classList.toggle('active', option === button);
      option.setAttribute('aria-pressed', String(option === button));
    }
    let visible = 0;
    for (const card of cards) {
      card.hidden = selected !== 'all' && !card.dataset.kind.split(' ').includes(selected);
      if (!card.hidden) visible++;
    }
    document.getElementById('project-count').textContent = `${visible} projetos exibidos`;
  });
}

function drawRoute(canvas) {
  const ctx = canvas.getContext('2d');
  function path(points, color, width) {
    ctx.strokeStyle = color;
    ctx.lineWidth = width;
    ctx.lineJoin = 'round';
    ctx.lineCap = 'round';
    ctx.beginPath();
    points.forEach(([x, y], index) => index ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.stroke();
  }
  ctx.fillStyle = '#dce5f6';
  ctx.fillRect(0, 0, 640, 330);
  for (let x = -80; x < 740; x += 52) path([[x, 0], [x + 79, 330]], '#afb9df', 2);
  for (let y = -20; y < 400; y += 39) path([[0, y], [640, y - 36]], '#afb9df', 2);
  path([[0, 276], [121, 266], [208, 219], [278, 214], [352, 250], [442, 296], [640, 284]], '#91c4ce', 20);
  path([[0, 276], [121, 266], [208, 219], [278, 214], [352, 250], [442, 296], [640, 284]], '#b2dae1', 11);
  path([[0, 167], [159, 127], [271, 161], [390, 88], [640, 65]], '#f6f0fb', 6);
  path([[131, 330], [198, 205], [175, 129], [221, 0]], '#f6f0fb', 4);
  const route = [[102, 210], [158, 199], [179, 132], [271, 161], [335, 120], [389, 88], [471, 82], [494, 157], [551, 148]];
  path(route, '#f7f1ff', 15);
  path(route, '#6453b2', 7);
  for (const [x, y] of [route[0], route[3], route[route.length - 1]]) {
    ctx.fillStyle = '#6453b2';
    ctx.beginPath();
    ctx.arc(x, y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#f8d3c6';
    ctx.beginPath();
    ctx.arc(x, y, 4, 0, Math.PI * 2);
    ctx.fill();
  }
}
document.querySelectorAll('.route-art').forEach(drawRoute);

const banner = document.querySelector('.banner-art');
if (banner) {
  const ctx = banner.getContext('2d');
  const { width, height } = banner;
  function polygon(points, color) {
    ctx.beginPath();
    points.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y));
    ctx.closePath();
    ctx.fillStyle = color;
    ctx.fill();
  }

  ctx.fillStyle = '#d9cbf5';
  for (let i = 0; i < 58; i++) {
    const x = 58 + (i * 73 + 9) % (width - 58);
    const y = (i * i * 7 + 11) % 45;
    ctx.globalAlpha = .28 + (i % 4) * .13;
    ctx.fillRect(x, y, i % 8 ? 1 : 2, 1);
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = '#efc1c5';
  for (let y = -19; y <= 19; y++) {
    const half = Math.floor(Math.sqrt(19 * 19 - y * y));
    ctx.fillRect(264 - half, 30 + y, half * 2 + 1, 1);
  }
  polygon([[24, 64], [83, 50], [109, 47], [147, 29], [162, 31], [198, 52], [224, 57], [263, 48], [295, 30], [310, 34], [340, 51], [340, height], [24, height]], '#a397d6');
  polygon([[22, 64], [90, 57], [117, 58], [156, 51], [183, 42], [204, 45], [224, 55], [250, 55], [268, 35], [278, 32], [285, 36], [295, 52], [316, 56], [340, 53], [340, height], [22, height]], '#584787');
  polygon([[0, 72], [54, 67], [95, 68], [118, 62], [158, 63], [193, 60], [239, 65], [274, 62], [311, 66], [340, 61], [340, height], [0, height]], '#493777');
  ctx.fillStyle = '#32275e';
  const buildings = [[121,5,7],[133,7,5],[143,4,12],[160,8,9],[176,3,7],[189,7,10],[202,5,8],[214,12,6],[236,6,7],[284,7,8],[295,10,5],[309,6,11],[320,9,9],[332,8,13]];
  for (const [x, h, w] of buildings) ctx.fillRect(x, height - h, w, h);
  ctx.fillStyle = '#d9b0c7';
  for (const [x, h, w] of buildings) {
    for (let i = 2; i < w; i += 3) ctx.fillRect(x + i, height - h + 2, 1, 1);
  }
}

const notebook = document.querySelector('.bench-notes');
if (notebook) {
  const pages = [...notebook.querySelectorAll('.bench-note')];
  const noteControls = notebook.querySelector('.bench-note-controls');
  let page = 0;
  noteControls.hidden = false;
  noteControls.addEventListener('click', (event) => {
    const control = event.target.closest('[data-note-step]');
    if (!control) return;
    pages[page].hidden = true;
    page = (page + Number(control.dataset.noteStep) + pages.length) % pages.length;
    pages[page].hidden = false;
  });
}
