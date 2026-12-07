"use strict";

const sessionForm = document.querySelector("#session-form");
const sessionError = document.querySelector("#session-error");
const weekDays = document.querySelector('#week-days')
const weekRange = document.querySelector('#week-range')
const dayKeys = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];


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

  console.log(sessions);
});

// Clear the error as soon as the user changes anything in the form
sessionForm.addEventListener("change", clearSessionError);

// The week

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

    const markup = `
      <li class="day ${isToday ? "day--today" : ""}">
        <p class="day__name">${dayLabels[i]} <span class="day__date">${formatDate(date)}</span></p>
        <p class="day__rest">Rest day</p>
      </li>
    `;

    weekDays.insertAdjacentHTML("beforeend", markup);
  });

  // The range at the top: Monday to Sunday
  const sunday = new Date(monday);
  sunday.setDate(monday.getDate() + 6);
  weekRange.textContent = `${formatDate(monday)} to ${formatDate(sunday)}`;
};

renderWeek();