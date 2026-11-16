const switcher = document.querySelector('.language-switch');
const trigger = switcher.querySelector('summary');
const currentUrl = new URL(location.href);
const currentLanguage = document.documentElement.lang;
const requestedLanguage = currentUrl.searchParams.get('lang');
const languageLinks = [...switcher.querySelectorAll('a[hreflang]')];

function languageDestination(link) {
  const target = new URL(link.href);
  target.search = location.search;
  target.searchParams.delete('lang');
  target.hash = location.hash;
  return target;
}

for (const link of languageLinks) {
  link.href = languageDestination(link).href;
}

const requestedLink = languageLinks.find((link) => link.hreflang === requestedLanguage);
if (requestedLink && requestedLanguage !== currentLanguage) {
  location.replace(requestedLink.href);
}

switcher.addEventListener('click', (event) => {
  const link = event.target.closest('a[hreflang]');
  if (link) link.href = languageDestination(link).href;
});

document.addEventListener('click', (event) => {
  if (!switcher.contains(event.target)) switcher.open = false;
});

switcher.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && switcher.open) {
    switcher.open = false;
    trigger.focus();
  }
});
