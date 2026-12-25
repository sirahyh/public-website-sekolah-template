(async () => {
await window.schoolDemoReady;
const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.nav');

toggle.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  toggle.setAttribute('aria-expanded', String(open));
  toggle.setAttribute('aria-label', open ? 'Tutup menu' : 'Buka menu');
  toggle.textContent = open ? '×' : '☰';
});

const contactForm = document.getElementById('contact-form');
if (contactForm) contactForm.addEventListener('submit', (event) => {
  event.preventDefault();
  contactForm.querySelector('.form-success').classList.add('show');
  contactForm.reset();
});

const monthCards = [...document.querySelectorAll('[data-month-card]')];
if (monthCards.length) {
  const keys = monthCards.map(card => card.dataset.monthCard);
  const current = document.getElementById('calendar-current');
  let selected = Math.max(0, monthCards.findIndex(card => card.classList.contains('selected')));
  const showMonth = (index) => {
    selected = Math.max(0, Math.min(keys.length - 1, index));
    monthCards.forEach((card, i) => card.classList.toggle('selected', i === selected));
    document.querySelectorAll('[data-calendar-panel]').forEach(panel => {
      panel.hidden = panel.dataset.calendarPanel !== keys[selected];
    });
    current.textContent = monthCards[selected].querySelector('.calendar-month-head button').textContent;
    document.getElementById('calendar-prev').disabled = selected === 0;
    document.getElementById('calendar-next').disabled = selected === keys.length - 1;
  };
  document.querySelectorAll('[data-calendar-month]').forEach(button => button.addEventListener('click', () => showMonth(keys.indexOf(button.dataset.calendarMonth))));
  document.getElementById('calendar-prev').addEventListener('click', () => showMonth(selected - 1));
  document.getElementById('calendar-next').addEventListener('click', () => showMonth(selected + 1));
  showMonth(selected);
}
})().catch(error => console.error('Interaksi halaman gagal dimuat:', error));
