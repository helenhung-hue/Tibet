const reader = document.querySelector('#place-reader');
const readerPage = document.querySelector('#reader-page');
const listButton = document.querySelector('#reader-list');
let selectedDay = '';
let opener;

function placeArt(name, photographic) {
  const preset = S[placeStories[name].scene];
  return photographic && name !== '色季拉山口' && name !== '八廓街' ? sceneMarkup(preset) : scene(preset);
}

function placeCards() {
  return Object.entries(placeStories)
    .filter(([, story]) => !selectedDay || story.day === Number(selectedDay))
    .map(([name, story]) => `<button class="place-card" data-place="${name}"><span class="card-art" aria-hidden="true">${placeArt(name, true)}</span><small>第 ${story.day} 天</small><strong>${name}</strong></button>`).join('');
}

function renderReader() {
  const name = new URL(location.href).searchParams.get('place');
  if (name === null) {
    if (reader.open) reader.close();
    opener?.focus({ preventScroll: true });
    return;
  }
  const story = Object.hasOwn(placeStories, name) && placeStories[name];
  listButton.hidden = !story;
  if (story) {
    const sources = story.sources.map(source => `<li><a href="${source.url}" target="_blank" rel="noopener">${source.label}</a></li>`).join('');
    readerPage.innerHTML = `<div class="reader-art" aria-hidden="true">${placeArt(name, false)}</div>
      <article class="reader-text"><small>第 ${story.day} 天 · ${DAYS[story.day].area}</small>
      <h2 id="reader-title" tabindex="-1">${name}</h2>${story.body}
      ${sources ? `<details><summary>參考資料與延伸閱讀</summary><ul>${sources}</ul></details>` : ''}</article>`;
  } else {
    readerPage.innerHTML = `<section class="place-index"><h2 id="reader-title" tabindex="-1">景點故事</h2>
      <label>按行程瀏覽 <select id="reader-day"><option value="">全部景點</option>${DAYS.slice(1, 9).map(day => `<option value="${day.n}">第 ${day.n} 天 · ${day.area}</option>`).join('')}</select></label>
      <div class="place-grid">${placeCards()}</div></section>`;
    document.querySelector('#reader-day').value = selectedDay;
  }
  if (!reader.open) reader.showModal();
  readerPage.scrollTop = 0;
  document.querySelector('#reader-title').focus({ preventScroll: true });
}

function openPlace(name) {
  const url = new URL(location.href);
  url.searchParams.set('place', name);
  if (reader.open) history.replaceState(history.state, '', url);
  else {
    opener = document.activeElement;
    history.pushState({ readerEntry: true }, '', url);
  }
  renderReader();
}

function closeReader() {
  if (history.state?.readerEntry) history.back();
  else {
    const url = new URL(location.href);
    url.searchParams.delete('place');
    history.replaceState(history.state, '', url);
    renderReader();
  }
}

document.addEventListener('click', event => {
  const button = event.target.closest('[data-place]');
  if (button) openPlace(button.dataset.place);
});
listButton.onclick = () => openPlace('');
document.querySelector('#reader-close').onclick = closeReader;
reader.addEventListener('cancel', event => { event.preventDefault(); closeReader(); });
reader.addEventListener('click', event => { if (event.target === reader) closeReader(); });
readerPage.addEventListener('change', event => {
  if (event.target.id === 'reader-day') {
    selectedDay = event.target.value;
    readerPage.querySelector('.place-grid').innerHTML = placeCards();
  }
});
window.addEventListener('popstate', renderReader);
renderReader();
