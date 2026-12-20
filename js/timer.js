'use strict'

const timerSubject = document.querySelector("#timer-subject");
const timerGoal = document.querySelector("#timer-goal");
const timerTime = document.querySelector("#timer-time");
const timerTotal = document.querySelector("#timer-total");
const timerNote = document.querySelector("#timer-note");


const sessions = load('sessions', [])

//which session? The address looks like timer.html?id=1765400000000
const params = new URLSearchParams(window.location.search)
const sessionId = Number(params.get("id"))
const session = sessions.find((s) => s.id === sessionId)

// 2232 seconds -> "37:12"
const formatClock = function(totalSeconds) {
    const minutes = Math.floor(totalSeconds / 60)
    const seconds = totalSeconds % 60
    return `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`
}

if(!session) {
    timerNote.textContent= 'Open a session from your dashboard to start the timer.'
} else{
    const totalSeconds = session.duration * 60
    let remaining = totalSeconds

    timerSubject.textContent = session.subject
    timerGoal.textContent = `Goal: ${formatDuration(session.duration)}`
    timerTotal.textContent = `of ${formatClock(totalSeconds)}`
    timerTime.textContent = formatClock(remaining)

    const timerId = setInterval(() => {
        remaining--
        timerTime.textContent =  formatClock(remaining)

        if(remaining === 0) {
            clearInterval(timerId)
            timerNote.textContent = "Time's up! Great work."
        }

    }, 1000);
}