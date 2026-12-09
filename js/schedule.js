"use strict";

const sessionForm = document.querySelector("#session-form");
const sessionError = document.querySelector("#session-error");
const weekDays = document.querySelector('#week-days')
const weekRange = document.querySelector('#week-range')


// The saved list of sessions (an empty list on the first visit
const sessions = load("sessions", []);

// Show or hide the red message
const showSessionError = function (message) {
  sessionError.textContent = message;
  sessionError.hidden = false;
};

const clearSessionError = function () {
  sessionError.textContent = "";
  sessionError.hidden = true;
};

sessionForm.addEventListener("submit", function (e) {
  e.preventDefault();
  clearSessionError();

  // 1. Read each box
  const subject = document.querySelector("#subject").value;
  const time = document.querySelector("#time").value;

  // Many checkboxes: find the ticked ones, then collect their values
  const checkedDays = sessionForm.querySelectorAll('input[name="days"]:checked');
  const days = Array.from(checkedDays, (box) => box.value);

  // Radio buttons
  const duration = Number(
    sessionForm.querySelector('input[name="duration"]:checked').value,
  );

  // One checkbox: .checked is already true or false
  const reminder = sessionForm.querySelector('input[name="reminder"]').checked;

  // 2. Check the form is complete
  if (days.length === 0) {
    showSessionError("Pick at least one day.");
    return;
  }

  if (time === "") {
    showSessionError("Pick a time.");
    return;
  }

  // 3. Write the card
  const session = {
    id: Date.now(),
    subject: subject,
    days: days,
    time: time,
    duration: duration,
    reminder: reminder,
  };

  // 4. File it
  sessions.push(session);
  save("sessions", sessions);

 renderWeek()
});

// Clear the error as soon as the user changes anything in the form
sessionForm.addEventListener("change", clearSessionError);

// The week
const dayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"]
const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]

// A date written like "12 Oct"
const formatDate = function (date) {
  return date.toLocaleDateString("en-GB", { day: "numeric", month: "short" });
};

// The Monday of the current week
const getMonday = function () {
  const today = new Date();
  const monday = new Date(today);
  // getDay() is 0 for Sunday, 1 for Monday... so this counts the days back to Monday
  monday.setDate(today.getDate() - ((today.getDay() + 6) % 7));
  return monday;
};

//Changing "19:00" to "7:00PM"
    const formatTime = function(time) {
    const [hours, minutes] = time.split(":").map(Number)
    const period = hours >= 12? "PM" : "AM"
    const hour12 = hours % 12 || 12 //0 and 12 would give 0, but a clock says 12
    return `${hour12}:${String(minutes).padStart("2", 0)} ${period}`
}

const formatDuration  = function(minutes) {
    if (minutes < 60) return `${minutes} min`

    const hours =  minutes / 60
    return hours === 1 ? "1 hour" : `${hours} hours`
}

//  Colours and legend 
const legend = document.querySelector("#legend");

// Each different subject once, in the order they were first saved
const getSubjects = function () {
  return [...new Set(sessions.map((session) => session.subject))];
};

// A subject's colour is its position in that list (it wraps back to c0 after c3)
const getColour = function (subject) {
  return `c${getSubjects().indexOf(subject) % 4}`;
};

// The legend: one item per subject, then "Completed"
const renderLegend = function () {
  const subjects = getSubjects();

  // No sessions yet: show no legend at all
  if (subjects.length === 0) {
    legend.innerHTML = "";
    return;
  }

  const subjectItems = subjects
    .map(
      (subject) => `
        <li class="legend__item"><span class="legend__swatch legend__swatch--${getColour(subject)}"></span>${subject}</li>
      `,
    )
    .join("");

  legend.innerHTML = `
    ${subjectItems}
    <li class="legend__item"><span class="legend__swatch legend__swatch--done"></span>Completed</li>
  `;
};

// One session as a slot
const generateSlotMarkup = function (session) {
  return `
   <li class="slot slot--${getColour(session.subject)}">
      <p class="slot__subject">${session.subject}</p>
      <p class="slot__time">${formatTime(session.time)} · ${formatDuration(session.duration)}</p>
    </li>
  `;
}


const renderWeek = function () {
  const today = new Date();
  const monday = getMonday();

  // Clear the old days, then draw all seven
  weekDays.innerHTML = "";

  dayKeys.forEach(function (key, i) {
    // This day's date: Monday plus i days
    const date = new Date(monday);
    date.setDate(monday.getDate() + i);

    const isToday = date.toDateString() === today.toDateString();

    // The sessions planned for this day, earliest first
    const daySessions =  sessions.filter((session) => session.days.includes(key)).sort((a, b) => a.time.localeCompare(b.time))

    // Slots if there are sessions, otherwise "Rest day"
    const dayContent = daySessions.length  === 0 ? `<p class="day__rest">Rest day</p>` : `<ul class="day__slots">${daySessions.map(generateSlotMarkup).join("")}</ul>`

     const markup = `
      <li class="day ${isToday ? "day--today" : ""}">
        <p class="day__name">${dayLabels[i]} <span class="day__date">${formatDate(date)}</span></p>
        ${dayContent}
      </li>
    `;

    weekDays.insertAdjacentHTML("beforeend", markup);
  });

  // The range at the top: Monday to Sunday
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  weekRange.textContent = `${formatDate(monday)} to ${formatDate(sunday)}`;
  
  renderLegend();
};

renderWeek();