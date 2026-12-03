const QUESTION_BANK = [
  {
    category: "Idiom",
    en: "Break the ice",
    es: "Romper el hielo",
    enDistractors: ["Avoid the topic", "Lose patience", "Make a final decision"],
    esDistractors: ["Evitar el tema", "Perder la paciencia", "Tomar una decisión final"],
    explanation: "Significa iniciar una conversación o aliviar la tensión inicial en un grupo."
  },
  {
    category: "Idiom",
    en: "Hit the nail on the head",
    es: "Dar en el clavo",
    enDistractors: ["Miss an opportunity", "Work until midnight", "Start from scratch"],
    esDistractors: ["Perder una oportunidad", "Trabajar hasta medianoche", "Empezar desde cero"],
    explanation: "Describe acertar con exactitud en el punto clave de un problema o idea."
  },
  {
    category: "Idiom",
    en: "Bite the bullet",
    es: "Afrontar algo difícil con valentía",
    enDistractors: ["Refuse to cooperate", "Speak without thinking", "Postpone a deadline"],
    esDistractors: ["Negarse a cooperar", "Hablar sin pensar", "Posponer una fecha límite"],
    explanation: "Se usa cuando aceptas enfrentar una situación inevitable o incómoda sin quejarte."
  },
  {
    category: "Idiom",
    en: "Under the weather",
    es: "Sentirse indispuesto o algo enfermo",
    enDistractors: ["Extremely excited", "Completely lost", "Ahead of schedule"],
    esDistractors: ["Extremadamente emocionado", "Completamente perdido", "Adelantado al horario"],
    explanation: "Expresión cotidiana para indicar malestar físico leve o cansancio."
  },
  {
    category: "Idiom",
    en: "Cut corners",
    es: "Tomar atajos reduciendo la calidad",
    enDistractors: ["Invest extra effort", "Follow every rule", "Double-check results"],
    esDistractors: ["Invertir esfuerzo extra", "Seguir cada regla", "Verificar dos veces"],
    explanation: "Significa hacer algo rápido o barato sacrificando pasos importantes o calidad."
  },
  {
    category: "Idiom",
    en: "Once in a blue moon",
    es: "Muy de vez en cuando",
    enDistractors: ["Every single morning", "Without any warning", "At the last second"],
    esDistractors: ["Todas las mañanas", "Sin previo aviso", "En el último segundo"],
    explanation: "Indica que un evento ocurre con muy poca frecuencia."
  },
  {
    category: "Academic",
    en: "Ubiquitous",
    es: "Omnipresente",
    enDistractors: ["Temporary", "Controversial", "Fragile"],
    esDistractors: ["Temporal", "Controvertido", "Frágil"],
    explanation: "Algo que parece estar presente en todas partes al mismo tiempo."
  },
  {
    category: "Academic",
    en: "Mitigate",
    es: "Mitigar o atenuar",
    enDistractors: ["Exaggerate", "Fabricate", "Abandon"],
    esDistractors: ["Exagerar", "Fabricar", "Abandonar"],
    explanation: "Reducir la gravedad, el impacto o la intensidad de un problema."
  },
  {
    category: "Academic",
    en: "Ambiguous",
    es: "Ambiguo",
    enDistractors: ["Unanimous", "Transparent", "Irreversible"],
    esDistractors: ["Unánime", "Transparente", "Irreversible"],
    explanation: "Que puede interpretarse de más de una manera y genera duda."
  },
  {
    category: "Academic",
    en: "Corroborate",
    es: "Corroborar o confirmar con evidencia",
    enDistractors: ["Contradict", "Simplify", "Ignore"],
    esDistractors: ["Contradecir", "Simplificar", "Ignorar"],
    explanation: "Respaldar una afirmación o teoría mediante pruebas o datos adicionales."
  },
  {
    category: "Academic",
    en: "Pragmatic",
    es: "Pragmático",
    enDistractors: ["Idealistic", "Impulsive", "Obsolete"],
    esDistractors: ["Idealista", "Impulsivo", "Obsoleto"],
    explanation: "Enfocado en soluciones prácticas y resultados reales más que en teorías."
  },
  {
    category: "Academic",
    en: "Ephemeral",
    es: "Efímero",
    enDistractors: ["Perpetual", "Mandatory", "Complex"],
    esDistractors: ["Perpetuo", "Obligatorio", "Complejo"],
    explanation: "Algo de duración muy breve que desaparece pronto."
  }
];

const TIME_PER_QUESTION = 15;

const state = {
  mode: "en-es",
  questions: [],
  currentIndex: 0,
  score: 0,
  correctCount: 0,
  streak: 0,
  bestStreak: 0,
  timeLeft: TIME_PER_QUESTION,
  timerId: null,
  answered: false,
  soundEnabled: true
};

let audioCtx = null;

function getAudioContext() {
  if (!state.soundEnabled) return null;
  if (!audioCtx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (AudioCtx) audioCtx = new AudioCtx();
  }
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume();
  }
  return audioCtx;
}

function playTone(freq, duration, type = "sine", delay = 0, gainValue = 0.14) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const startTime = ctx.currentTime + delay;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  gain.gain.setValueAtTime(0.001, startTime);
  gain.gain.exponentialRampToValueAtTime(gainValue, startTime + 0.015);
  gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.02);
}

function playCorrectSound() {
  playTone(523.25, 0.12, "triangle", 0, 0.14);
  playTone(659.25, 0.16, "triangle", 0.09, 0.15);
}

function playWrongSound() {
  playTone(220, 0.16, "sawtooth", 0, 0.11);
  playTone(164.81, 0.22, "sawtooth", 0.12, 0.11);
}

function playTimeoutSound() {
  playTone(330, 0.14, "square", 0, 0.09);
  playTone(261.63, 0.24, "square", 0.14, 0.09);
}

function playWinSound() {
  playTone(523.25, 0.12, "triangle", 0, 0.14);
  playTone(659.25, 0.12, "triangle", 0.1, 0.14);
  playTone(783.99, 0.14, "triangle", 0.2, 0.15);
  playTone(1046.5, 0.28, "triangle", 0.31, 0.16);
}

// DOM Elements
const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const endScreen = document.getElementById("end-screen");

const modeButtons = document.querySelectorAll(".mode-btn");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");
const nextBtn = document.getElementById("next-btn");

const questionCounter = document.getElementById("question-counter");
const streakCounter = document.getElementById("streak-counter");
const scoreCounter = document.getElementById("score-counter");
const timerBar = document.getElementById("timer-bar");
const timerText = document.getElementById("timer-text");
const categoryPill = document.getElementById("category-pill");
const modePill = document.getElementById("mode-pill");
const questionPrompt = document.getElementById("question-prompt");
const optionsGrid = document.getElementById("options-grid");

const feedbackBox = document.getElementById("feedback-box");
const feedbackTitle = document.getElementById("feedback-title");
const feedbackExplanation = document.getElementById("feedback-explanation");

const endSummary = document.getElementById("end-summary");
const finalScore = document.getElementById("final-score");
const finalAccuracy = document.getElementById("final-accuracy");
const finalStreak = document.getElementById("final-streak");

const soundToggle = document.getElementById("sound-toggle");
const soundIcon = document.getElementById("sound-icon");
const soundLabel = document.getElementById("sound-label");

soundToggle.addEventListener("click", () => {
  state.soundEnabled = !state.soundEnabled;
  soundToggle.classList.toggle("muted", !state.soundEnabled);
  soundToggle.setAttribute("aria-pressed", String(state.soundEnabled));
  soundToggle.setAttribute(
    "aria-label",
    state.soundEnabled ? "Silenciar sonido" : "Activar sonido"
  );
  soundIcon.textContent = state.soundEnabled ? "🔊" : "🔇";
  soundLabel.textContent = state.soundEnabled ? "Sonido: ON" : "Sonido: OFF";
});

function shuffle(array) {
  const copy = [...array];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function showScreen(screenEl) {
  [startScreen, gameScreen, endScreen].forEach((el) => el.classList.remove("active"));
  screenEl.classList.add("active");
}

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    modeButtons.forEach((b) => {
      b.classList.remove("active");
      b.setAttribute("aria-pressed", "false");
    });
    btn.classList.add("active");
    btn.setAttribute("aria-pressed", "true");
    state.mode = btn.dataset.mode;
  });
});

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", () => showScreen(startScreen));
nextBtn.addEventListener("click", () => {
  state.currentIndex += 1;
  if (state.currentIndex < state.questions.length) {
    renderQuestion();
  } else {
    finishGame();
  }
});

function startGame() {
  state.questions = shuffle(QUESTION_BANK);
  state.currentIndex = 0;
  state.score = 0;
  state.correctCount = 0;
  state.streak = 0;
  state.bestStreak = 0;
  showScreen(gameScreen);
  renderQuestion();
}

function renderQuestion() {
  clearInterval(state.timerId);
  state.answered = false;
  state.timeLeft = TIME_PER_QUESTION;

  const q = state.questions[state.currentIndex];
  const isEnToEs = state.mode === "en-es";
  const promptText = isEnToEs ? q.en : q.es;
  const correctAnswer = isEnToEs ? q.es : q.en;
  const distractors = isEnToEs ? q.esDistractors : q.enDistractors;
  const options = shuffle([correctAnswer, ...distractors]);

  questionCounter.textContent = `${state.currentIndex + 1} / ${state.questions.length}`;
  streakCounter.textContent = `🔥 ${state.streak}`;
  scoreCounter.textContent = state.score;
  categoryPill.textContent = q.category;
  modePill.textContent = isEnToEs ? "EN → ES" : "ES → EN";
  questionPrompt.textContent = promptText;

  feedbackBox.className = "feedback-box hidden";
  optionsGrid.innerHTML = "";

  options.forEach((optText) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = optText;
    btn.addEventListener("click", () => handleAnswer(optText, correctAnswer, btn));
    optionsGrid.appendChild(btn);
  });

  updateTimerUI();
  state.timerId = setInterval(() => {
    state.timeLeft -= 1;
    updateTimerUI();
    if (state.timeLeft <= 0) {
      clearInterval(state.timerId);
      handleTimeout(correctAnswer);
    }
  }, 1000);
}

function updateTimerUI() {
  const pct = Math.max(0, (state.timeLeft / TIME_PER_QUESTION) * 100);
  timerBar.style.width = `${pct}%`;
  timerBar.classList.toggle("warning", state.timeLeft <= 5);
  timerText.textContent = `${state.timeLeft}s`;
}

function handleAnswer(selected, correctAnswer, clickedBtn) {
  if (state.answered) return;
  state.answered = true;
  clearInterval(state.timerId);

  const isCorrect = selected === correctAnswer;
  const allBtns = optionsGrid.querySelectorAll(".option-btn");
  allBtns.forEach((btn) => {
    btn.disabled = true;
    if (btn.textContent === correctAnswer) {
      btn.classList.add("correct");
    }
  });

  if (isCorrect) {
    state.correctCount += 1;
    state.streak += 1;
    state.bestStreak = Math.max(state.bestStreak, state.streak);
    const pointsEarned = 100 + state.streak * 20;
    state.score += pointsEarned;
    playCorrectSound();
    showFeedback(true, `¡Correcto! +${pointsEarned} pts`, state.questions[state.currentIndex].explanation);
  } else {
    clickedBtn.classList.add("incorrect");
    state.streak = 0;
    playWrongSound();
    showFeedback(false, "Respuesta incorrecta", state.questions[state.currentIndex].explanation);
  }

  streakCounter.textContent = `🔥 ${state.streak}`;
  scoreCounter.textContent = state.score;
}

function handleTimeout(correctAnswer) {
  if (state.answered) return;
  state.answered = true;
  state.streak = 0;

  optionsGrid.querySelectorAll(".option-btn").forEach((btn) => {
    btn.disabled = true;
    if (btn.textContent === correctAnswer) {
      btn.classList.add("correct");
    }
  });

  streakCounter.textContent = `🔥 0`;
  playTimeoutSound();
  showFeedback(false, "⏱️ ¡Tiempo agotado!", state.questions[state.currentIndex].explanation);
}

function showFeedback(isCorrect, title, explanation) {
  feedbackBox.className = `feedback-box ${isCorrect ? "correct" : "incorrect"}`;
  feedbackTitle.textContent = title;
  feedbackExplanation.textContent = explanation;
  nextBtn.textContent =
    state.currentIndex === state.questions.length - 1
      ? "Ver resultados →"
      : "Siguiente pregunta →";
}

function finishGame() {
  clearInterval(state.timerId);
  showScreen(endScreen);

  finalScore.textContent = state.score;
  finalAccuracy.textContent = `${state.correctCount} / ${state.questions.length}`;
  finalStreak.textContent = `🔥 ${state.bestStreak}`;

  const ratio = state.correctCount / state.questions.length;
  if (ratio >= 0.6) {
    playWinSound();
  }
  if (ratio >= 0.85) {
    endSummary.textContent = "¡Dominio sobresaliente! Tu agilidad bilingüe está en nivel élite.";
  } else if (ratio >= 0.6) {
    endSummary.textContent = "¡Buen trabajo! Sigue practicando los idioms y términos académicos.";
  } else {
    endSummary.textContent = "¡Buen intento! Repasa las explicaciones y vuelve a intentarlo.";
  }
}
