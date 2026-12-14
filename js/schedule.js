"use strict";

const sessionForm = document.querySelector("#session-form")
const sessionError = document.querySelector("#session-error")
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

  const subject = document.querySelector("#subject").value;
  const time = document.querySelector("#time").value;
  const checkedDays = sessionForm.querySelectorAll('input[name="days"]:checked');
  const days = Array.from(checkedDays, (box) => box.value);
  const duration = Number(sessionForm.querySelector('input[name="duration"]:checked').value);
  const reminder = sessionForm.querySelector('input[name="reminder"]').checked;

  if (subject === "") {
    showSessionError("Create a folder on the Materials page first.");
    return;
  }
  if (days.length === 0) {
    showSessionError("Pick at least one day.");
    return;
  }
  if (time === "") {
    showSessionError("Pick a time.");
    return;
  }

  if (editingId !== null) {
    // EDIT: change the existing object
    const session = sessions.find((s) => s.id === editingId);
    if (session) {
      session.subject = subject;
      session.days = days;
      session.time = time;
      session.duration = duration;
      session.reminder = reminder;
    }
    save("sessions", sessions);
    stopEditing();
  } else {
    // ADD: make a new one
    sessions.push({ id: Date.now(), subject, days, time, duration, reminder });
    save("sessions", sessions);
  }
  renderWeek();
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
    return `${hour12}:${String(minutes).padStart(2, 0)} ${period}`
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

  const subjectItems = subjects.map((subject) => `
        <li class="legend__item"><span class="legend__swatch legend__swatch--${getColour(subject)}"></span>${subject}</li>
      `,
    ).join("");

  legend.innerHTML = `
    ${subjectItems}
    <li class="legend__item"><span class="legend__swatch legend__swatch--done"></span>Completed</li>
  `;
};

// One session as a slot
const generateSlotMarkup = function (session) {
  return `
    <li class="slot slot--${getColour(session.subject)}">
      <button type="button" class="slot__button" data-id="${session.id}">
        <span class="slot__subject">${session.subject}</span>
        <span class="slot__time">${formatTime(session.time)} · ${formatDuration(session.duration)}</span>
      </button>
    </li>
  `;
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
}

const subjectSelect = document.querySelector("#subject");
const formTitle = document.querySelector("#form-title");
const saveButton = document.querySelector(".session-form__save");
const cancelEditButton = document.querySelector("#session-cancel-edit");
const sessionModal = document.querySelector("#session-modal");
const sessionModalTitle = document.querySelector("#session-modal-title");
const sessionDetails = document.querySelector("#session-details");
const sessionDeleteModal = document.querySelector("#session-delete-modal");
const sessionDeleteForm = document.querySelector("#session-delete-form");

let selectedId = null; // the session whose details dialog is open
let editingId = null;  // null = adding a new session, a number = editing that one
const dayShort = { mon: "Mon", tue: "Tue", wed: "Wed", thu: "Thu", fri: "Fri", sat: "Sat", sun: "Sun" };

 //  live summary
const summary = document.querySelector("#session-summary");

// Read the form's current values (one place that does the reading)
const readForm = function () {
  const checkedDays = sessionForm.querySelectorAll('input[name="days"]:checked');
  return {
    subject: subjectSelect.value,
    time: document.querySelector("#time").value,
    days: Array.from(checkedDays, (box) => box.value),
    duration: Number(sessionForm.querySelector('input[name="duration"]:checked').value),
    reminder: sessionForm.querySelector('input[name="reminder"]').checked,
  }
}

// Write one line that describes the form right now
const updateSummary = function () {
  const { subject, time, days, duration } = readForm();

  if (subject === "") {
    summary.textContent = "Create a folder first";
    return;
  }
  if (days.length === 0) {
    summary.textContent = `${subject} · Pick a day`;
    return;
  }
  if (time === "") {
    summary.textContent = `${subject} · Pick a time`;
    return;
  }

  const dayText = days.map((key) => dayShort[key]).join(", ");
  summary.textContent = [subject, dayText, formatTime(time), formatDuration(duration)].join(" · ");
};

//  fill the Subject dropdown from the saved folders
const fillSubjects = function (extraSubject) {
  const folders = load("allFolders", []);
  subjectSelect.innerHTML = "";

  if (folders.length === 0 && !extraSubject) {
    const option = new Option("Create a folder first", "", true, true);
    option.disabled = true;
    subjectSelect.add(option);
    return;
  }
  folders.forEach((name) => subjectSelect.add(new Option(name, name)));
  // editing an old session whose folder was deleted: keep its subject available
  if (extraSubject && !folders.includes(extraSubject)) {
    subjectSelect.add(new Option(extraSubject, extraSubject));
  }
};

// click a slot -> open the details dialog
weekDays.addEventListener("click", function (e) {
  const button = e.target.closest(".slot__button");
  if (!button) return;

  selectedId = Number(button.dataset.id);
  const session = sessions.find((s) => s.id === selectedId);
  if (!session) return;

  const dayText = session.days.map((key) => dayShort[key]).join(", ");
  const parts = [dayText, formatTime(session.time), formatDuration(session.duration)];
  if (session.reminder) parts.push("Reminder on");

  sessionModalTitle.textContent = session.subject;
  sessionDetails.textContent = parts.join(" · ");
  sessionModal.showModal();
});

document.querySelector("#session-close").addEventListener("click", function () {
  sessionModal.close();
});

// delete (details dialog -> confirm dialog -> remove)
document.querySelector("#session-delete").addEventListener("click", function () {
  sessionModal.close();
  sessionDeleteModal.showModal();
});

document.querySelector("#session-delete-cancel").addEventListener("click", function () {
  sessionDeleteModal.close();
});

sessionDeleteForm.addEventListener("submit", function (e) {
  e.preventDefault();

  const index = sessions.findIndex((s) => s.id === selectedId);
  if (index === -1) {
    sessionDeleteModal.close();
    return;
  }
  sessions.splice(index, 1);
  save("sessions", sessions);

  if (editingId === selectedId) stopEditing(); // we were editing the one we just deleted
  selectedId = null;
  renderWeek();
  sessionDeleteModal.close();
});

//  edit (reuse the form)
const startEdit = function (session) {
  editingId = session.id;
  fillSubjects(session.subject);
  subjectSelect.value = session.subject;

  sessionForm.querySelectorAll('input[name="days"]').forEach((box) => {
    box.checked = session.days.includes(box.value);
  });
  document.querySelector("#time").value = session.time;
  sessionForm.querySelector(`input[name="duration"][value="${session.duration}"]`).checked = true;
  sessionForm.querySelector('input[name="reminder"]').checked = session.reminder;

  formTitle.textContent = "Edit study session";
  saveButton.textContent = "Update session";
  cancelEditButton.hidden = false;
  clearSessionError();
  updateSummary();
  sessionForm.scrollIntoView({ behavior: "smooth" });
};

const stopEditing = function () {
  editingId = null;
  sessionForm.reset(); // back to the HTML defaults
  fillSubjects();
  formTitle.textContent = "New study session";
  saveButton.textContent = "Save session";
  cancelEditButton.hidden = true;
  clearSessionError();
  updateSummary();
};

document.querySelector("#session-edit").addEventListener("click", function () {
  const session = sessions.find((s) => s.id === selectedId);
  sessionModal.close();
  if (session) startEdit(session);
});

cancelEditButton.addEventListener("click", stopEditing);

fillSubjects(); // run once when the page loads

sessionForm.addEventListener("input", updateSummary);
updateSummary(); // show the right text on first load

renderWeek();