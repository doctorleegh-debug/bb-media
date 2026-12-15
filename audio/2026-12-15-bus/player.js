'use strict';
// Duration and relative RMS levels measured from the nine original WAV files.
const waves = {"a-en":[5.906,[4,4,11,55,92,100,99,87,81,39,78,68,52,55,32,80,87,66,36,75,76,77,71,51,13,4,65,81,80,28,15,63,86,92,89,38,42,85,97,53,94,91,49,45,86,86,54,25,44,46,40,5,33,75,89,63,84,13,37,82,83,80,79,25,84,100,85,53,64,82,50,28,79,91,88,73,39,13,84,65,42,53,82,87,10,41,74,84,90,60,43,63,78,65,48,43,75,79,41,4,61,88,40,46,72,54,4,22,65,75,73,62,38,4,4,4]],"a-ko":[6.094,[4,64,92,98,58,68,5,62,86,78,54,54,32,54,79,63,42,62,80,90,92,76,51,25,7,37,78,82,26,62,58,21,44,81,73,62,46,15,4,20,96,56,79,63,60,56,69,59,63,62,52,67,79,82,87,69,43,5,30,81,82,12,72,74,76,84,100,89,58,53,91,100,91,90,84,82,72,63,55,32,4,11,45,86,13,62,84,86,86,73,55,59,70,83,69,91,80,55,52,71,60,79,89,87,66,45,45,80,78,57,81,75,50,19,4,4]],"a":[12,[53,97,69,53,85,56,38,77,48,85,90,54,8,80,53,60,63,75,50,4,85,73,58,65,64,55,78,87,59,31,84,63,76,94,83,78,98,89,82,62,35,36,75,73,87,73,62,83,85,68,68,78,88,48,75,71,78,38,4,4,62,100,90,72,73,52,77,73,72,78,55,38,83,47,73,93,51,91,83,83,72,79,38,45,30,84,77,41,83,80,78,92,66,68,74,91,53,77,44,85,46,76,85,44,78,48,76,48,76,55,66,19,71,70,34,4]],"b-en":[5.75,[4,4,7,68,97,95,98,86,89,26,82,77,53,49,28,84,90,56,20,80,76,56,58,27,4,4,62,94,62,17,47,81,71,72,72,58,86,99,88,35,45,87,90,69,17,14,31,40,31,7,4,40,72,100,59,86,61,27,65,85,74,82,66,64,91,94,60,42,70,56,28,79,84,73,75,24,30,62,62,31,79,82,9,32,90,85,82,41,33,74,68,44,38,50,42,41,22,4,4,71,90,29,45,66,51,4,18,39,68,61,49,33,17,4,5,4]],"b-ko":[6.25,[4,35,81,99,44,71,13,32,100,98,81,43,46,16,40,77,62,39,49,85,89,89,78,54,17,36,68,56,15,68,29,14,31,65,55,40,28,5,4,56,82,15,70,60,38,44,57,55,44,64,44,63,68,84,56,37,27,16,16,54,74,28,22,78,56,74,76,92,63,32,67,78,79,73,69,82,67,35,14,4,13,56,72,4,49,84,75,79,87,25,28,31,71,69,83,94,56,29,34,68,57,57,87,87,64,32,33,46,51,42,72,57,21,8,4,4]],"b":[12,[22,97,68,28,100,85,45,59,69,55,93,88,46,60,54,62,27,64,42,18,67,63,70,44,60,60,58,81,59,28,30,70,48,73,82,83,62,82,76,81,37,6,70,13,81,86,69,31,75,95,51,59,59,91,67,39,50,69,42,6,4,12,91,96,81,79,51,68,80,67,68,48,22,85,21,75,72,68,96,49,88,59,28,36,4,77,81,71,71,79,66,92,58,64,71,79,58,62,47,78,68,87,40,71,44,47,33,6,81,42,59,17,64,47,15,4]],"c-en":[6.051,[4,4,14,27,79,82,95,96,83,82,50,89,61,46,71,78,78,57,54,73,72,74,66,28,4,65,84,91,64,35,45,89,83,76,59,40,87,100,100,78,90,82,44,63,72,56,60,42,50,42,12,10,11,70,96,68,76,60,23,92,88,81,83,62,82,83,74,47,95,76,40,77,83,81,61,45,43,14,57,76,41,37,76,23,45,80,97,77,47,83,82,79,62,66,66,64,57,9,21,76,84,48,72,68,11,52,86,84,82,69,57,52,25,4,4,4]],"c-ko":[5.949,[4,14,83,83,49,71,22,50,92,71,48,32,24,34,40,35,30,50,67,80,90,84,34,12,27,60,44,11,67,27,9,33,55,43,26,5,47,51,14,63,38,37,38,68,54,43,61,44,47,58,66,83,48,30,13,23,47,54,8,30,71,50,16,57,63,83,45,37,82,66,33,43,54,55,58,60,28,10,6,30,72,26,38,87,57,44,66,94,49,23,29,30,58,50,62,100,58,41,41,61,39,55,87,84,64,49,43,38,43,42,38,43,48,21,4,4]],"c":[12,[14,94,71,53,94,46,36,42,56,86,96,28,61,38,63,39,55,22,56,61,41,70,51,60,62,87,38,26,58,55,65,61,83,54,83,51,61,64,13,68,33,86,55,94,29,55,54,100,47,61,83,89,53,46,46,52,21,4,11,64,87,88,71,78,57,77,54,71,70,31,69,82,35,82,71,63,99,81,76,64,57,50,40,11,75,75,63,84,81,71,81,61,82,71,77,51,20,68,49,57,72,84,73,76,64,62,44,66,69,68,47,83,74,53,19,4]]};
const choices = document.querySelectorAll('[data-lang]');
const notice = document.getElementById('notice');
const rows = [...document.querySelectorAll('article')];
const timeLabel = seconds => '0:' + String(Math.round(seconds)).padStart(2, '0');
const labels = {'': '한영', '-ko': '한국어', '-en': '영어'};
const players = rows.map(row => {
  const key = row.dataset.key;
  const name = row.querySelector('h3').innerText;
  const audio = row.querySelector('audio');
  const button = row.querySelector('.play');
  const input = row.querySelector('input');
  const wave = row.querySelector('.wave svg');
  const clock = row.querySelector('.clock');
  const wav = row.querySelector('.wav');
  const mp3 = row.querySelector('.mp3');
  const base = key.toUpperCase() + '_' + row.querySelector('h3').lastChild.textContent.replaceAll(' ', '');
  let duration, fill, frame, pending = null;

  function draw() {
    const time = Math.min(pending ?? audio.currentTime, duration);
    const progress = time / duration;
    input.value = time;
    input.setAttribute('aria-valuetext', time.toFixed(1) + '초 / ' + duration.toFixed(1) + '초');
    clock.textContent = timeLabel(Math.floor(time)) + ' / ' + timeLabel(duration);
    fill.setAttribute('width', progress * 464);
  }
  function tick() {
    draw();
    if (!audio.paused) frame = requestAnimationFrame(tick);
  }
  function sync() {
    const playing = !audio.paused;
    button.querySelector('use').setAttribute('href', playing ? '#pause' : '#play');
    button.setAttribute('aria-label', name + (playing ? ' 일시정지' : ' 재생'));
    cancelAnimationFrame(frame);
    tick();
  }
  function change(lang) {
    const id = key + lang;
    pending = null;
    audio.pause();
    const src = 'media/' + id + '.wav?v=12s';
    if (audio.getAttribute('src') !== src) {
      audio.setAttribute('src', src);
      audio.load();
    }
    const [seconds, levels] = waves[id];
    duration = seconds;
    input.max = seconds;
    wav.href = src;
    wav.download = base + '_' + (lang ? labels[lang] : '한영_12초') + '.wav';
    wav.setAttribute('aria-label', name + ' ' + labels[lang] + ' WAV 다운로드');
    mp3.download = base + '_한영_12초.mp3';
    mp3.hidden = Boolean(lang);
    const bars = levels.map((v, i) => '<rect x="' + (4*i) + '" y="' + ((100-v)/2) +
      '" width="2.75" height="' + v + '" rx="1.3"/>').join('');
    wave.innerHTML = '<defs><g id="bars-' + key + '">' + bars + '</g><clipPath id="clip-' + key +
      '"><rect width="0" height="100"/></clipPath></defs><use href="#bars-' + key +
      '"/><use class="played" clip-path="url(#clip-' + key + ')" href="#bars-' + key + '"/>';
    fill = wave.querySelector('clipPath rect');
    sync();
  }
  button.addEventListener('click', async () => {
    notice.textContent = '';
    if (!audio.paused) return audio.pause();
    for (const p of players) if (p.audio !== audio) p.audio.pause();
    if (audio.ended || audio.currentTime >= duration - .01) audio.currentTime = 0;
    try {
      await audio.play();
    } catch (e) {
      if (e.name !== 'AbortError') notice.textContent = name + ' 재생이 어렵습니다. WAV 파일을 내려받아 들어 주세요.';
      sync();
    }
  });
  input.addEventListener('input', () => {
    pending = Number(input.value);
    if (audio.readyState >= 1) seek();
    else if (audio.networkState !== 2) {
      audio.preload = 'metadata';
      audio.load();
    }
    draw();
  });
  function seek() {
    if (pending === null) return;
    audio.currentTime = pending;
    pending = null;
    draw();
  }
  audio.addEventListener('loadedmetadata', seek);
  audio.addEventListener('play', sync);
  audio.addEventListener('pause', sync);
  audio.addEventListener('ended', () => {
    if (audio.ended) audio.currentTime = 0;
    sync();
  });
  audio.addEventListener('error', () => {
    if (audio.error) notice.textContent = name + ' 파일을 불러오지 못했습니다. 다시 시도해 주세요.';
  });
  change('');
  return {audio, change};
});
for (const button of choices) button.addEventListener('click', () => {
  if (button.getAttribute('aria-pressed') === 'true') return;
  notice.textContent = '';
  for (const b of choices) b.setAttribute('aria-pressed', String(b === button));
  for (const player of players) player.change(button.dataset.lang);
});
