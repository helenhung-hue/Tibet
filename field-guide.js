const el = id => document.getElementById(id);
const dayMenu = el('days');
const stopMenu = el('stops');
const dayImages = {
  1: ['namcha', '南迦巴瓦山脈', '梁逸晨 · CC BY-SA 3.0'],
  2: ['namcha', '南迦巴瓦山脈', '梁逸晨 · CC BY-SA 3.0'],
  3: ['basum', '巴松措湖區', 'Kosi Gramatikoff · CC0'],
  4: ['basum', '巴松措', 'Kosi Gramatikoff · CC0'],
  5: ['yamdrok', '羊卓雍措', '钉钉 · CC BY-SA 4.0'],
  6: ['monastery', '扎什倫布寺', 'Dennis G. Jarvis · CC BY-SA 2.0'],
  7: ['namtso', '納木措', 'yuen yan · CC BY-SA 2.0'],
  8: ['potala', '布達拉宮', 'Jan Kranendonk · CC BY-SA 4.0']
};
const dateLabel = day => day.n === 0 ? '出發日' : day.n === 10 ? '回程日' : `第 ${day.n} 天`;
for (const day of DAYS) dayMenu.add(new Option(`${day.date}（${day.wd}） ${day.area}`, day.n));

function renderDay(n) {
  const day = DAYS[n];
  dayMenu.value = n;
  document.querySelector('.day').textContent = dateLabel(day);
  document.querySelector('h1').textContent = day.area;
  document.querySelector('.hero-inner p').textContent = day.title;
  const photo = dayImages[n];
  const hero = document.querySelector('.hero');
  hero.style.backgroundImage = photo ? `linear-gradient(90deg,#171f21eb,#22292566 48%,transparent),url("assets/photos/${photo[0]}.webp")` : 'linear-gradient(115deg,#182e2b,#596655)';
  hero.querySelector('small').textContent = photo ? `${photo[1]}　攝影：${photo[2]}` : '';
  el('schedule').innerHTML = day.plan.map((stop,i) => `<button type="button" data-stop="${i}" aria-controls="stop"><time>${stop.t}</time><span>${stop.b}</span></button>`).join('');
  stopMenu.replaceChildren(...day.plan.map((stop,i) => new Option(`${stop.t}　${stop.b}`, i)));
}

function renderStop(n, i) {
  const day = DAYS[n], stop = day.plan[i];
  const name = stopStories.find(([pattern]) => pattern.test(stop.b))?.[1];
  const firstDayInfo = n === 1 && el(`first-${i}`);
  const picture = stop.img ? `<figure>${scene(stop.img)}<figcaption>${stop.img.label} · 場景示意</figcaption></figure>` : '';
  const contents = firstDayInfo ? firstDayInfo.innerHTML : `${picture}<p class="lead">${stop.p}</p>${name ? placeFacts(name) : ''}`;
  const next = day.plan[i+1];
  let footer = '';
  if (next) footer = `<button class="next" data-stop="${i+1}">下一站　${next.t}　${next.b} →</button>`;
  else if (DAYS[n+1]) footer = `<button class="next" data-day="${n+1}">翌日　${DAYS[n+1].date}　${DAYS[n+1].area} →</button>`;
  const stay = !next && day.hotel ? `<p>今晚住宿 · ${day.hotel.name}</p>` : '';
  el('stop').innerHTML = `<p class="kicker">${day.date}（${day.wd}）　·　${stop.t}</p><h2 tabindex="-1">${stop.b}</h2>${contents}${stay}${footer}`;
  stopMenu.value = i;
  document.querySelectorAll('#schedule button').forEach(button => button.setAttribute('aria-pressed', Number(button.dataset.stop) === i));
  document.title = `${stop.b} · ${dateLabel(day)} · 冬遊西藏`;
}

function display(focus = false) {
  const match = /^#day-(\d+)(?:-stop-(\d+))?$/.exec(location.hash);
  const day = match && DAYS[Number(match[1])] ? Number(match[1]) : 1;
  const index = match ? Number(match[2] || 0) : 4;
  if (dayMenu.dataset.day !== String(day)) {
    renderDay(day);
    dayMenu.dataset.day = day;
  }
  renderStop(day, DAYS[day].plan[index] ? index : 0);
  if (focus) {
    el('stop').querySelector('h2').focus({preventScroll:true});
    document.querySelector('main').scrollIntoView();
  }
}
document.addEventListener('click', event => {
  const button = event.target.closest('button');
  if (button?.hasAttribute('data-stop')) location.hash = `day-${dayMenu.value}-stop-${button.dataset.stop}`;
  if (button?.hasAttribute('data-day')) location.hash = `day-${button.dataset.day}`;
});
dayMenu.onchange = () => { location.hash = `day-${dayMenu.value}`; };
stopMenu.onchange = () => { location.hash = `day-${dayMenu.value}-stop-${stopMenu.value}`; };
window.addEventListener('hashchange', () => display(true));
display();
