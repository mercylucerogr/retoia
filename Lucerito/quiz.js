(() => {
  const questionEl = document.getElementById("quiz-question");
  if (!questionEl) return;

  const counterEl = document.getElementById("quiz-counter");
  const scoreEl = document.getElementById("quiz-score");
  const progressBarEl = document.getElementById("quiz-progress-bar");
  const optionsEl = document.getElementById("quiz-options");
  const feedbackEl = document.getElementById("quiz-feedback");
  const prevBtn = document.getElementById("quiz-prev");
  const nextBtn = document.getElementById("quiz-next");
  const submitBtn = document.getElementById("quiz-submit");
  const resetBtn = document.getElementById("quiz-reset");
  const resultPanel = document.getElementById("quiz-result");
  const finalScoreEl = document.getElementById("quiz-final-score");
  const finalMessageEl = document.getElementById("quiz-final-message");
  const moduleEl = document.getElementById("quiz-module");
  finalScoreEl.classList.add("result-score");
  finalMessageEl.classList.add("result-message");

  const questions = [
    {
      question: "¿Cual es un uso responsable de IA en un trabajo universitario?",
      options: [
        "Copiar todo el resultado generado sin lectura.",
        "Usar IA para aclarar conceptos y luego redactar con criterio propio.",
        "Pedir a la IA que responda examenes sin supervision.",
        "Evitar cualquier verificacion de fuentes."
      ],
      correct: 1
    },
    {
      question: "Si una universidad exige transparencia, lo correcto es:",
      options: [
        "Ocultar que se utilizo IA para evitar problemas.",
        "Mencionar cuando y como se uso la IA en el proceso.",
        "Decir que lo hizo un companero.",
        "Eliminar referencias para que se vea original."
      ],
      correct: 1
    },
    {
      question: "¿Que accion protege mejor la integridad academica?",
      options: [
        "Confiar en toda salida de IA sin comprobar.",
        "Combinar IA con lectura critica y fuentes verificadas.",
        "Entregar el primer borrador generado por IA.",
        "Usar IA para suplantar evaluaciones."
      ],
      correct: 1
    },
    {
      question: "¿Que describe mejor el aprendizaje activo con IA?",
      options: [
        "Delegar razonamiento y memoria completamente.",
        "Pedir resumenes y no volver al material original.",
        "Usar IA para practicar, preguntar y construir ideas propias.",
        "Memorizar respuestas de IA sin analizar."
      ],
      correct: 2
    },
    {
      question: "Ante un dato dudoso generado por IA, debes:",
      options: [
        "Publicarlo sin cambios porque suena convincente.",
        "Contrastar con fuentes confiables antes de usarlo.",
        "Compartirlo como definitivo en clase.",
        "Ignorar el problema de veracidad."
      ],
      correct: 1
    },
    {
      question: "¿Cual es una mala practica academica con IA?",
      options: [
        "Pedir ejemplos para entender una teoria.",
        "Solicitar ejercicios de practica con retroalimentacion.",
        "Presentar texto de IA como autoria propia total.",
        "Comparar argumentos generados con bibliografia."
      ],
      correct: 2
    },
    {
      question: "¿Que objetivo educativo es prioritario al usar IA?",
      options: [
        "Reducir esfuerzo cognitivo al minimo siempre.",
        "Aumentar comprension, autonomia y pensamiento critico.",
        "Acelerar entregas sin importar aprendizaje.",
        "Evitar discusiones academicas."
      ],
      correct: 1
    },
    {
      question: "¿Que representa la 'copia' en contexto de IA?",
      options: [
        "Tomar ideas y reformularlas con evidencia propia.",
        "Usar IA para traduccion y luego revisar.",
        "Entregar contenido sin entender ni modificar.",
        "Debatir salidas de IA con el equipo."
      ],
      correct: 2
    },
    {
      question: "Si un docente limita IA en una actividad, debes:",
      options: [
        "Respetar la consigna y usar solo los recursos permitidos.",
        "Usarla igual porque mejora la eficiencia.",
        "Pedir a otra persona que use IA por ti.",
        "Entregar un trabajo generado automaticamente."
      ],
      correct: 0
    },
    {
      question: "La mejor combinacion para un uso etico de IA es:",
      options: [
        "IA + criterio humano + verificabilidad + autoria responsable.",
        "IA + rapidez + cero revisiones.",
        "IA + anonimato + ocultamiento.",
        "IA + copia textual + entrega inmediata."
      ],
      correct: 0
    }
  ];

  let sessionQuestions = [];
  let currentIndex = 0;
  let answers = [];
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

  function buildSessionQuestions() {
    sessionQuestions = shuffle(
      questions.map((item) => {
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
    answers = new Array(sessionQuestions.length).fill(null);
  }

  function launchConfetti() {
    if (!confettiLayer) {
      confettiLayer = document.createElement("div");
      confettiLayer.className = "confetti-layer result-confetti";
      moduleEl.appendChild(confettiLayer);
    }
    confettiLayer.innerHTML = "";
    const colors = ["#38bdf8", "#a855f7", "#22c55e", "#fde047", "#f59e0b"];
    for (let i = 0; i < 110; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 0.25}s`;
      piece.style.animationDuration = `${2 + Math.random() * 1.4}s`;
      confettiLayer.appendChild(piece);
    }
    setTimeout(() => {
      if (confettiLayer) confettiLayer.innerHTML = "";
    }, 3000);
  }

  function computeScore() {
    let points = 0;
    answers.forEach((selected, idx) => {
      if (selected !== null && sessionQuestions[idx].options[selected].isCorrect) points += 10;
    });
    return points;
  }

  function feedbackMessage(score) {
    if (score >= 90) return "¡Excelente! 🏆 Uso ejemplar de la IA";
    if (score >= 50) return "Vas bien 👍 pero aun puedes mejorar tu uso de la IA";
    return "Puedes mejorar 💡 La IA es una herramienta poderosa si se usa correctamente. ¡Sigue intentandolo!";
  }

  function setFeedback(message, type = "neutral") {
    feedbackEl.textContent = message;
    feedbackEl.dataset.state = type;
  }

  function renderOptions() {
    optionsEl.innerHTML = "";
    const question = sessionQuestions[currentIndex];
    const isLocked = answers[currentIndex] !== null || finished;
    question.options.forEach((option, optionIndex) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option-btn";
      if (answers[currentIndex] === optionIndex) btn.classList.add("is-selected");
      if (isLocked) btn.disabled = true;
      btn.textContent = option.text;
      btn.addEventListener("click", () => {
        if (finished) return;
        if (answers[currentIndex] !== null) return;
        answers[currentIndex] = optionIndex;
        render();
      });
      optionsEl.appendChild(btn);
    });
  }

  function render() {
    const total = sessionQuestions.length;
    counterEl.textContent = `Pregunta ${currentIndex + 1} de ${total}`;
    questionEl.textContent = sessionQuestions[currentIndex].question;
    scoreEl.textContent = finished
      ? `Resultado: ${computeScore()} / 100`
      : `Progreso: ${currentIndex + 1} / ${total}`;
    progressBarEl.style.width = `${((currentIndex + 1) / total) * 100}%`;
    renderOptions();

    prevBtn.disabled = currentIndex === 0 || finished;
    nextBtn.disabled = currentIndex === total - 1 || finished;
    submitBtn.disabled = finished;
  }

  function goPrev() {
    if (currentIndex > 0) {
      currentIndex -= 1;
      render();
      setFeedback("Modo evaluacion: sin correccion inmediata.", "neutral");
    }
  }

  function goNext() {
    if (currentIndex < sessionQuestions.length - 1) {
      currentIndex += 1;
      render();
      setFeedback("Continua con la siguiente pregunta.", "neutral");
    }
  }

  function applyResultTheme(score) {
    resultPanel.classList.remove("is-high", "is-medium", "is-low", "show");
    if (score >= 90) {
      resultPanel.classList.add("is-high");
      launchConfetti();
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
      <button type="button" class="btn btn-primary btn-glow game-btn" id="quiz-try-again">Volver a intentar</button>
      <a href="juegos.html" class="btn btn-primary btn-glow game-btn">Ir a juegos</a>
    `;
    resultPanel.appendChild(actions);
    const retry = actions.querySelector("#quiz-try-again");
    retry.addEventListener("click", resetQuiz);
  }

  function submitQuiz() {
    if (finished) return;
    const unanswered = answers.some((item) => item === null);
    if (unanswered) {
      setFeedback("Aun hay preguntas sin responder. Completa todas para finalizar.", "error");
      return;
    }

    finished = true;
    const finalScore = computeScore();
    scoreEl.textContent = `Resultado: ${finalScore} / 100`;
    resultPanel.hidden = false;
    ensureResultActions();
    finalScoreEl.textContent = `${finalScore} / 100`;
    finalMessageEl.textContent = feedbackMessage(finalScore);
    applyResultTheme(finalScore);
    setFeedback("Quiz completado. Revisa tu retroalimentacion final.", "success");
    render();
  }

  function resetQuiz() {
    currentIndex = 0;
    buildSessionQuestions();
    finished = false;
    resultPanel.hidden = true;
    resultPanel.classList.remove("is-high", "is-medium", "is-low", "show");
    if (confettiLayer) confettiLayer.innerHTML = "";
    setFeedback("Responde cada pregunta. No hay correccion inmediata.", "neutral");
    render();
  }

  prevBtn.addEventListener("click", goPrev);
  nextBtn.addEventListener("click", goNext);
  submitBtn.addEventListener("click", submitQuiz);
  resetBtn.addEventListener("click", resetQuiz);
  resetQuiz();
})();
