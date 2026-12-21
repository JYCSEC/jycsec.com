(() => {
  const study = document.getElementById("study");
  const { start, end, duration } = study.dataset;
  const board = study.querySelector(".board");
  const turn = study.querySelector(".turn strong");
  const status = study.querySelector("[role=status]");
  const replay = study.querySelector("#replay");
  const cells = [...board.children];
  const pieces = new Map(cells.map(cell => [cell, cell.querySelector("svg")]));
  const queenSquare = cells.find(cell => cell.value === end);
  const queen = pieces.get(queenSquare);
  const knights = cells.filter(cell => cell.hasAttribute("aria-pressed"));
  let selected;

  function origin(cell) {
    const from = knights.find(knight => knight.value === cell.dataset.from);
    return !selected || selected === from ? from : null;
  }

  function label(cell, from) {
    const name = cell.querySelector("svg")?.dataset.piece || "empty";
    const target = from ? `, legal destination from ${from.value}` : "";
    cell.classList.toggle("legal", Boolean(from));
    cell.setAttribute("aria-label", `${cell.value}, ${name}${target}`);
  }

  function select(knight) {
    selected = knight;
    for (const cell of cells) {
      if (knights.includes(cell)) cell.setAttribute("aria-pressed", !knight || cell === knight);
      label(cell, origin(cell));
    }
    status.textContent = knight
      ? `${knight.value} selected. Select it again to show both knights.`
      : "Choose a marked square to move either knight.";
  }

  function reset() {
    board.setAttribute("aria-label", "Chessboard. Use arrow keys to move and Enter or Space to select.");
    for (const [cell, piece] of pieces) {
      if (piece) cell.append(piece);
      cell.disabled = false;
      cell.tabIndex = cell.value === queenSquare.dataset.from ? 0 : -1;
      cell.classList.toggle("last", cell.value === start || cell.value === end);
    }
    select(null);
    turn.textContent = "White to move";
    replay.hidden = false;
    replay.textContent = `\u21ba Q${start} \u2192 ${end}`;
    replay.setAttribute("aria-label", `Replay Black's queen move from ${start} to ${end}`);
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const files = start.charCodeAt(0) - end.charCodeAt(0);
      queen.animate([{ transform: `translateX(${files * 100}%)` }, { transform: "none" }],
        { duration: Number(duration), easing: "ease-out" });
    }
  }

  function play(cell) {
    const to = cell.value;
    if (knights.includes(cell)) {
      select(selected === cell ? null : cell);
      return;
    }
    const from = origin(cell);
    if (!from) {
      status.textContent = selected
        ? `The ${selected.value} knight cannot move to ${to}. Choose a marked square.`
        : `Neither knight can move to ${to}. Choose a marked square.`;
      return;
    }

    if (cell === queenSquare) queen.remove();
    cell.append(pieces.get(from));
    for (const square of cells) {
      square.classList.toggle("last", square === from || square === cell);
      square.removeAttribute("aria-pressed");
      square.disabled = true;
      label(square);
    }
    turn.textContent = cell.dataset.result || `N${to} \u00b7 Black to move`;
    status.textContent = cell.dataset.explanation || "Legal move. Black can still reply.";
    board.setAttribute("aria-label", `Position after ${turn.textContent}`);
    replay.textContent = "Try again";
    replay.removeAttribute("aria-label");
    replay.focus({ preventScroll: true });
  }

  board.setAttribute("role", "group");
  for (const cell of cells) {
    cell.addEventListener("click", () => play(cell));
    cell.addEventListener("focus", () => {
      for (const square of cells) square.tabIndex = square === cell ? 0 : -1;
    });
  }
  board.addEventListener("keydown", event => {
    const i = cells.indexOf(event.target);
    const step = { ArrowLeft: i % 8 ? -1 : 0, ArrowRight: i % 8 === 7 ? 0 : 1, ArrowUp: -8, ArrowDown: 8 }[event.key];
    if (step === undefined) return;
    event.preventDefault();
    cells[i + step]?.focus();
  });
  replay.addEventListener("click", () => {
    reset();
    board.querySelector('[tabindex="0"]').focus({ preventScroll: true });
  });
  reset();
})();
