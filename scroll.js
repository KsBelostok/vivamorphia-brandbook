(() => {
  const story = document.querySelector('.story');
  const composition = document.querySelector('.composition');
  const video = document.querySelector('video');
  const hint = document.querySelector('.hint');
  const storefront = document.querySelector('.storefront');
  const storefrontImage = storefront.querySelector('img');
  const windowLife = document.querySelector('.window-life');
  const objects = document.querySelector('.brand-objects');
  const sectionDialog = document.querySelector('.brand-dialog');
  const sections = [
    ['О бренде и голос', 50, 9, 47, 15, 'Концепция сайта Vivamorphia, его аудитория и настроение. Характер бренда определяет тон заголовков, подсказок, кнопок и сообщений интерфейса.'],
    ['Логотип', 83, 39, 11, 18, 'Основная версия логотипа и фирменный знак. Правила размещения на сайте, размеры, охранное поле и примеры неправильного использования.'],
    ['Цвет', 50.5, 69, 10, 17, 'Цветовая система сайта: фон, текст и акценты. Сочетания палитр помогают менять настроение интерфейса, сохраняя читаемость и узнаваемость.'],
    ['Типографика', 19.5, 68, 15, 21, 'Фирменные шрифты сайта, иерархия заголовков, основного текста и подписей. Здесь можно будет попробовать собственную фразу и изменить её оформление.'],
    ['Графика и изображения', 30, 71, 7, 15, 'Фотографии, фактуры, паттерны, иконки и хамелеон как графический образ. Правила их выбора, обработки и сочетания в оформлении сайта.'],
    ['Интерфейс и движение', 18, 31, 12, 17, 'Сетка, навигация, кнопки и всплывающие окна. Состояния при наведении, переходы, анимация и звук, а также примеры интерфейса на компьютере и телефоне.']
  ];
  sections.forEach(([name, x, y, width, height, description], index) => {
    const opensGraphics = name === 'Графика и изображения';
    const button = document.createElement(opensGraphics ? 'a' : 'button');
    button.className = 'brand-object';
    if (opensGraphics) button.href = 'graphics/index.html';
    else button.type = 'button';
    button.style.cssText = `--x:${x}%;--y:${y}%;--w:${width}%;--h:${height}%;--delay:${index * .23}s`;
    button.setAttribute('aria-label', name);
    if (!opensGraphics) button.setAttribute('aria-haspopup', 'dialog');
    function highlightObject() {
      objects.style.setProperty('--spot-x', `${x}%`);
      objects.style.setProperty('--spot-y', `${y}%`);
      objects.style.setProperty('--spot-w', `${width * .68}%`);
      objects.style.setProperty('--spot-h', `${height * .68}%`);
      objects.classList.add('has-highlight');
    }
    function clearHighlight() { objects.classList.remove('has-highlight'); }
    button.addEventListener('pointerenter', event => { if (event.pointerType !== 'touch') highlightObject(); });
    button.addEventListener('pointerleave', clearHighlight);
    button.addEventListener('focus', highlightObject);
    button.addEventListener('blur', clearHighlight);

    const point = document.createElement('span'); point.className = 'object-point'; point.setAttribute('aria-hidden', 'true');
    const label = document.createElement('span'); label.className = 'object-label'; label.textContent = name;
    button.append(point, label);
    if (!opensGraphics) button.addEventListener('click', () => {
      sectionDialog.querySelector('h2').textContent = name;
      sectionDialog.querySelector('.section-description').textContent = description;
      objects.classList.remove('has-highlight');
      sectionDialog.showModal();
    });
    objects.append(button);
  });
  sectionDialog.querySelector('.section-close').addEventListener('click', () => sectionDialog.close());
  sectionDialog.addEventListener('click', event => { if (event.target === sectionDialog) { const r = sectionDialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) sectionDialog.close(); } });
  const audio = document.querySelector('#street-audio');
  const soundButton = document.querySelector('.sound-toggle');
  let soundEnabled = false, lightLevel = 0, currentVolume = 0, audioFrame = 0;
  audio.volume = 0;
  function fadeAudio() {
    const desired = soundEnabled ? lightLevel * .35 : 0;
    currentVolume += (desired - currentVolume) * .045;
    if (Math.abs(desired - currentVolume) < .001) currentVolume = desired;
    audio.volume = currentVolume;
    if (currentVolume !== desired) audioFrame = requestAnimationFrame(fadeAudio);
    else { audioFrame = 0; if (!soundEnabled) audio.pause(); }
  }
  function updateAudio() { if (!audioFrame) audioFrame = requestAnimationFrame(fadeAudio); }
  function setSoundLabel(label) {
    soundButton.setAttribute('aria-label', label);
    soundButton.title = label;
  }
  soundButton.addEventListener('click', async () => {
    if (soundEnabled) {
      soundEnabled = false;
      soundButton.setAttribute('aria-pressed', 'false');
      setSoundLabel('Включить звук улицы');
      updateAudio();
      return;
    }
    try {
      await audio.play();
      soundEnabled = true;
      soundButton.setAttribute('aria-pressed', 'true');
      setSoundLabel('Выключить звук улицы');
      updateAudio();
    } catch { setSoundLabel('Повторить включение звука'); }
  });
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const PORTAL = { x: 0.5349, y: 0.4925 };
  const clamp = value => Math.min(1, Math.max(0, value));
  const smooth = value => value * value * (3 - 2 * value);
  const phase = (value, start, end) => clamp((value - start) / (end - start));
  let target = 0, scheduled = false;

  function seek() {
    if (video.readyState < 2 || video.seeking || !Number.isFinite(target)) return;
    if (Math.abs(video.currentTime - target) > 0.018) video.currentTime = target;
  }
  function update() {
    scheduled = false;
    const w = window.innerWidth, h = window.innerHeight;
    const t = Math.max(0, -story.getBoundingClientRect().top / h);
    const reduced = reducedMotion.matches;
    // Preserve the previous intro's 5.5-screen scroll length and original scale.
    const progress = clamp(t / 5.5);
    const growth = phase(progress, 0, .62);
    const flight = smooth(phase(progress, .70, .98));
    const x = (.5 - PORTAL.x) * composition.offsetWidth * flight;
    const y = (.5 - PORTAL.y) * composition.offsetHeight * flight;
    composition.style.transformOrigin = `${PORTAL.x * 100}% ${PORTAL.y * 100}%`;
    composition.style.transform = `translate3d(${x}px,${y}px,0) scale(${Math.pow(240, flight)})`;
    composition.style.visibility = t > 5.55 || reduced ? 'hidden' : 'visible';
    hint.style.opacity = String(reduced ? 0 : 1 - smooth(phase(progress, 0, .12)));
    hint.setAttribute('aria-hidden', reduced || progress > .12 ? 'true' : 'false');
    target = growth * Math.max(0, (video.duration || 0) - .04);
    seek();

    const light = reduced ? 1 : smooth(phase(t, 5.05, 6.80));
    storefront.style.opacity = String(light);
    // Match the contained image, including the black bars on narrow screens.
    const ratio = (storefrontImage.naturalWidth || 1672) / (storefrontImage.naturalHeight || 941);
    const artWidth = Math.min(w, h * ratio);
    windowLife.style.width = `${artWidth}px`;
    windowLife.style.height = `${artWidth / ratio}px`;
    objects.style.width = `${artWidth}px`;
    objects.style.height = `${artWidth / ratio}px`;
    objects.inert = light < .85;
    if (objects.inert) objects.classList.remove('has-highlight');
    objects.classList.toggle('is-ready', light >= .85);
    storefront.classList.toggle('is-alive', light > .1 && !reduced && !document.hidden);
    const showSound = reduced || t >= 5.55;
    soundButton.hidden = !showSound;
    soundButton.disabled = !showSound;
    lightLevel = light;
    updateAudio();
    storefront.setAttribute('aria-hidden', light < .05 ? 'true' : 'false');

  }
  function schedule() { if (!scheduled) { scheduled = true; requestAnimationFrame(update); } }
  video.addEventListener('loadeddata', () => { video.pause(); schedule(); });
  video.addEventListener('loadedmetadata', schedule);
  storefrontImage.addEventListener('load', schedule);
  video.addEventListener('seeked', seek);
  video.addEventListener('error', () => { hint.textContent = 'Не удалось загрузить видео. Обновите страницу.'; });
  window.addEventListener('scroll', schedule, { passive:true });
  window.addEventListener('resize', schedule);
  document.addEventListener('visibilitychange', schedule);
  reducedMotion.addEventListener('change', schedule);
  // The return link lands at the already-lit storefront, not at the start of the intro.
  function showStorefrontFromLink() {
    if (location.hash !== '#storefront') return;
    if (!reducedMotion.matches) scrollTo({top:Math.ceil(innerHeight*6.8),behavior:'instant'});
    schedule();
  }
  window.addEventListener('hashchange', showStorefrontFromLink);
  if(location.hash==='#storefront') requestAnimationFrame(showStorefrontFromLink);
  schedule();
})();
