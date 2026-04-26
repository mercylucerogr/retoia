(() => {
  const board = document.getElementById("memorama-board");
  if (!board) return;

  const scoreEl = document.getElementById("mem-score");
  const attemptsEl = document.getElementById("mem-attempts");
  const pairsEl = document.getElementById("mem-pairs");
  const feedbackEl = document.getElementById("mem-feedback");
  const resetBtn = document.getElementById("mem-reset");
  const confettiLayer = document.getElementById("mem-confetti");
  const moduleEl = document.getElementById("memorama-module");

  const pairData = [
    {
      id: "citar",
      a: "Concepto: Transparencia academica",
      b: "Definicion: Indicar cuando una IA apoyo tu trabajo."
    },
    {
      id: "verificar",
      a: "Concepto: Verificacion de fuentes",
      b: "Definicion: Contrastar datos de IA con fuentes confiables."
    },
    {
      id: "autor",
      a: "Concepto: Autoría intelectual",
      b: "Definicion: Tu aporte personal debe ser el nucleo del producto."
    },
    {
      id: "prompts",
      a: "Buena practica: Usar prompts para comprender",
      b: "Ejemplo: Pedir explicacion paso a paso antes de resolver."
    },
    {
      id: "revision",
      a: "Buena practica: Revisar salidas",
      b: "Ejemplo: Corregir sesgos, errores y tono del texto generado."
    },
    {
      id: "plan",
      a: "Buena practica: Planificar con IA",
      b: "Ejemplo: Crear esquema y luego redactar con ideas propias."
    },
    {
      id: "copiar",
      a: "Mala practica: Copiar y pegar",
      b: "Correccion: Reescribir con comprension y analisis personal."
    },
    {
      id: "falsear",
      a: "Mala practica: Fingir autoria total",
      b: "Correccion: Declarar apoyo de IA segun normas del curso."
    },
    {
      id: "dependencia",
      a: "Mala practica: Dependencia absoluta",
      b: "Correccion: Usar IA como apoyo, no como sustituto mental."
    },
    {
      id: "privacidad",
      a: "Concepto: Cuidado de datos",
      b: "Definicion: No subir informacion sensible o personal a modelos."
    },
    {
      id: "aprendizaje",
      a: "Concepto: Aprendizaje activo",
      b: "Definicion: Comprender, practicar y transferir conocimientos."
    },
    {
      id: "retro",
      a: "Concepto: Retroalimentacion formativa",
      b: "Definicion: Usar errores para mejorar criterio y desempeno."
    }
  ];

  let firstCard = null;
  let secondCard = null;
  let lockBoard = false;
  let score = 0;
  let attempts = 0;
  let matchedPairs = 0;
  let resultPanel = null;

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  function createDeck() {
    const cards = [];
    pairData.forEach((item) => {
      cards.push({ pairId: item.id, text: item.a });
      cards.push({ pairId: item.id, text: item.b });
    });
    return shuffle(cards);
  }

  function updateMetrics() {
    scoreEl.textContent = String(score);
    attemptsEl.textContent = String(attempts);
    pairsEl.textContent = `${matchedPairs} / 12`;
  }

  function setFeedback(message, type = "neutral") {
    feedbackEl.textContent = message;
    feedbackEl.dataset.state = type;
  }

  function getLevel(scorePercent) {
    if (scorePercent >= 90) return "high";
    if (scorePercent >= 50) return "medium";
    return "low";
  }

  function getMessage(level) {
    if (level === "high") return "¡Excelente! 🏆 Uso ejemplar de la IA";
    if (level === "medium") return "Vas bien 👍 pero aun puedes mejorar tu uso de la IA";
    return "Puedes mejorar 💡 La IA es una herramienta poderosa si se usa correctamente. ¡Sigue intentandolo!";
  }

  function ensureResultPanel() {
    if (resultPanel) return resultPanel;
    resultPanel = document.createElement("section");
    resultPanel.className = "result-panel game-result";
    resultPanel.hidden = true;
    resultPanel.innerHTML = `
      <div class="result-main">
        <p class="result-kicker">Resultado final</p>
        <p class="result-score" id="mem-score-final">0 / 100</p>
        <p class="result-message" id="mem-message-final"></p>
      </div>
      <div class="result-actions">
        <button type="button" class="btn btn-primary btn-glow game-btn" id="mem-try-again">Volver a intentar</button>
        <a href="juegos.html" class="btn btn-primary btn-glow game-btn">Ir a juegos</a>
      </div>
      <div class="result-sparkles" aria-hidden="true"></div>
    `;
    moduleEl.appendChild(resultPanel);

    const retryBtn = resultPanel.querySelector("#mem-try-again");
    retryBtn.addEventListener("click", resetGame);
    return resultPanel;
  }

  function showResultPanel(scorePercent, message, level) {
    const panel = ensureResultPanel();
    const scoreNode = panel.querySelector("#mem-score-final");
    const msgNode = panel.querySelector("#mem-message-final");
    scoreNode.textContent = `${scorePercent} / 100`;
    msgNode.textContent = message;
    panel.classList.remove("is-high", "is-medium", "is-low", "show");
    panel.classList.add(`is-${level}`);
    panel.hidden = false;
    requestAnimationFrame(() => panel.classList.add("show"));
  }

  function hideResultPanel() {
    if (!resultPanel) return;
    resultPanel.hidden = true;
    resultPanel.classList.remove("show", "is-high", "is-medium", "is-low");
  }

  function checkMatch() {
    if (!firstCard || !secondCard) return;
    const isMatch = firstCard.dataset.pairId === secondCard.dataset.pairId;
    attempts += 1;

    if (isMatch) {
      score += 5;
      matchedPairs += 1;
      firstCard.classList.add("is-matched");
      secondCard.classList.add("is-matched");
      firstCard = null;
      secondCard = null;
      lockBoard = false;
      setFeedback("Excelente: encontraste una pareja correcta.", "success");
      updateMetrics();
      if (matchedPairs === 12) finishGame();
      return;
    }

    score -= 1;
    setFeedback("No coincide. Analiza y vuelve a intentarlo.", "error");
    updateMetrics();
    setTimeout(() => {
      firstCard.classList.remove("is-flipped");
      secondCard.classList.remove("is-flipped");
      firstCard = null;
      secondCard = null;
      lockBoard = false;
    }, 850);
  }

  function onCardClick(card) {
    if (lockBoard) return;
    if (card === firstCard) return;
    if (card.classList.contains("is-matched")) return;

    card.classList.add("is-flipped");
    if (!firstCard) {
      firstCard = card;
      return;
    }

    secondCard = card;
    lockBoard = true;
    checkMatch();
  }

  function launchConfetti() {
    confettiLayer.innerHTML = "";
    const colors = ["#38bdf8", "#a855f7", "#22c55e", "#fde047", "#e2e8f0"];
    for (let i = 0; i < 120; i += 1) {
      const piece = document.createElement("span");
      piece.className = "confetti-piece";
      piece.style.left = `${Math.random() * 100}%`;
      piece.style.background = colors[Math.floor(Math.random() * colors.length)];
      piece.style.animationDelay = `${Math.random() * 0.4}s`;
      piece.style.animationDuration = `${2 + Math.random() * 1.8}s`;
      piece.style.transform = `rotate(${Math.random() * 360}deg)`;
      confettiLayer.appendChild(piece);
    }
    setTimeout(() => {
      confettiLayer.innerHTML = "";
    }, 3000);
  }

  function finishGame() {
    const scorePercent = Math.max(0, Math.min(100, Math.round((score / 60) * 100)));
    const level = getLevel(scorePercent);
    const message = getMessage(level);
    setFeedback(`Completado. Puntaje final normalizado: ${scorePercent} / 100.`, "success");
    showResultPanel(scorePercent, message, level);
    if (level === "high") launchConfetti();
  }

  function renderBoard() {
    board.innerHTML = "";
    const deck = createDeck();
    deck.forEach((entry, index) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "mem-card";
      card.dataset.pairId = entry.pairId;
      card.dataset.index = String(index);
      card.setAttribute("aria-label", "Carta de memorama");
      card.innerHTML = `
        <span class="mem-card-inner">
          <span class="mem-card-front">IA</span>
          <span class="mem-card-back">${entry.text}</span>
        </span>
      `;
      card.addEventListener("click", () => onCardClick(card));
      board.appendChild(card);
    });
  }

  function resetGame() {
    firstCard = null;
    secondCard = null;
    lockBoard = false;
    score = 0;
    attempts = 0;
    matchedPairs = 0;
    hideResultPanel();
    confettiLayer.innerHTML = "";
    updateMetrics();
    setFeedback("Juego reiniciado. Encuentra las 12 parejas.", "neutral");
    renderBoard();
  }

  resetBtn.addEventListener("click", resetGame);
  resetGame();
})();
