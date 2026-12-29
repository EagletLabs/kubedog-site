const filters = document.querySelector('.filters');
const input = filters.querySelector('input');
const categories = filters.querySelector('.categories');
const empty = document.querySelector('.empty');
const normalize = text => text.toLowerCase().replace(/[^a-z0-9]/g, '');
const groups = Array.from(document.querySelectorAll('.group'), section => {
  const title = section.querySelector('h2');
  const button = document.createElement('button');
  button.append(...title.cloneNode(true).childNodes);
  button.setAttribute('aria-pressed', 'false');
  categories.append(button);
  const back = document.createElement('a');
  back.href = '#search';
  back.textContent = 'Back to search ↑';
  section.append(back);
  const items = Array.from(section.querySelectorAll('article'), card => ({
    card,
    text: normalize([title.textContent, card.textContent, card.dataset.keywords].join(' '))
  }));
  return { section, button, items };
});

let active = categories.firstElementChild;
function filter() {
  const terms = input.value.split(/\s+/).map(normalize);
  let count = 0;
  for (const {section, button, items} of groups) {
    const before = count;
    if (active === categories.firstElementChild || active === button) {
      for (const {card, text} of items) {
        card.hidden = !terms.every(term => text.includes(term));
        if (!card.hidden) count++;
      }
    }
    section.hidden = before === count;
  }
  filters.querySelector('[role=status]').textContent = count + (count === 1 ? ' Superpower' : ' Superpowers');
  empty.hidden = count !== 0;
}
categories.onclick = event => {
  const button = event.target.closest('button');
  if (!button) return;
  active.setAttribute('aria-pressed', 'false');
  active = button;
  active.setAttribute('aria-pressed', 'true');
  filter();
};
input.oninput = filter;
empty.querySelector('button').onclick = () => {
  input.value = '';
  categories.firstElementChild.click();
  input.focus();
};
filters.hidden = false;
filter();
