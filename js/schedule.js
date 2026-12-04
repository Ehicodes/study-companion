"use strict";

const sessionForm = document.querySelector("#session-form");
const sessionError = document.querySelector("#session-error");

// The saved list of sessions (an empty list on the first visit)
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