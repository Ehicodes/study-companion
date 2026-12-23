"use strict";

const timerSubject = document.querySelector("#timer-subject");
const timerGoal = document.querySelector("#timer-goal");
const timerTime = document.querySelector("#timer-time");
const timerTotal = document.querySelector("#timer-total");
const timerNote = document.querySelector("#timer-note");
const timerPause = document.querySelector("#timer-pause");

const sessions = load("sessions", []);
let timer = load("activeTimer", null); // the saved timer, if one is already running

// Which session? From the address, or else the one already running
const params = new URLSearchParams(window.location.search);
const sessionId = Number(params.get("id")) || (timer ? timer.sessionId : 0);
const session = sessions.find((s) => s.id === sessionId);

// 2232 seconds -> "37:12"
const formatClock = function (totalSeconds) {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
};

if (!session) {
  timerNote.textContent = "Open a session from your dashboard to start the timer.";
  timerPause.disabled = true;
} else {
  const totalMs = session.duration * 60 * 1000;

  // Reuse the saved timer if it is for this session, otherwise start a new one
  if (!timer || timer.sessionId !== session.id) {
    timer = {
      sessionId: session.id,
      status: "running",           // "running", "paused" or "done"
      endAt: Date.now() + totalMs, // the real clock time it will finish
      remainingMs: totalMs,        // used while paused
    };
    save("activeTimer", timer);
  }

  let intervalId = null;

  // Work out what is left from the real clock (never from counting ticks)
  const getRemainingSeconds = function () {
    const ms = timer.status === "running" ? timer.endAt - Date.now() : timer.remainingMs;
    return Math.max(0, Math.ceil(ms / 1000));
  };

  const draw = function () {
    timerTime.textContent = formatClock(getRemainingSeconds());
  };

  const showDone = function () {
    timerNote.textContent = "Time's up! Great work.";
    timerPause.disabled = true;
  };

  const stopTicking = function () {
    clearInterval(intervalId);
    intervalId = null;
  };

  const tick = function () {
    draw();
    if (getRemainingSeconds() === 0) {
      stopTicking();
      timer.status = "done";
      timer.remainingMs = 0;
      save("activeTimer", timer);
      showDone();
    }
  };

  const startTicking = function () {
    stopTicking(); // never run two at once
    intervalId = setInterval(tick, 250);
  };

  // Pause / Resume
  timerPause.addEventListener("click", function () {
    if (timer.status === "running") {
      timer.remainingMs = Math.max(0, timer.endAt - Date.now());
      timer.status = "paused";
      stopTicking();
      draw();
      timerPause.textContent = "Resume";
      timerNote.textContent = "Paused.";
    } else if (timer.status === "paused") {
      timer.endAt = Date.now() + timer.remainingMs;
      timer.status = "running";
      startTicking();
      timerPause.textContent = "Pause";
      timerNote.textContent = "";
    }
    save("activeTimer", timer);
  });

  // Fill the page
  timerSubject.textContent = session.subject;
  timerGoal.textContent = `Goal: ${formatDuration(session.duration)}`;
  timerTotal.textContent = `of ${formatClock(session.duration * 60)}`;
  draw();

  // Start in the right state
  if (timer.status === "running") {
    startTicking();
    tick(); // catches the case where the time ran out while the page was closed
  } else if (timer.status === "paused") {
    timerPause.textContent = "Resume";
    timerNote.textContent = "Paused.";
  } else {
    showDone();
  }
}