'use strict';

(async () => {
  const box = document.getElementById('java-search');
  const input = document.getElementById('java-query');
  const results = document.getElementById('java-results');
  const count = document.getElementById('java-count');
  let chapters;
  try {
    const response = await fetch('questions.json');
    if (!response.ok) throw new Error(response.statusText);
    chapters = await response.json();
  } catch {
    // The static chapter links work even when the index cannot be loaded.
    box.hidden = true;
    return;
  }

  function search() {
    const query = input.value.trim().toLowerCase();
    results.replaceChildren();
    results.hidden = true;
    count.textContent = '';
    if (!query) return;

    const terms = query.split(/\s+/);
    for (const chapter of chapters) {
      for (const [number, title] of chapter.questions) {
        const text = (chapter.title + ' ' + title).toLowerCase();
        if (!terms.every(term => text.includes(term))) continue;
        const li = document.createElement('li');
        const link = document.createElement('a');
        link.href = chapter.path + '#q' + number;
        link.textContent = number + '. ' + title;
        li.append(chapter.title + ' · ', link);
        results.append(li);
      }
    }
    const total = results.childElementCount;
    count.textContent = total ? '找到 ' + total + ' 道题' : '没有匹配的题目，试试更短的关键词。';
    results.hidden = !total;
  }

  input.disabled = false;
  input.addEventListener('input', search);
  window.addEventListener('pageshow', search);
  search();
})();
