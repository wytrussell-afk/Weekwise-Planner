const weekdays = [
  { key: 'monday', label: 'Monday' },
  { key: 'tuesday', label: 'Tuesday' },
  { key: 'wednesday', label: 'Wednesday' },
  { key: 'thursday', label: 'Thursday' },
  { key: 'friday', label: 'Friday' }
];

const dayColumns = [...document.querySelectorAll('.day')];
const taskList = document.getElementById('taskList');
const taskForm = document.getElementById('taskForm');
const eventForm = document.getElementById('eventForm');
const weekTitle = document.getElementById('weekTitle');
const taskCount = document.getElementById('taskCount');
const taskTotal = document.getElementById('taskTotal');
const emptyTasks = document.getElementById('emptyTasks');
const progressMessage = document.getElementById('progressMessage');

function getMonday(date) {
  const monday = new Date(date);
  const dayOffset = (monday.getDay() + 6) % 7;
  monday.setDate(monday.getDate() - dayOffset);
  monday.setHours(0, 0, 0, 0);
  return monday;
}

let weekStart = getMonday(new Date());

function formatDate(date, options) {
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

function renderWeekDates() {
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekEnd.getDate() + 4);
  const sameMonth = weekStart.getMonth() === weekEnd.getMonth();
  const startLabel = formatDate(weekStart, { month: 'long', day: 'numeric' });
  const endLabel = formatDate(weekEnd, sameMonth ? { day: 'numeric', year: 'numeric' } : { month: 'long', day: 'numeric', year: 'numeric' });
  weekTitle.textContent = `${startLabel} – ${endLabel}`;

  dayColumns.forEach((column, index) => {
    const date = new Date(weekStart);
    date.setDate(date.getDate() + index);
    const time = column.querySelector('h3 time');
    time.dateTime = date.toISOString().slice(0, 10);
    time.textContent = formatDate(date, { month: 'short', day: 'numeric' });
  });
}

function createTaskElement(name, dueDay) {
  const row = document.createElement('li');
  row.className = 'task-row';

  const label = document.createElement('label');
  const checkbox = document.createElement('input');
  checkbox.type = 'checkbox';
  const taskName = document.createElement('span');
  taskName.className = 'task-name';
  taskName.textContent = name;
  label.append(checkbox, taskName);

  const dueLabel = document.createElement('span');
  dueLabel.className = 'due-label';
  dueLabel.textContent = dueDay.slice(0, 3);
  row.append(label, dueLabel);
  return row;
}

function updateTaskSummary() {
  const rows = [...taskList.querySelectorAll('.task-row')];
  const openCount = rows.filter(row => !row.querySelector('input').checked).length;
  const countText = String(openCount).padStart(2, '0');
  taskCount.textContent = countText;
  taskTotal.textContent = openCount;
  emptyTasks.hidden = rows.length > 0;
  progressMessage.textContent = openCount === 0 ? 'You are all caught up' : `${openCount} task${openCount === 1 ? '' : 's'} left to tackle`;
}

function addTask(name, dueDay) {
  const task = createTaskElement(name, dueDay);
  taskList.append(task);
  updateTaskSummary();
}

function formatTime(value) {
  const [hours, minutes] = value.split(':').map(Number);
  const suffix = hours >= 12 ? 'PM' : 'AM';
  const displayHour = hours % 12 || 12;
  return `${displayHour}:${String(minutes).padStart(2, '0')} ${suffix}`;
}

function addEvent(name, dayKey, time, kind) {
  const column = dayColumns.find(day => day.dataset.day === dayKey);
  if (!column) return;

  const event = document.createElement('article');
  event.className = kind === 'activity' ? 'event activity' : 'event';
  const eventTime = document.createElement('span');
  eventTime.className = 'event-time';
  eventTime.textContent = formatTime(time);
  const eventName = document.createElement('span');
  eventName.className = 'event-name';
  eventName.textContent = name;
  const eventKind = document.createElement('span');
  eventKind.className = 'event-kind';
  eventKind.textContent = kind === 'activity' ? 'PLAN' : 'CLASS';
  event.append(eventTime, eventName, eventKind);
  column.querySelector('.event-list').append(event);
}

function changeWeek(amount) {
  weekStart.setDate(weekStart.getDate() + amount * 7);
  renderWeekDates();
}

document.getElementById('back').addEventListener('click', () => changeWeek(-1));
document.getElementById('forward').addEventListener('click', () => changeWeek(1));

document.getElementById('showEventForm').addEventListener('click', () => {
  eventForm.hidden = !eventForm.hidden;
  if (!eventForm.hidden) eventForm.elements.eventName.focus();
});

taskForm.addEventListener('submit', event => {
  event.preventDefault();
  const formData = new FormData(taskForm);
  const name = formData.get('taskName').trim();
  if (!name) return;
  addTask(name, formData.get('taskDue'));
  taskForm.reset();
  taskForm.elements.taskName.focus();
});

eventForm.addEventListener('submit', event => {
  event.preventDefault();
  const formData = new FormData(eventForm);
  const name = formData.get('eventName').trim();
  if (!name) return;
  addEvent(name, formData.get('eventDay'), formData.get('eventTime'), formData.get('eventKind'));
  eventForm.reset();
  eventForm.hidden = true;
  document.getElementById('showEventForm').focus();
});

taskList.addEventListener('change', event => {
  if (event.target.matches('input[type="checkbox"]')) {
    event.target.closest('.task-row').classList.toggle('is-complete', event.target.checked);
    updateTaskSummary();
  }
});

document.querySelector('.today-link').addEventListener('click', event => {
  event.preventDefault();
  weekStart = getMonday(new Date());
  renderWeekDates();
});

weekdays.forEach(day => {
  const column = dayColumns.find(item => item.dataset.day === day.key);
  if (column) column.querySelector('h3 span').textContent = day.label;
});

renderWeekDates();
updateTaskSummary();