'use strict'

const dashboardTitle = document.querySelector('.dashboard__title')
const planList = document.querySelector('#plan-list')
const subTitle = document.querySelector('#dashboard-subtitle')
const sessions = load('sessions', [])

const getGreeting = function() {
    const hours = new Date().getHours()

    if(hours < 12) return 'Good morning'

    if(hours < 18) return 'Good afternoon'

    return 'Good evening'
}

let userName = load('name', null)

if(userName === null) {
    const answer = prompt('Welcome🙂! What should we call you?')

    if(answer && answer.trim() !== ''){
        userName = answer.trim()
        save('name', userName)
    }
}

dashboardTitle.textContent = userName? `${getGreeting()}, ${userName}` : getGreeting()
dashboardTitle.classList.add('dashboard__tite--effect')

const getTodayKey = function() {
    return dayKeys[(new Date().getDay() + 6) % 7]
}

const generatePlanMarkup = function (session) {
  return `
    <li class="plan-item">
      <p class="plan-item__time">${formatTime(session.time)}</p>
      <div class="plan-item__body">
        <p class="plan-item__subject">${session.subject}</p>
        <p class="plan-item__duration">${formatDuration(session.duration)}</p>
      </div>
      <a href="timer.html?id=${session.id}" class="btn btn--small btn--highlight">Start</a>
    </li>
  `
}

const renderToday = function() {
    const todaySessions = sessions.filter((session) => session.days.includes(getTodayKey())).sort((a, b) => a.time.localeCompare(b.time))
   
    planList.innerHTML = todaySessions.map(generatePlanMarkup).join("")

    if(todaySessions.length === ''){
        subTitle.textContent = 'Nothing planned today.'
    } else {
        const word = todaySessions.length === 1 ? "session" : "sessions"
        subTitle.textContent =  `${todaySessions.length} ${word} today`
    }

}

renderToday()