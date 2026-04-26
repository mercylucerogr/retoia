(() => {
  const questionEl = document.getElementById("ac-question");
  if (!questionEl) return;

  const optionsEl = document.getElementById("ac-options");
  const currentEl = document.getElementById("ac-current");
  const correctEl = document.getElementById("ac-correct");
  const nextBtn = document.getElementById("ac-next");
  const resetBtn = document.getElementById("ac-reset");
  const feedbackEl = document.getElementById("ac-feedback");
  const resultPanel = document.getElementById("ac-result");
  const scoreFinalEl = document.getElementById("ac-score-final");
  const messageEl = document.getElementById("ac-message");
  const moduleEl = document.getElementById("acertijos-module");
  scoreFinalEl.classList.add("result-score");
  messageEl.classList.add("result-message");

  const riddles = [
    {
      question: "Si la IA te entrega un ensayo completo y lo envias sin revisarlo, ¿cual es el principal riesgo?",
      options: [
        "Aprendes mas rapido porque ahorras tiempo.",
        "Cometes falta academica y no desarrollas criterio propio.",
        "Solo mejoras redaccion, sin impacto etico."
      ],
      correct: 1
    },
    {
      question: "Un docente permite IA, pero exige citar su uso. ¿Que accion refleja responsabilidad?",
      options: [
        "Ocultar el uso para que parezca trabajo totalmente humano.",
        "Citar la herramienta y explicar en que parte te apoyo.",
        "Decir que la IA se equivoco si te preguntan."
      ],
      correct: 1
    },
    {
      question: "¿Que diferencia mejor copiar de aprender con IA?",
      options: [
        "Copiar es pegar; aprender es comprender y reformular con tus ideas.",
        "No hay diferencia si el resultado final se ve bien.",
        "Aprender solo importa en materias tecnicas."
      ],
      correct: 0
    },
    {
      question: "Si una respuesta de IA incluye datos dudosos, ¿que debes hacer?",
      options: [
        "Usarla igual para no perder tiempo.",
        "Validar con fuentes confiables y corregir antes de entregar.",
        "Eliminar todo y no volver a usar IA."
      ],
      correct: 1
    },
    {
      question: "¿Que practica fortalece integridad academica en trabajos con IA?",
      options: [
        "Delegar analisis critico a la IA para evitar sesgos personales.",
        "Usar IA solo para generar texto final y ahorrar esfuerzo.",
        "Usar IA para explorar ideas, luego argumentar con evidencia propia."
      ],
      correct: 2
    }
  ];

  let questions = [];
  let index = 0;
  let selected = null;
  let correctCount = 0;
  let finished = false;
  let confettiLayer = null;

  function shuffle(array) {
    const copy = [...array];
    for (let i = copy.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function launchConfetti(container) {
    if (!confettiLayer) {
      confettiLayer = document.createElement("div");
      confettiLayer.className = "confetti-layer result-confetti";
      container.appendChild(confettiLayer);
    }
    confettiLayer.innerHTML = "";
    const colors = ["#38bdf8", "#a855f7", "#22c55e", "#fde047", "#f59e0b"];
    for (let i = 0; i < 90; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 0.25}s`;
      piece.style.animationDuration = `${2 + Math.random()}s`;
      confettiLayer.appendChild(piece);
    }
    setTimeout(() => {
      if (confettiLayer) confettiLayer.innerHTML = "";
    }, 2800);
  }

  function prepareQuestions() {
    questions = shuffle(
      riddles.map((item) => {
        const options = item.options.map((text, optionIndex) => ({
          text,
          isCorrect: optionIndex === item.correct
        }));
        return {
          question: item.question,
          options: shuffle(options)
        };
      })
    );
  }

  function updateHeader() {
    currentEl.textContent = `${index + 1} / ${questions.length}`;
    correctEl.textContent = String(correctCount);
  }

  function setFeedback(message, type = "neutral") {
    feedbackEl.textContent = message;
    feedbackEl.dataset.state = type;
  }

  function renderQuestion() {
    const current = questions[index];
    selected = null;
    questionEl.textContent = current.question;
    optionsEl.innerHTML = "";
    current.options.forEach((option, optionIndex) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "riddle-option";
      btn.textContent = option.text;
      btn.addEventListener("click", () => {
        if (finished) return;
        selected = optionIndex;
        optionsEl.querySelectorAll(".riddle-option").forEach((node) => {
          node.classList.remove("is-selected");
        });
        btn.classList.add("is-selected");
      });
      optionsEl.appendChild(btn);
    });
    updateHeader();
    setFeedback("Selecciona la mejor respuesta y pulsa Siguiente.", "neutral");
  }

  function scoreMessage(score) {
    if (score >= 90) return "¡Excelente! 🏆 Uso ejemplar de la IA";
    if (score >= 50) return "Vas bien 👍 pero aun puedes mejorar tu uso de la IA";
    return "Puedes mejorar 💡 La IA es una herramienta poderosa si se usa correctamente. ¡Sigue intentandolo!";
  }

  function applyResultTheme(score) {
    resultPanel.classList.remove("is-high", "is-medium", "is-low", "show");
    if (score >= 90) {
      resultPanel.classList.add("is-high");
      launchConfetti(moduleEl);
    } else if (score >= 50) {
      resultPanel.classList.add("is-medium");
    } else {
      resultPanel.classList.add("is-low");
    }
    requestAnimationFrame(() => resultPanel.classList.add("show"));
  }

  function ensureResultActions() {
    if (!resultPanel.querySelector(".result-sparkles")) {
      const sparkle = document.createElement("div");
      sparkle.className = "result-sparkles";
      sparkle.setAttribute("aria-hidden", "true");
      resultPanel.appendChild(sparkle);
    }
    if (resultPanel.querySelector(".result-actions")) return;
    const actions = document.createElement("div");
    actions.className = "result-actions";
    actions.innerHTML = `
      <button type="button" class="btn btn-primary btn-glow game-btn" id="ac-try-again">Volver a intentar</button>
      <a href="juegos.html" class="btn btn-primary btn-glow game-btn">Ir a juegos</a>
    `;
    resultPanel.appendChild(actions);
    const retry = actions.querySelector("#ac-try-again");
    retry.addEventListener("click", reset);
  }

  function finish() {
    finished = true;
    const score = Math.round((correctCount / questions.length) * 100);
    resultPanel.hidden = false;
    ensureResultActions();
    scoreFinalEl.textContent = `${score} / 100`;
    messageEl.textContent = scoreMessage(score);
    applyResultTheme(score);
    setFeedback("Juego finalizado. Puedes reiniciar para intentarlo de nuevo.", "success");
  }

  function nextStep() {
    if (finished) return;
    if (selected === null) {
      setFeedback("Debes elegir una opcion antes de continuar.", "error");
      return;
    }

    if (questions[index].options[selected].isCorrect) {
      correctCount += 1;
    }

    if (index === questions.length - 1) {
      updateHeader();
      finish();
      return;
    }

    index += 1;
    renderQuestion();
  }

  function reset() {
    prepareQuestions();
    index = 0;
    selected = null;
    correctCount = 0;
    finished = false;
    resultPanel.hidden = true;
    resultPanel.classList.remove("is-high", "is-medium", "is-low", "show");
    renderQuestion();
  }

  nextBtn.addEventListener("click", nextStep);
  resetBtn.addEventListener("click", reset);
  reset();
})();
