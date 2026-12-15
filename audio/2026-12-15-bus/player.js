'use strict';
// Duration and relative RMS levels measured from the nine original WAV files.
const waves = {"a-en":[6.8914,[4,4,4,7,68,93,100,99,75,75,27,77,49,42,35,68,80,76,28,62,70,73,68,45,11,4,44,77,77,17,4,73,84,95,81,21,53,93,86,70,96,72,30,71,91,60,6,29,37,30,4,4,29,71,83,73,66,4,52,84,73,84,53,49,99,100,50,50,79,55,33,62,87,91,72,25,17,78,54,34,44,94,77,4,34,75,85,84,36,23,71,69,42,35,62,77,54,4,4,82,55,34,66,44,4,15,52,70,66,52,16,4,4,4,4,4]],"a-ko":[7.4835,[4,4,4,61,92,83,63,20,48,76,78,44,39,28,65,70,34,39,72,85,91,71,39,12,4,4,19,72,74,4,59,14,28,59,69,58,39,11,4,4,4,15,93,16,73,42,50,61,48,53,53,38,62,79,81,78,47,16,4,63,84,12,66,63,72,81,100,57,35,88,100,91,87,80,77,62,53,39,4,4,4,4,32,77,6,63,78,84,83,30,53,44,84,65,87,74,46,45,66,31,88,83,71,35,43,77,69,49,76,58,27,4,4,4,4,4]],"a":[15.0,[4,4,78,79,43,79,45,51,61,60,90,64,13,4,75,47,27,65,54,11,4,75,59,49,56,55,54,81,69,14,76,52,70,100,50,98,91,81,59,31,4,26,62,73,85,46,72,79,64,58,73,79,43,74,68,46,4,4,4,4,4,4,80,100,68,64,41,71,62,69,67,24,56,66,60,91,51,90,81,62,82,38,35,13,51,80,46,77,74,74,85,68,38,85,68,57,51,80,49,71,75,55,59,56,61,51,59,56,11,65,53,4,4,4,4,4]],"b-en":[6.9063,[4,4,4,7,85,95,100,94,86,37,71,76,43,34,49,84,88,22,59,73,57,50,25,4,4,4,33,77,85,11,35,78,66,65,67,47,79,100,79,22,64,87,81,32,6,18,29,20,4,4,4,12,40,100,53,84,42,17,63,84,69,77,32,70,95,80,32,61,53,17,72,81,68,64,4,28,63,20,47,90,21,18,78,86,83,31,21,68,59,30,28,40,31,21,4,4,4,4,57,86,20,35,64,9,4,11,53,60,43,26,10,4,4,4,4,4]],"b-ko":[7.5655,[4,4,4,44,93,85,68,8,21,91,100,86,38,34,4,45,68,51,15,68,88,90,80,51,9,28,65,41,8,59,10,17,44,54,33,22,4,4,4,4,4,47,79,5,64,44,32,39,55,30,59,38,56,58,83,47,26,17,7,17,60,55,7,61,65,64,69,91,66,24,72,74,74,68,66,77,37,16,4,4,4,16,74,4,26,84,71,77,84,16,17,49,68,51,100,73,34,26,63,52,46,87,86,46,23,30,38,37,58,55,23,4,4,4,4,4]],"b":[15.0,[4,4,75,90,34,100,86,32,61,50,77,97,56,45,52,51,17,56,26,4,4,66,46,62,46,50,50,72,68,21,20,62,62,67,92,40,84,76,78,27,4,21,63,75,81,71,44,66,98,33,63,77,79,29,42,62,20,4,4,4,4,4,47,100,95,64,61,62,79,66,57,20,4,82,30,74,68,75,87,68,77,13,26,4,24,86,72,48,81,61,94,52,51,77,68,32,49,76,56,89,28,65,36,31,5,4,75,45,41,35,57,24,4,4,4,4]],"c-en":[7.3464,[4,4,6,16,81,83,97,96,81,67,67,81,45,34,79,73,71,34,59,65,68,67,45,4,4,55,80,91,57,20,48,89,78,71,47,32,90,100,97,80,88,74,39,56,59,47,49,29,40,22,6,4,39,74,94,51,75,28,54,98,74,86,67,69,78,83,44,80,100,27,46,84,83,63,48,31,15,4,68,56,26,72,37,27,72,91,91,40,68,80,82,51,58,58,58,54,20,4,4,64,83,40,66,63,6,44,85,81,80,60,48,43,13,4,4,4]],"c-ko":[7.3546,[4,4,5,85,83,58,57,9,75,100,56,36,8,21,31,34,14,30,66,78,97,97,34,9,12,50,47,5,63,26,4,25,52,32,18,4,4,51,15,45,55,25,34,61,59,36,58,43,38,56,63,87,38,22,6,14,47,43,4,29,73,23,32,56,77,72,37,29,98,36,16,48,51,48,62,35,7,4,4,21,69,16,37,95,41,36,75,97,37,15,20,52,47,38,100,90,39,34,53,44,37,83,97,65,44,35,32,37,34,32,34,41,13,4,4,4]],"c":[15.0,[4,7,93,63,84,79,27,33,28,68,100,68,27,51,57,18,49,17,44,31,54,55,56,57,54,85,33,15,50,43,59,55,82,76,63,50,59,46,4,60,26,86,61,90,20,54,88,83,51,45,100,60,37,40,38,32,4,4,4,8,69,93,87,70,54,69,66,57,67,46,31,83,57,70,76,43,96,90,81,50,52,41,31,5,72,74,50,87,79,67,75,84,55,80,64,29,47,52,59,54,91,56,81,55,58,41,4,75,60,39,76,77,49,25,4,4]]};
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
    const src = 'media/' + id + (lang ? '.wav' : '.mp3');
    if (audio.getAttribute('src') !== src) {
      audio.setAttribute('src', src);
      audio.load();
    }
    const [seconds, levels] = waves[id];
    duration = seconds;
    input.max = seconds;
    wav.href = 'media/' + id + '.wav';
    wav.download = base + '_' + (lang ? labels[lang] : '한영_15초') + '.wav';
    wav.setAttribute('aria-label', name + ' ' + labels[lang] + ' WAV 다운로드');
    mp3.download = base + '_한영_15초.mp3';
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
