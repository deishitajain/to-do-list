const test = require('node:test');
const assert = require('node:assert');
const { parseTask, groupOf } = require('./parse.js');

const categories = ['Personal', 'College', 'Basketball', 'Other'];
const wednesday = new Date(2026, 6, 15, 1, 0); // 15 July 2026, 1 am
const parse = text => parseTask(text, categories, wednesday);

test('picks out the day, priority and category', () => {
  assert.deepEqual(parse('maths assignment !high #college fri'),
    { title: 'maths assignment', category: 'College', priority: 'High', dueDate: '2026-07-17' });
  assert.equal(parse('maths fri !high #college').dueDate, '2026-07-17');
});

test('a plain task is left alone', () => {
  assert.deepEqual(parse('buy milk'), { title: 'buy milk', category: 'Other', priority: 'Medium', dueDate: '' });
});

test('days', () => {
  assert.equal(parse('practice today').dueDate, '2026-07-15');
  assert.equal(parse('practice tomorrow').dueDate, '2026-07-16');
  assert.equal(parse('practice wed').dueDate, '2026-07-22');
  assert.equal(parse('call home by sunday').title, 'call home');
});

test('dates roll over to next year once they pass', () => {
  assert.equal(parse('renew card 20 aug').dueDate, '2026-08-20');
  assert.equal(parse('fest prep jan 12').dueDate, '2027-01-12');
  assert.equal(parse('nonsense 31 feb').title, 'nonsense 31 feb');
});

test('words that only look like days or tags stay in the title', () => {
  assert.equal(parse('Sun Tzu essay').title, 'Sun Tzu essay');
  assert.equal(parse('fix bug #402').title, 'fix bug #402');
});

test('grouping uses the local day', () => {
  const on = dueDate => groupOf({ dueDate }, wednesday);
  assert.equal(on('2026-07-14'), 'Late');
  assert.equal(on('2026-07-15'), 'Today');
  assert.equal(on('2026-07-22'), 'Next 7 days');
  assert.equal(on('2026-07-23'), 'Later');
  assert.equal(on(''), 'Any time');
  assert.equal(groupOf({ dueDate: '2026-07-01', completed: true }, wednesday), 'Done');
});
