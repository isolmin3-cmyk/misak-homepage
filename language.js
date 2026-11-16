const languages = {
  en: { label: 'Select language', load: () => import('./language-en.js') },
  ja: { label: '言語を選択', load: () => import('./language-ja.js') },
};

const switcher = document.querySelector('.language-switch');
const trigger = switcher.querySelector('summary');
const currentUrl = new URL(location.href);
const locale = currentUrl.searchParams.get('lang');

for (const link of switcher.querySelectorAll('a')) {
  const destination = new URL(currentUrl);
  destination.searchParams.set('lang', link.hreflang);
  link.href = destination.href;
  if (link.hreflang === locale) link.setAttribute('aria-current', 'true');
}

document.addEventListener('click', (event) => {
  if (!switcher.contains(event.target)) switcher.open = false;
});

switcher.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && switcher.open) {
    switcher.open = false;
    trigger.focus();
  }
});

if (Object.hasOwn(languages, locale)) {
  const language = languages[locale];
  const { default: translations } = await language.load();
  const translate = (value) => {
    const key = value.trim();
    return Object.hasOwn(translations, key) ? value.replace(key, () => translations[key]) : value;
  };

  function translateText(root) {
    if (root.nodeType === Node.TEXT_NODE) {
      const translated = translate(root.data);
      if (translated !== root.data) root.data = translated;
      return;
    }
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        return node.parentElement?.closest('script, style')
          ? NodeFilter.FILTER_REJECT
          : NodeFilter.FILTER_ACCEPT;
      },
    });
    while (walker.nextNode()) translateText(walker.currentNode);
  }

  document.documentElement.lang = locale;
  document.title = translate(document.title);
  const description = document.querySelector('meta[name="description"]');
  if (description) description.content = translate(description.content);

  translateText(document.body);
  const attributes = ['alt', 'aria-label', 'title', 'data-title', 'placeholder'];
  for (const element of document.querySelectorAll(attributes.map((name) => `[${name}]`).join(','))) {
    for (const name of attributes) {
      if (element.hasAttribute(name)) element.setAttribute(name, translate(element.getAttribute(name)));
    }
  }
  trigger.setAttribute('aria-label', language.label);
  trigger.title = language.label;

  const pagePath = /\/(?:index|company|business|equipment|process|certificates|location)\.html$/;
  for (const link of document.querySelectorAll('a[href]')) {
    const href = link.getAttribute('href');
    if (!href || href.startsWith('#') || link.closest('.language-switch')) continue;
    const target = new URL(href, currentUrl);
    if (target.origin !== currentUrl.origin || !pagePath.test(target.pathname)) continue;
    target.searchParams.set('lang', locale);
    link.href = target.href;
  }

  new MutationObserver((changes) => {
    for (const change of changes) {
      if (change.type === 'characterData') translateText(change.target);
      for (const node of change.addedNodes) translateText(node);
    }
  }).observe(document.body, { subtree: true, childList: true, characterData: true });
}
