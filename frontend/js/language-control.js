(function () {
  const skippedTags = new Set(['SCRIPT', 'STYLE', 'CODE', 'PRE']);
  function translateTextNodes(root) {
    if (!root || !window.NagarikI18n) return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    nodes.forEach(node => {
      if (skippedTags.has(node.parentElement?.tagName)) return;
      const raw = node.nodeValue, key = raw.trim();
      if (!key) return;
      let translated = NagarikI18n.t(key);
      // AI-generated formal letters remain in English for ward-authority submission.
      if (node.parentElement?.closest('.formal-letter-sheet')) return;
      // Dynamic UI copy (counts, names and locations) is often part of a longer text
      // node. Translate the known phrases inside it as well.
      if (translated === key && NagarikI18n.current() !== 'en') {
        const dictionary = NagarikI18n.translations[NagarikI18n.current()] || {};
        Object.keys(dictionary).filter(phrase => phrase.length > 2 && key.includes(phrase)).sort((a, b) => b.length - a.length).forEach(phrase => {
          translated = translated.split(phrase).join(dictionary[phrase]);
        });
      }
      if (translated !== key) node.nodeValue = raw.replace(key, translated);
    });
    root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(el => {
      ['placeholder', 'title', 'aria-label'].forEach(attribute => {
        const value = el.getAttribute(attribute);
        if (value) el.setAttribute(attribute, NagarikI18n.t(value));
      });
    });
  }

  function applyLanguageControl() {
    if (!window.NagarikI18n) return;
    const actions = document.querySelector('.nav-actions');
    if (actions && !actions.querySelector('.language-select')) {
      const select = document.createElement('select');
      select.className = 'language-select';
      select.setAttribute('aria-label', 'Website language');
      select.innerHTML = Object.entries(NagarikI18n.labels).map(([code, label]) => `<option value="${code}" ${code === NagarikI18n.current() ? 'selected' : ''}>${label}</option>`).join('');
      select.onchange = () => { NagarikI18n.setLanguage(select.value); window.NagarikApp.render(); };
      actions.prepend(select);
    }
    translateTextNodes(document.getElementById('navbar'));
    translateTextNodes(document.getElementById('app-root'));
    translateTextNodes(document.getElementById('footer'));
  }

  addEventListener('DOMContentLoaded', () => {
    applyLanguageControl();
    ['navbar', 'app-root', 'footer'].forEach(id => {
      const target = document.getElementById(id);
      if (target) new MutationObserver(() => setTimeout(applyLanguageControl)).observe(target, { childList: true, subtree: true });
    });
  });
  addEventListener('hashchange', () => setTimeout(applyLanguageControl));
})();
