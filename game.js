const SUPABASE_URL = "https://jbkshkhvyzosfxkverwt.supabase.co";
const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_PmrkzDfPBZCQPCF_ADf3Bw_EUsuOnhy";
const mafiaSupabase = window.supabase
  ? window.supabase.createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
  : null;

const els = {
  homeView: document.querySelector("#homeView"),
  gameView: document.querySelector("#gameView"),
  connectionStatus: document.querySelector("#connectionStatus"),
  hostName: document.querySelector("#hostName"),
  playerName: document.querySelector("#playerName"),
  roomCode: document.querySelector("#roomCode"),
  createRoomButton: document.querySelector("#createRoomButton"),
  joinRoomButton: document.querySelector("#joinRoomButton"),
  homeError: document.querySelector("#homeError"),
  roomCodeLabel: document.querySelector("#roomCodeLabel"),
  copyCodeButton: document.querySelector("#copyCodeButton"),
  leaveRoomButton: document.querySelector("#leaveRoomButton"),
  gameLayout: document.querySelector(".game-layout"),
  playersPanel: document.querySelector("#playersPanel"),
  playerCount: document.querySelector("#playerCount"),
  togglePlayersButton: document.querySelector("#togglePlayersButton"),
  playersList: document.querySelector("#playersList"),
  lobbyPanel: document.querySelector("#lobbyPanel"),
  lobbyHint: document.querySelector("#lobbyHint"),
  startGameButton: document.querySelector("#startGameButton"),
  activePanel: document.querySelector("#activePanel"),
  phaseKicker: document.querySelector("#phaseKicker"),
  phaseTitle: document.querySelector("#phaseTitle"),
  roundBadge: document.querySelector("#roundBadge"),
  phaseTimer: document.querySelector("#phaseTimer"),
  roleCard: document.querySelector("#roleCard"),
  roleName: document.querySelector("#roleName"),
  roleHint: document.querySelector("#roleHint"),
  actionTitle: document.querySelector("#actionTitle"),
  actionTargets: document.querySelector("#actionTargets"),
  confirmActionButton: document.querySelector("#confirmActionButton"),
  hostNextButton: document.querySelector("#hostNextButton"),
  gameLog: document.querySelector("#gameLog"),
  endedPanel: document.querySelector("#endedPanel"),
  winnerTitle: document.querySelector("#winnerTitle"),
  winnerText: document.querySelector("#winnerText"),
  playAgainButton: document.querySelector("#playAgainButton")
};

const legacyPlayerId = localStorage.getItem("mafia_player_id");
let playerId = sessionStorage.getItem("mafia_player_id");
if (!playerId) {
  playerId = crypto.randomUUID();
  sessionStorage.setItem("mafia_player_id", playerId);
}

let playerName = localStorage.getItem("mafia_player_name") || "";
let currentRoomCode = null;
let roomChannel = null;
let roomState = null;
let roomPollTimer = null;
let lastRenderedVersion = null;
let phaseAdvancePending = false;
let pendingTargetId = null;
let pendingActionKey = null;

const PHASE_SECONDS = { mafia: 25, doctor: 20, day: 45 };

function setConnection(status, text) {
  els.connectionStatus.className = `connection ${status}`;
  els.connectionStatus.innerHTML = `<span></span> ${text}`;
}

function randomCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let code = "";
  const bytes = crypto.getRandomValues(new Uint8Array(5));
  for (const byte of bytes) code += chars[byte % chars.length];
  return code;
}

function makePlayer(name) {
  return { id: playerId, name: name.trim().slice(0, 16), alive: true, role: null };
}

async function fetchRoom(code) {
  if (!mafiaSupabase) throw new Error("Библиотека Supabase не загрузилась");
  const { data, error } = await mafiaSupabase
    .from("mafia_rooms")
    .select("state")
    .eq("code", code)
    .maybeSingle();
  if (error) throw error;
  return data ? data.state : null;
}

async function saveRoom(state) {
  if (!mafiaSupabase) throw new Error("Библиотека Supabase не загрузилась");
  state.updatedAt = Date.now();
  state.version = (state.version || 0) + 1;
  const { error } = await mafiaSupabase.from("mafia_rooms").update({ state }).eq("code", state.code);
  if (error) throw error;
  roomState = state;
  lastRenderedVersion = state.version;
}

function subscribeRoom(code) {
  if (!mafiaSupabase) {
    setConnection("offline", "Supabase не загрузился");
    return;
  }
  if (roomChannel) mafiaSupabase.removeChannel(roomChannel);
  if (roomPollTimer) clearInterval(roomPollTimer);
  roomChannel = mafiaSupabase.channel(`mafia-room-${code}`)
    .on("postgres_changes", {
      event: "*",
      schema: "public",
      table: "mafia_rooms",
      filter: `code=eq.${code}`
    }, async () => {
      try {
        const freshState = await fetchRoom(code);
        if (freshState && freshState.version !== lastRenderedVersion) {
          roomState = freshState;
          render();
          advanceWhenComplete();
        }
      } catch (error) {
        console.error(error);
      }
    })
    .subscribe((status) => {
      if (status === "SUBSCRIBED") setConnection("online", "Подключено");
      if (status === "CHANNEL_ERROR") setConnection("offline", "Ошибка связи");
    });

  roomPollTimer = setInterval(async () => {
    if (!currentRoomCode) return;
    try {
      const freshState = await fetchRoom(currentRoomCode);
      if (freshState && freshState.version !== lastRenderedVersion) {
        roomState = freshState;
        render();
        advanceWhenComplete();
      }
    } catch (error) {
      console.error(error);
    }
  }, 5000);
}

async function createRoom() {
  const name = els.hostName.value.trim();
  if (!name) return showHomeError("Введите своё имя");

  playerName = name;
  localStorage.setItem("mafia_player_name", name);
  els.createRoomButton.disabled = true;

  try {
    let code = randomCode();
    let state = {
      code,
      hostId: playerId,
      phase: "lobby",
      phaseStep: null,
      doctorSubmitted: false,
      round: 0,
      players: [makePlayer(name)],
      nightActions: {},
      votes: {},
      log: ["Комната создана"],
      winner: null,
      version: 1,
      updatedAt: Date.now()
    };

    let created = false;
    for (let i = 0; i < 5; i++) {
      const { error } = await mafiaSupabase.from("mafia_rooms").insert({ code, state });
      if (!error) {
        created = true;
        break;
      }
      code = randomCode();
      state.code = code;
    }
    if (!created) throw new Error("Не удалось создать уникальный код комнаты");
    await enterRoom(code);
  } catch (error) {
    showHomeError(error.message || "Не удалось создать комнату");
  } finally {
    els.createRoomButton.disabled = false;
  }
}

async function joinRoom() {
  const name = els.playerName.value.trim();
  const code = els.roomCode.value.trim().toUpperCase();
  if (!name) return showHomeError("Введите своё имя");
  if (!/^[A-Z0-9]{5}$/.test(code)) return showHomeError("Код должен состоять из 5 символов");

  playerName = name;
  localStorage.setItem("mafia_player_name", name);
  els.joinRoomButton.disabled = true;

  try {
    let state = await fetchRoom(code);
    if (!state) return showHomeError("Комната не найдена");
    if (state.phase !== "lobby") return showHomeError("Игра уже началась");
    if (state.players.length >= 12) return showHomeError("В комнате нет места");

    const existing = state.players.find((player) => player.id === playerId);
    if (!existing) {
      const legacyHost = state.players.find((player) =>
        player.id === legacyPlayerId && state.hostId === legacyPlayerId
      );
      if (legacyHost) {
        legacyHost.id = playerId;
        legacyHost.name = name;
        state.hostId = playerId;
        state.log.push(`${name} вернулся в комнату`);
      } else {
        state.players.push(makePlayer(name));
        state.log.push(`${name} вошёл в комнату`);
      }
      await saveRoom(state);
    }

    let verified = await fetchRoom(code);
    for (let attempt = 0; attempt < 5 && (!verified || !verified.players.some((player) => player.id === playerId)); attempt++) {
      state = await fetchRoom(code);
      if (!state) break;
      if (!state.players.some((player) => player.id === playerId)) {
        state.players.push(makePlayer(name));
        state.log.push(`${name} вошёл в комнату`);
        await saveRoom(state);
      }
      await new Promise((resolve) => setTimeout(resolve, 300));
      verified = await fetchRoom(code);
    }

    if (!verified?.players.some((player) => player.id === playerId)) {
      throw new Error("Игрок не сохранён в комнате. Проверьте политики UPDATE для mafia_rooms.");
    }
    await enterRoom(code);
  } catch (error) {
    showHomeError(error.message || "Не удалось войти в комнату");
  } finally {
    els.joinRoomButton.disabled = false;
  }
}

async function enterRoom(code) {
  currentRoomCode = code;
  roomState = await fetchRoom(code);
  if (!roomState) throw new Error("Комната недоступна");
  els.roomCodeLabel.textContent = code;
  els.homeView.classList.remove("active");
  els.gameView.classList.add("active");
  subscribeRoom(code);
  render();
}

function showHomeError(text) {
  els.homeError.textContent = text;
}

async function leaveRoom() {
  if (roomPollTimer) {
    clearInterval(roomPollTimer);
    roomPollTimer = null;
  }
  if (roomChannel) {
    await mafiaSupabase.removeChannel(roomChannel);
    roomChannel = null;
  }
  if (roomState && roomState.phase === "lobby") {
    try {
      const state = await fetchRoom(currentRoomCode);
      if (state) {
        state.players = state.players.filter((player) => player.id !== playerId);
        state.log.push(`${playerName} вышел из комнаты`);
        if (state.hostId === playerId) state.hostId = state.players[0]?.id || null;
        await saveRoom(state);
      }
    } catch (error) {
      console.error(error);
    }
  }
  currentRoomCode = null;
  roomState = null;
  els.gameView.classList.remove("active");
  els.homeView.classList.add("active");
  setConnection(mafiaSupabase ? "online" : "offline", mafiaSupabase ? "Подключено" : "Ошибка загрузки Supabase");
}

async function startGame() {
  if (!roomState || roomState.hostId !== playerId) return;
  if (roomState.players.length < 4) return;

  const state = await fetchRoom(currentRoomCode);
  state.phase = "night";
  state.phaseStep = "mafia";
  state.phaseEndsAt = Date.now() + PHASE_SECONDS.mafia * 1000;
  state.round = 1;
  state.nightActions = {};
  state.doctorTarget = null;
  state.doctorSubmitted = false;
  state.votes = {};
  state.winner = null;

  const mafiaCount = Math.max(1, Math.floor(state.players.length / 3));
  const doctorIndex = mafiaCount;
  const shuffled = state.players.map((player) => ({ ...player })).sort(() => Math.random() - 0.5);
  shuffled.forEach((player, index) => {
    player.role = index < mafiaCount ? "mafia" : index === doctorIndex ? "doctor" : "civilian";
    player.alive = true;
  });

  const roleById = new Map(shuffled.map((player) => [player.id, player]));
  state.players = state.players.map((player) => roleById.get(player.id));
  state.log = [`Раунд ${state.round}: наступила ночь`];
  await saveRoom(state);
  roomState = state;
  render();
}

function getMe() {
  return roomState?.players.find((player) => player.id === playerId);
}

function isHost() {
  return roomState?.hostId === playerId;
}

function countMafia(players) {
  return players.filter((player) => player.alive && player.role === "mafia").length;
}

function countCivilians(players) {
  return players.filter((player) => player.alive && player.role !== "mafia").length;
}

function checkWinner(state) {
  const mafia = countMafia(state.players);
  const civilians = countCivilians(state.players);
  if (mafia === 0) {
    state.phase = "ended";
    state.winner = "civilians";
  } else if (mafia >= civilians) {
    state.phase = "ended";
    state.winner = "mafia";
  }
}

function mostVoted(votes, eligibleVoterIds, eligibleTargetIds = eligibleVoterIds) {
  const counts = {};
  Object.entries(votes).forEach(([voterId, targetId]) => {
    if (!eligibleVoterIds.includes(voterId) || !eligibleTargetIds.includes(targetId)) return;
    counts[targetId] = (counts[targetId] || 0) + 1;
  });
  let bestId = null;
  let bestCount = 0;
  let tie = false;
  Object.entries(counts).forEach(([id, count]) => {
    if (count > bestCount) {
      bestId = id;
      bestCount = count;
      tie = false;
    } else if (count === bestCount) {
      tie = true;
    }
  });
  return tie ? null : bestId;
}

function getActionKey(state = roomState) {
  return `${state?.code}:${state?.phase}:${state?.phaseStep || ""}:${state?.round}`;
}

function selectTarget(targetId) {
  pendingTargetId = targetId;
  pendingActionKey = getActionKey();
  renderTargets(getMe());
}

function isActionComplete(state) {
  if (state.phase === "night" && state.phaseStep === "mafia") {
    const mafiaIds = state.players
      .filter((player) => player.alive && player.role === "mafia")
      .map((player) => player.id);
    return mafiaIds.every((id) => Object.prototype.hasOwnProperty.call(state.nightActions || {}, id));
  }
  if (state.phase === "night" && state.phaseStep === "doctor") {
    const doctorAlive = state.players.some((player) => player.alive && player.role === "doctor");
    return !doctorAlive || state.doctorSubmitted === true;
  }
  if (state.phase === "day") {
    const aliveIds = state.players.filter((player) => player.alive).map((player) => player.id);
    return aliveIds.every((id) => Object.prototype.hasOwnProperty.call(state.votes || {}, id));
  }
  return false;
}

function advanceWhenComplete() {
  if (isHost() && roomState && isActionComplete(roomState)) hostNextPhase();
}

async function confirmAction() {
  if (!currentRoomCode || !roomState || pendingActionKey !== getActionKey() || !pendingTargetId) return;
  els.confirmActionButton.disabled = true;
  const targetId = pendingTargetId;
  try {
    const state = await fetchRoom(currentRoomCode);
    const me = state?.players.find((player) => player.id === playerId);
    if (!state || !me?.alive || state.phase !== roomState.phase ||
        state.phaseStep !== roomState.phaseStep ||
        (state.phaseEndsAt && state.phaseEndsAt <= Date.now())) {
      roomState = state || roomState;
      pendingTargetId = null;
      pendingActionKey = null;
      render();
      return;
    }

    if (state.phase === "night" && state.phaseStep === "mafia" && me.role === "mafia") {
      state.nightActions[playerId] = targetId;
    } else if (state.phase === "night" && state.phaseStep === "doctor" && me.role === "doctor") {
      state.doctorTarget = targetId;
      state.doctorSubmitted = true;
    } else if (state.phase === "day") {
      state.votes[playerId] = targetId;
    } else {
      return;
    }

    await saveRoom(state);
    pendingTargetId = null;
    pendingActionKey = null;
    render();
    advanceWhenComplete();
  } catch (error) {
    console.error(error);
    els.actionTitle.textContent = "Не удалось сохранить выбор. Попробуйте ещё раз.";
    els.confirmActionButton.disabled = false;
  }
}

async function hostNextPhase() {
  if (!isHost() || phaseAdvancePending) return;
  phaseAdvancePending = true;
  try {
  const state = await fetchRoom(currentRoomCode);

  if (state.phase === "night") {
    if (state.phaseStep === "mafia") {
      state.phaseStep = "doctor";
      state.phaseEndsAt = Date.now() + PHASE_SECONDS.doctor * 1000;
      state.doctorSubmitted = false;
      state.log.push("Мафия сделала выбор. Доктор, выберите, кого спасти.");
    } else {
    const eligible = state.players
      .filter((player) => player.alive && player.role === "mafia")
      .map((player) => player.id);
    const targets = state.players
      .filter((player) => player.alive && player.role !== "mafia")
      .map((player) => player.id);
    const victimId = mostVoted(state.nightActions, eligible, targets);
    if (victimId) {
      const victim = state.players.find((player) => player.id === victimId);
      if (victim && victimId !== state.doctorTarget) {
        victim.alive = false;
        state.log.push(`${victim.name} был убит ночью`);
      } else if (victim) {
        state.log.push("Доктор спас выбранного мафией игрока");
      }
    } else {
      state.log.push("Ночь прошла спокойно");
    }
    checkWinner(state);
    if (state.phase !== "ended") {
      state.phase = "day";
      state.phaseStep = null;
      state.phaseEndsAt = Date.now() + PHASE_SECONDS.day * 1000;
      state.votes = {};
      state.log.push(`Наступил день ${state.round}`);
    }
    }
  } else if (state.phase === "day") {
    const eligible = state.players.filter((player) => player.alive).map((player) => player.id);
    const eliminatedId = mostVoted(state.votes, eligible);
    if (eliminatedId) {
      const eliminated = state.players.find((player) => player.id === eliminatedId);
      if (eliminated) {
        eliminated.alive = false;
        state.log.push(`${eliminated.name} был осуждён`);
      }
    } else {
      state.log.push("Город не выбрал кандидата");
    }
    checkWinner(state);
    if (state.phase !== "ended") {
      state.phase = "night";
      state.phaseStep = "mafia";
      state.phaseEndsAt = Date.now() + PHASE_SECONDS.mafia * 1000;
      state.round += 1;
      state.nightActions = {};
      state.doctorTarget = null;
      state.doctorSubmitted = false;
      state.votes = {};
      state.log.push(`Раунд ${state.round}: наступила ночь`);
    }
  }
  await saveRoom(state);
  render();
  } catch (error) {
    console.error(error);
    setConnection("offline", "Не удалось обновить фазу");
  } finally {
    phaseAdvancePending = false;
  }
}

async function startLobby() {
  const state = await fetchRoom(currentRoomCode);
  state.phase = "lobby";
  state.phaseStep = null;
  state.phaseEndsAt = null;
  state.round = 0;
  state.winner = null;
  state.nightActions = {};
  state.doctorSubmitted = false;
  state.votes = {};
  state.players = state.players.map((player) => ({ ...player, alive: true, role: null }));
  state.log = ["Готовится новая партия"];
  await saveRoom(state);
  roomState = state;
  render();
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function renderPlayers() {
  els.playerCount.textContent = `${roomState.players.length}/12`;
  updatePlayersToggleLabel();
  els.playersList.innerHTML = roomState.players.map((player) => {
    const isYou = player.id === playerId;
    const initial = player.name.charAt(0).toUpperCase();
    const roleText = roomState.phase === "lobby"
      ? (player.id === roomState.hostId ? "Хост" : "В комнате")
      : (player.alive ? "Жив" : "Выбывший");
    return `
      <div class="player-row ${isYou ? "you" : ""} ${player.alive ? "" : "dead"}">
        <div class="avatar">${initial}</div>
        <div class="player-info">
          <strong>${escapeHtml(player.name)}${isYou ? " (вы)" : ""}</strong>
          <small>${roleText}</small>
        </div>
        ${roomState.phase !== "lobby" ? `<span class="player-status ${player.alive ? "" : "dead"}">${player.alive ? "●" : "×"}</span>` : ""}
      </div>`;
  }).join("");
}

function setPlayersCollapsed(collapsed) {
  els.playersPanel.hidden = collapsed;
  els.gameLayout.classList.toggle("players-hidden", collapsed);
  els.togglePlayersButton.setAttribute("aria-expanded", String(!collapsed));
  updatePlayersToggleLabel();
}

function updatePlayersToggleLabel() {
  const action = els.playersPanel.hidden ? "Показать" : "Скрыть";
  const arrow = els.playersPanel.hidden ? "⌄" : "⌃";
  els.togglePlayersButton.innerHTML = `${action} игроков · ${els.playerCount.textContent} <span aria-hidden="true">${arrow}</span>`;
}

function togglePlayersList() {
  const collapsed = !els.playersPanel.hidden;
  setPlayersCollapsed(collapsed);
  localStorage.setItem("mafia_players_collapsed", String(collapsed));
}

function renderRole(me) {
  if (!me || roomState.phase === "lobby") return;
  const mafia = me.role === "mafia";
  const doctor = me.role === "doctor";
  els.roleCard.classList.toggle("mafia", mafia);
  els.roleName.textContent = mafia ? "МАФИЯ" : doctor ? "ДОКТОР" : "МИРНЫЙ";
  els.roleHint.textContent = mafia
    ? `Союзники: ${roomState.players.filter((p) => p.role === "mafia").map((p) => p.name).join(", ")}`
    : doctor
      ? "Ночью выберите игрока для спасения. Если мафия выбрала его же — он выживет."
      : "Найдите мафию и проголосуйте против неё днём.";
}

function renderTargets(me) {
  els.actionTargets.innerHTML = "";
  els.hostNextButton.classList.toggle("hidden", !isHost());
  els.confirmActionButton.classList.add("hidden");
  els.confirmActionButton.disabled = true;
  const actionKey = getActionKey();
  if (pendingActionKey && pendingActionKey !== actionKey) {
    pendingTargetId = null;
    pendingActionKey = null;
  }
  if (!me?.alive) {
    els.actionTitle.textContent = "Вы выбыли — наблюдайте за игрой";
    els.hostNextButton.classList.toggle("hidden", !isHost());
    return;
  }

  let eligible = [];
  let selected = null;
  let submitted = false;
  if (roomState.phase === "night") {
    if (roomState.phaseStep === "mafia" && me.role === "mafia") {
      eligible = roomState.players.filter((player) => player.alive && player.role !== "mafia");
      submitted = Object.prototype.hasOwnProperty.call(roomState.nightActions || {}, playerId);
      selected = roomState.nightActions[playerId];
      els.actionTitle.textContent = submitted ? "Выбор отправлен. Ждём остальных мафиози." : "Мафия: выберите цель";
    } else if (roomState.phaseStep === "doctor" && me.role === "doctor") {
      eligible = roomState.players.filter((player) => player.alive);
      submitted = roomState.doctorSubmitted === true;
      selected = roomState.doctorTarget;
      els.actionTitle.textContent = submitted ? "Выбор доктора принят." : "Доктор: выберите, кого спасти";
    } else {
      els.actionTitle.textContent = "Ночью мирные спят";
      return;
    }
  } else if (roomState.phase === "day") {
    eligible = roomState.players.filter((player) => player.alive);
    submitted = Object.prototype.hasOwnProperty.call(roomState.votes || {}, playerId);
    selected = roomState.votes[playerId];
    els.actionTitle.textContent = submitted ? "Ваш голос принят." : "Выберите игрока и нажмите ОК.";
  }

  if (pendingActionKey === actionKey) selected = pendingTargetId;
  eligible.forEach((player) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `target-button ${selected === player.id ? "selected" : ""}`;
    button.textContent = player.name;
    button.disabled = submitted;
    button.addEventListener("click", () => selectTarget(player.id));
    els.actionTargets.appendChild(button);
  });
  if (eligible.length && !submitted) {
    els.confirmActionButton.classList.remove("hidden");
    els.confirmActionButton.disabled = pendingActionKey !== actionKey || !pendingTargetId;
  }
  if (!eligible.length) els.actionTitle.textContent = "Нет доступных целей";
}

function render() {
  if (!roomState) return;
  document.body.dataset.phase = roomState.phase === "day"
    ? "day"
    : roomState.phase === "night"
      ? "night"
      : "lobby";
  renderPlayers();
  els.lobbyPanel.classList.toggle("hidden", roomState.phase !== "lobby");
  els.activePanel.classList.toggle("hidden", roomState.phase === "lobby" || roomState.phase === "ended");
  els.endedPanel.classList.toggle("hidden", roomState.phase !== "ended");

  if (roomState.phase === "lobby") {
    const canStart = isHost() && roomState.players.length >= 4;
    els.startGameButton.disabled = !canStart;
    els.lobbyHint.textContent = roomState.players.length < 4
      ? `Нужны минимум 4 игрока. Сейчас: ${roomState.players.length}`
      : isHost()
        ? "Все готовы. Можно начинать."
        : "Ожидайте начала игры от ведущего.";
  } else if (roomState.phase === "night" || roomState.phase === "day") {
    const me = getMe();
    els.phaseKicker.textContent = roomState.phase === "night" ? "НОЧЬ" : "ДЕНЬ";
    els.phaseTitle.textContent = roomState.phase === "night"
      ? roomState.phaseStep === "doctor" ? "Доктор выбирает" : "Мафия выбирает"
      : "Голосование";
    els.roundBadge.textContent = `РАУНД ${roomState.round}`;
    renderRole(me);
    renderTargets(me);
    els.hostNextButton.textContent = roomState.phase === "night"
      ? roomState.phaseStep === "mafia" ? "Передать ход доктору" : "Завершить ночь"
      : "Завершить голосование";
  } else if (roomState.phase === "ended") {
    const mafiaWon = roomState.winner === "mafia";
    els.winnerTitle.textContent = mafiaWon ? "Победа мафии" : "Победа мирных";
    els.winnerText.textContent = mafiaWon
      ? "Мафия захватила контроль над городом."
      : "Мафия уничтожена. Город свободен.";
    els.playAgainButton.classList.toggle("hidden", !isHost());
  }

  els.gameLog.innerHTML = roomState.log.map((entry) => `<div>${escapeHtml(entry)}</div>`).join("");
  els.gameLog.scrollTop = els.gameLog.scrollHeight;
  updatePhaseTimer();
}

function updatePhaseTimer() {
  if (!roomState || !["night", "day"].includes(roomState.phase) || !roomState.phaseEndsAt) {
    els.phaseTimer.textContent = "--:--";
    return;
  }
  if (isHost() && isActionComplete(roomState) && !phaseAdvancePending) {
    hostNextPhase();
    return;
  }
  const remaining = Math.max(0, Math.ceil((roomState.phaseEndsAt - Date.now()) / 1000));
  const minutes = Math.floor(remaining / 60).toString().padStart(2, "0");
  const seconds = (remaining % 60).toString().padStart(2, "0");
  els.phaseTimer.textContent = `${minutes}:${seconds}`;
  if (remaining === 0 && isHost() && !phaseAdvancePending) hostNextPhase();
}

els.hostName.value = playerName;
els.playerName.value = playerName;
els.createRoomButton.addEventListener("click", createRoom);
els.joinRoomButton.addEventListener("click", joinRoom);
els.leaveRoomButton.addEventListener("click", leaveRoom);
els.togglePlayersButton.addEventListener("click", togglePlayersList);
els.copyCodeButton.addEventListener("click", async () => {
  if (currentRoomCode) await navigator.clipboard?.writeText(currentRoomCode);
});
els.startGameButton.addEventListener("click", startGame);
els.confirmActionButton.addEventListener("click", confirmAction);
els.hostNextButton.addEventListener("click", hostNextPhase);
els.playAgainButton.addEventListener("click", startLobby);

els.roomCode.addEventListener("input", () => {
  els.roomCode.value = els.roomCode.value.toUpperCase().replace(/[^A-Z0-9]/g, "");
});
els.roomCode.addEventListener("keydown", (event) => {
  if (event.key === "Enter") joinRoom();
});

setConnection("online", "Подключено");
const savedPlayersCollapsed = localStorage.getItem("mafia_players_collapsed");
setPlayersCollapsed(savedPlayersCollapsed === null
  ? window.matchMedia("(max-width: 760px)").matches
  : savedPlayersCollapsed === "true");
setInterval(updatePhaseTimer, 1000);