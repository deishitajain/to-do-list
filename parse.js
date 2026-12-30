// Turns "maths assignment fri !high #college" into a task.
// Whatever isn't a day, a priority or a category stays in the title.

const WEEKDAYS = ['sunday', 'monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday'];
const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];

// Local date, not UTC. In India the UTC date is still yesterday until 5:30 am.
function dateText(date) {
  const pad = n => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

function daysFrom(date, days) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
}

function parseTask(text, categories, now = new Date()) {
  const task = { title: '', category: 'Other', priority: 'Medium', dueDate: '' };

  const take = (pattern, use) => {
    text = text.replace(pattern, (whole, ...groups) => (use(...groups) === false ? whole : ' '));
  };

  take(/(?<!\S)#(\w+)/i, word => {
    const match = categories.find(c => c.toLowerCase().startsWith(word.toLowerCase()));
    if (!match) return false;
    task.category = match;
  });

  take(/(?<!\S)!(high|medium|low)(?!\S)/i, word => {
    task.priority = word[0].toUpperCase() + word.slice(1).toLowerCase();
  });

  // "12 jan" or "jan 12". If that day has passed, it means next year.
  const onDay = (day, month) => {
    const m = MONTHS.indexOf(month.slice(0, 3).toLowerCase());
    let date = new Date(now.getFullYear(), m, Number(day));
    if (date.getMonth() !== m) return false; // 31 feb
    if (date < daysFrom(now, 0)) date = new Date(now.getFullYear() + 1, m, Number(day));
    task.dueDate = dateText(date);
  };
  const month = '(jan(?:uary)?|feb(?:ruary)?|mar(?:ch)?|apr(?:il)?|may|june?|july?|aug(?:ust)?|sep(?:t(?:ember)?)?|oct(?:ober)?|nov(?:ember)?|dec(?:ember)?)';
  take(new RegExp(`(?<!\\S)(\\d{1,2}) ${month}(?!\\S)`, 'i'), onDay);
  if (!task.dueDate) take(new RegExp(`(?<!\\S)${month} (\\d{1,2})(?!\\S)`, 'i'), (m, d) => onDay(d, m));

  // Only at the end, so "Sun Tzu essay" and "today show notes" keep their words.
  if (!task.dueDate) {
    take(/(?<!\S)(?:(?:on|by) )?(today|tomorrow|tmrw|sun(?:day)?|mon(?:day)?|tue(?:s(?:day)?)?|wed(?:nesday)?|thu(?:rs(?:day)?)?|fri(?:day)?|sat(?:urday)?)\s*$/i, word => {
      const w = word.toLowerCase();
      let ahead = w === 'today' ? 0 : 1;
      if (!['today', 'tomorrow', 'tmrw'].includes(w)) {
        const target = WEEKDAYS.findIndex(d => d.startsWith(w.slice(0, 3)));
        ahead = (target - now.getDay() + 7) % 7 || 7;
      }
      task.dueDate = dateText(daysFrom(now, ahead));
    });
  }

  task.title = text.replace(/\s+/g, ' ').trim();
  return task;
}

function groupOf(task, now = new Date()) {
  if (task.completed) return 'Done';
  if (!task.dueDate) return 'Any time';
  if (task.dueDate < dateText(now)) return 'Late';
  if (task.dueDate === dateText(now)) return 'Today';
  if (task.dueDate <= dateText(daysFrom(now, 7))) return 'Next 7 days';
  return 'Later';
}

if (typeof module !== 'undefined') module.exports = { parseTask, groupOf, dateText };
