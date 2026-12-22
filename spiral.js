// Geometry and labels follow the original laboratory landing screen.
const hero = document.querySelector('#hero');
const canvas = hero.querySelector('canvas');
const poster = hero.querySelector('.hero_poster__EDSwr');
const site = document.querySelector('[data-public-theme]');
const themeButton = document.querySelector('.header_themeToggle__pwJxa');
const context = canvas.getContext('2d');
const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
const labels = ['Технологии', 'Модели', 'Академия', 'Наука', 'Данные',
  'Процессы', 'Управление', 'Обучение', 'Сервисы', 'Решения', 'Исследования',
  'Пилоты', 'Государство', 'Знания', 'Алгоритмы', 'Аналитика', 'Практика',
  'Горизонты', 'Прототипы', 'Автоматизация', 'Документы', 'Будущее', 'Нейросети',
  'Университет', 'Разработка', 'Инновации', 'Компетенции', 'Бизнес',
  'Сообщество', 'Проекты'];

themeButton.addEventListener('click', () => {
  const dark = site.dataset.publicTheme === 'light';
  site.dataset.publicTheme = dark ? 'dark' : 'light';
  themeButton.title = dark ? 'Светлая тема' : 'Тёмная тема';
  themeButton.setAttribute('aria-label', dark ? 'Включить светлую тему' : 'Включить тёмную тему');
  themeButton.setAttribute('aria-pressed', String(dark));
  requestAnimationFrame(paint);
});

function point(progress, offset) {
  const angle = 4.9 * Math.PI * progress - 1.15;
  const radius = 72 + 675 * progress + 30_000 * Math.max(0, progress - 1) ** 3;
  const twist = 1.35 * angle + .5;
  const spread = 9 + 29 * Math.sqrt(progress);
  const x = radius + offset * spread * Math.cos(twist);
  return [x * Math.cos(angle), x * Math.sin(angle) + offset * spread * Math.sin(twist)];
}

const paths = Array.from({ length: 23 }, (_, index) => {
  const line = new Path2D();
  line.moveTo(...point(0, index / 11 - 1));
  for (let step = 1; step <= 676; step++) {
    line.lineTo(...point(step / 520, index / 11 - 1));
  }
  return line;
});
let width = 0;
let height = 0;
let visibleHeight = 0;
let elapsed = 16000;
let lastFrame = 0;
let frame = 0;
let visible = false;

function resize() {
  width = canvas.clientWidth;
  height = canvas.clientHeight;
  visibleHeight = hero.clientHeight - canvas.offsetTop;
  const scale = Math.min(devicePixelRatio || 1, 2);
  canvas.width = Math.round(width * scale);
  canvas.height = Math.round(height * scale);
  context.setTransform(scale, 0, 0, scale, 0, 0);
  paint();
}

function paint() {
  if (!context || !width || !height) return;
  const narrow = width < 700;
  const scale = Math.max(width / 1270, visibleHeight / (narrow ? 1020 : 930));
  const vertical = narrow ? .99 : .77;
  const tilt = -.18 + .065 * Math.sin(elapsed / 31000);
  const angle = -elapsed / 29000;
  const centerX = .5 * width;
  const centerY = .48 * visibleHeight;
  const dark = site.dataset.publicTheme === 'dark';
  const colors = getComputedStyle(site);
  const background = colors.getPropertyValue('--background').trim();
  const labelColor = colors.getPropertyValue('--spiral-label').trim();
  context.clearRect(0, 0, width, height);
  context.save();
  context.translate(centerX, centerY);
  context.rotate(tilt);
  context.scale(scale, scale * vertical);
  context.rotate(angle);
  const gradient = context.createLinearGradient(-540, -280, 540, 340);
  const stops = dark ? ['#9aaaff9c', '#8c9ede67', '#a4aabc56', '#899df09e', '#8e9ff6bd']
    : ['#364ccd9c', '#6979b867', '#989eaf56', '#5165c79e', '#263dbcbd'];
  [0, .33, .5, .74, 1].forEach((value, index) => gradient.addColorStop(value, stops[index]));
  context.strokeStyle = gradient;
  context.lineWidth = .82 / scale;
  for (const line of paths) context.stroke(line);
  context.restore();

  const bounds = canvas.getBoundingClientRect();
  const text = poster.getBoundingClientRect();
  const boxes = [];
  context.font = `550 ${narrow ? 11 : 12}px "JetBrains Mono Variable", monospace`;
  context.textBaseline = 'middle';
  labels.forEach((_, index) => {
    const t = (index + .5) / labels.length;
    const [px, py] = point(.14 + .86 * t, 1);
    const rx = px * Math.cos(angle) - py * Math.sin(angle);
    const ry = (px * Math.sin(angle) + py * Math.cos(angle)) * vertical;
    const x = centerX + scale * (rx * Math.cos(tilt) - ry * Math.sin(tilt));
    const y = centerY + scale * (rx * Math.sin(tilt) + ry * Math.cos(tilt));
    const labelIndex = index * 7 % labels.length;
    const label = labels[labelIndex];
    const w = Math.ceil(context.measureText(label).width) + 35;
    const h = narrow ? 24 : 28;
    const left = Math.max(6, Math.min(x + 8, width - w - 6));
    const top = y - 9 - h;
    const right = left + w;
    const bottom = top + h;
    const gap = Math.max(text.left - bounds.left - 12 - right,
      left - (text.right - bounds.left + 12), text.top - bounds.top - 12 - bottom,
      top - (text.bottom - bounds.top + 12));
    const opacity = Math.min(1, 14 * t, 14 * (1 - t), x / 22, (width - x) / 22,
      (y - 35) / 18, (height - 12 - y) / 18, gap / 24);
    if (opacity <= 0 || boxes.some(box => left < box.right + 8 && right > box.left - 8
      && top < box.bottom + 8 && bottom > box.top - 8)) return;
    boxes.push({ left, right, top, bottom });
    const accent = labelIndex % 4 === 0;
    context.globalAlpha = opacity;
    context.fillStyle = '#3247bd';
    context.fillRect(x - 2, y - 2, 4, 4);
    context.strokeStyle = '#6b77a6';
    context.lineWidth = 1;
    context.beginPath();
    context.moveTo(x, y);
    context.lineTo(Math.min(x + 9, right - 2), y - 9);
    context.stroke();
    context.fillStyle = accent ? '#3345be' : background;
    context.fillRect(left, top, w, h);
    context.strokeStyle = accent ? '#3345be' : '#9ca7ce';
    context.strokeRect(left, top, w, h);
    context.fillStyle = accent ? '#fff' : labelColor;
    context.fillText(label, left + 10, top + h / 2);
    context.fillRect(right - 11, top + h / 2 - 1.5, 3, 3);
  });
  context.globalAlpha = 1;
  canvas.dataset.painted = '';
}

function animate(now) {
  if (now - lastFrame >= 32) {
    if (lastFrame) elapsed += Math.min(now - lastFrame, 80);
    lastFrame = now;
    paint();
  }
  frame = requestAnimationFrame(animate);
}

function syncAnimation() {
  cancelAnimationFrame(frame);
  lastFrame = 0;
  if (visible && !document.hidden && !reducedMotion.matches) {
    frame = requestAnimationFrame(animate);
  }
}

if (context) {
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    syncAnimation();
  }).observe(hero);
  document.fonts.ready.then(paint);
  reducedMotion.addEventListener('change', syncAnimation);
  document.addEventListener('visibilitychange', syncAnimation);
}
