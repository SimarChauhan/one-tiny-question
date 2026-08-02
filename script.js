const screens = [...document.querySelectorAll('.screen')];
const quizSteps = [...document.querySelectorAll('.quiz-step')];
const progressCopy = document.querySelector('.progress-copy');
const progressBar = document.querySelector('.progress-track span');
const reactionLines = {
  snacks: 'Correct. Romance is temporary; fries are also temporary, so we should order two.',
  adventure: 'Excellent. I will bring the plan. You bring the ability to make any plan better.',
  nothing: 'Elite answer. Doing nothing with you somehow keeps being my favorite activity.'
};
const heartLines = [
  'Okay, that was suspiciously fast.',
  'It moved. You still found it. Interesting.',
  'Three catches. The data is becoming romantic.',
  'One more. No pressure. (There is cute pressure.)',
  'Heart secured. This result is legally adorable.'
];

let currentStep = 1;
let catches = 0;
let soundOn = true;
let audioContext;

function showScreen(name) {
  screens.forEach(screen => {
    const active = screen.dataset.screen === name;
    screen.classList.toggle('is-active', active);
    screen.setAttribute('aria-hidden', String(!active));
  });
}

function showStep(step) {
  currentStep = step;
  quizSteps.forEach(panel => panel.classList.toggle('is-current', Number(panel.dataset.step) === step));
  progressCopy.textContent = `${step} / 3`;
  progressBar.style.width = `${step * 33.333}%`;
}

function playTone(frequency = 520, duration = .08) {
  if (!soundOn) return;
  audioContext ||= new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioContext.createOscillator();
  const gain = audioContext.createGain();
  oscillator.type = 'sine';
  oscillator.frequency.setValueAtTime(frequency, audioContext.currentTime);
  gain.gain.setValueAtTime(.055, audioContext.currentTime);
  gain.gain.exponentialRampToValueAtTime(.001, audioContext.currentTime + duration);
  oscillator.connect(gain).connect(audioContext.destination);
  oscillator.start();
  oscillator.stop(audioContext.currentTime + duration);
}

function playSuccessChime() {
  [523, 659, 784, 1046].forEach((frequency, index) => {
    window.setTimeout(() => playTone(frequency, .18), index * 105);
  });
}

function moveHeart() {
  const heart = document.querySelector('.catch-heart');
  const arena = document.querySelector('.heart-arena');
  const maxX = Math.max(68, arena.clientWidth - 68);
  const maxY = Math.max(68, arena.clientHeight - 76);
  heart.style.left = `${34 + Math.random() * (maxX - 34)}px`;
  heart.style.top = `${34 + Math.random() * (maxY - 34)}px`;
}

function launchHearts() {
  const layer = document.querySelector('.confetti-layer');
  const colors = ['#f2749c', '#b62b5c', '#ff9b88', '#f3cc73', '#ffffff'];
  for (let index = 0; index < 70; index += 1) {
    const heart = document.createElement('span');
    heart.className = 'confetti-heart';
    heart.textContent = index % 5 === 0 ? '✦' : '♥';
    heart.style.left = `${Math.random() * 100}%`;
    heart.style.setProperty('--heart-color', colors[index % colors.length]);
    heart.style.setProperty('--heart-size', `${14 + Math.random() * 20}px`);
    heart.style.setProperty('--fall-time', `${2.6 + Math.random() * 2.6}s`);
    heart.style.setProperty('--heart-drift', `${-90 + Math.random() * 180}px`);
    heart.style.setProperty('--heart-spin', `${-320 + Math.random() * 640}deg`);
    heart.style.animationDelay = `${Math.random() * .8}s`;
    layer.appendChild(heart);
    window.setTimeout(() => heart.remove(), 6200);
  }
}

async function sendYesResponse() {
  const button = document.querySelector('[data-action="yes"]');
  const status = document.querySelector('.send-status');
  button.disabled = true;
  button.textContent = 'Sending very official paperwork...';
  status.textContent = 'Notifying the extremely lucky applicant.';

  let delivered = false;
  try {
    const response = await fetch('https://formspree.io/f/xwpoonav', {
      method: 'POST',
      headers: {
        'Accept': 'application/json',
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        _subject: 'She said YES!',
        answer: 'YES - make it official',
        source: 'One Tiny Question website',
        answered_at: new Date().toLocaleString('en-CA', { dateStyle: 'full', timeStyle: 'long' })
      })
    });
    delivered = response.ok;
  } catch (error) {
    delivered = false;
  }

  window.localStorage.setItem('tinyQuestionAnswer', 'yes');
  showScreen('celebration');
  launchHearts();
  playSuccessChime();

  if (!delivered) {
    document.querySelector('.fallback-link').classList.add('is-visible');
    document.querySelector('.final-note').textContent = 'The notification took a tiny detour. Tap below to send your YES directly.';
  }
}

document.querySelector('[data-action="start"]').addEventListener('click', () => {
  playTone(440, .12);
  showScreen('audit');
  showStep(1);
});

document.querySelectorAll('.choice').forEach(choice => {
  choice.addEventListener('click', () => {
    playTone(560, .1);
    const reaction = choice.closest('.quiz-step').querySelector('.quiz-reaction');
    reaction.textContent = reactionLines[choice.dataset.answer];
    document.querySelectorAll('.choice').forEach(button => button.disabled = true);
    window.setTimeout(() => showStep(2), 1050);
  });
});

const chemistry = document.querySelector('#chemistry');
const chemistryOutput = document.querySelector('output[for="chemistry"]');
const chemistryNext = document.querySelector('[data-action="chemistry-next"]');
const chemistryReaction = chemistry.closest('.quiz-step').querySelector('.quiz-reaction');

chemistry.addEventListener('input', () => {
  const value = Number(chemistry.value);
  chemistryOutput.textContent = `${value}%`;
  chemistryNext.disabled = value < 75;
  chemistryReaction.textContent = value < 40
    ? 'The machine appears to be underestimating us.'
    : value < 75
      ? 'Warmer. The clipboard is blushing now.'
      : value < 95
        ? 'Scientifically promising. Probably worth making official.'
        : 'The meter would like us to calm down. We respectfully decline.';
});

chemistryNext.addEventListener('click', () => {
  playTone(650, .12);
  showStep(3);
  window.setTimeout(moveHeart, 250);
});

document.querySelector('.catch-heart').addEventListener('click', () => {
  catches += 1;
  playTone(600 + catches * 55, .08);
  document.querySelector('.catch-counter strong').textContent = catches;
  document.querySelector('[data-step="3"] .quiz-reaction').textContent = heartLines[catches - 1];

  if (catches < 5) {
    moveHeart();
  } else {
    document.querySelector('.catch-heart').disabled = true;
    window.setTimeout(() => {
      showScreen('question');
      playSuccessChime();
    }, 900);
  }
});

document.querySelector('[data-action="yes"]').addEventListener('click', sendYesResponse);

document.querySelector('.sound-toggle').addEventListener('click', event => {
  soundOn = !soundOn;
  event.currentTarget.classList.toggle('is-muted', !soundOn);
  event.currentTarget.setAttribute('aria-label', soundOn ? 'Turn sound off' : 'Turn sound on');
  event.currentTarget.title = soundOn ? 'Sound on' : 'Sound off';
  event.currentTarget.querySelector('span').textContent = soundOn ? '♪' : '×';
  if (soundOn) playTone(480, .1);
});

showScreen('intro');
