const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const navigation = document.querySelector('#site-nav');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const compactLayout = matchMedia('(width < 66rem)');
const root = document.documentElement;

try {
  const preference = localStorage.getItem('portfolio-theme');
  if (preference === 'light' || preference === 'dark') {
    root.dataset.theme = preference;
  }
} catch {
  // Theme selection still works when storage is unavailable.
}

function syncTheme() {
  const activeTheme = root.dataset.theme ?? (systemTheme.matches ? 'dark' : 'light');
  theme.setAttribute('aria-pressed', String(activeTheme === 'dark'));
  theme.title = activeTheme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode';
}

theme.addEventListener('click', () => {
  root.dataset.theme = theme.getAttribute('aria-pressed') === 'true' ? 'light' : 'dark';
  syncTheme();
  try {
    localStorage.setItem('portfolio-theme', root.dataset.theme);
  } catch {
    // Keep the selection for the current page.
  }
});

function syncMenu(open = false) {
  menu.hidden = !compactLayout.matches;
  menu.setAttribute('aria-expanded', String(open));
  navigation.hidden = compactLayout.matches && !open;
}

menu.addEventListener('click', (event) => {
  syncMenu(navigation.hidden);
  if (!navigation.hidden && event.detail === 0) {
    navigation.querySelector('a').focus({ preventScroll: true });
  }
});
compactLayout.addEventListener('change', () => syncMenu());
const header = document.querySelector('.site-header');
header.addEventListener('click', (event) => {
  if (compactLayout.matches && event.target.closest('a')) syncMenu();
});
header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && compactLayout.matches && !navigation.hidden) {
    syncMenu();
    menu.focus();
  }
});
header.addEventListener('focusout', (event) => {
  if (compactLayout.matches && event.relatedTarget && !header.contains(event.relatedTarget)) syncMenu();
});
document.addEventListener('click', (event) => {
  if (compactLayout.matches && !navigation.hidden && !header.contains(event.target)) syncMenu();
});

systemTheme.addEventListener('change', syncTheme);
syncTheme();
syncMenu();
theme.hidden = false;

const localTime = document.querySelector('#kochi-time');
const timeFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Kolkata', hour: 'numeric', minute: '2-digit',
});
function updateLocalTime() {
  localTime.textContent = timeFormat.format(new Date()) + ' IST';
  localTime.hidden = false;
}
updateLocalTime();
setInterval(updateLocalTime, 15000);

// Both filter controls and the disclosure share the same project list.
const projectFilters = document.querySelector('.project-filters');
const filterButtons = [...projectFilters.querySelectorAll('button')];
const projectSelect = document.getElementById('project-select');
const projectCount = document.querySelector('.project-count');
const projectCards = document.querySelectorAll('#projects [data-project-type]');
const featuredProjects = document.getElementById('project-results');
const showMore = document.getElementById('show-more-projects');
const moreProjects = document.getElementById('more-projects');
const caseStudies = document.getElementById('case-studies');

function filterProjects(category) {
  projectSelect.value = category;
  for (const button of filterButtons) {
    const selected = button.dataset.filter === category;
    button.setAttribute('aria-pressed', String(selected));
    button.tabIndex = selected ? 0 : -1;
  }

  let visible = 0;
  for (const card of projectCards) {
    card.hidden = category === 'featured'
      ? !card.hasAttribute('data-featured')
      : category !== 'all' && card.dataset.projectType !== category;
    if (!card.hidden) visible++;
    const link = card.querySelector('.case-link');
    if (link) document.getElementById(link.hash.slice(1)).hidden = card.hidden;
  }
  featuredProjects.hidden = !featuredProjects.querySelector('article:not([hidden])');
  moreProjects.hidden = !moreProjects.querySelector('article:not([hidden])');
  caseStudies.hidden = !caseStudies.querySelector('details:not([hidden])');
  projectCount.textContent = `Showing ${visible} of ${projectCards.length} projects`;

  showMore.hidden = category !== 'featured' && category !== 'all';
  showMore.setAttribute('aria-expanded', String(!moreProjects.hidden));
  showMore.querySelector('span').textContent = moreProjects.hidden
    ? 'Show more projects' : 'Show fewer projects';
}

for (const button of filterButtons) {
  const category = button.dataset.filter;
  if (category === 'all') button.textContent = `All (${projectCards.length})`;
  projectSelect.add(new Option(button.textContent, category));
  button.addEventListener('click', () => filterProjects(category));
}
projectFilters.addEventListener('keydown', event => {
  const current = filterButtons.indexOf(event.target);
  if (current < 0) return;
  let next;
  if (event.key === 'ArrowRight') next = (current + 1) % filterButtons.length;
  else if (event.key === 'ArrowLeft') next = (current - 1 + filterButtons.length) % filterButtons.length;
  else if (event.key === 'Home') next = 0;
  else if (event.key === 'End') next = filterButtons.length - 1;
  else return;
  event.preventDefault();
  filterButtons[next].focus();
  filterProjects(filterButtons[next].dataset.filter);
});
projectSelect.addEventListener('change', () => filterProjects(projectSelect.value));
showMore.addEventListener('click', () => filterProjects(moreProjects.hidden ? 'all' : 'featured'));

// With no JavaScript, all projects remain visible and the controls stay hidden.
filterProjects('featured');
projectFilters.hidden = false;
projectSelect.hidden = false;

function openCaseStudy(hash) {
  const study = document.getElementById(hash.slice(1));
  if (!study?.matches('details.case-study')) return;
  if (study.hidden) filterProjects('featured');
  study.open = true;
  study.querySelector('summary').focus({ preventScroll: true });
  study.scrollIntoView({ block: 'start' });
}

for (const link of document.querySelectorAll('.case-link')) {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    // Following the current fragment again doesn't fire hashchange.
    if (link.hash !== location.hash) return;
    event.preventDefault();
    openCaseStudy(link.hash);
  });
}

addEventListener('hashchange', () => openCaseStudy(location.hash));
openCaseStudy(location.hash);

const sectionLinks = [...navigation.querySelectorAll('a'), header.querySelector('a[href="#contact"]')];
const sections = sectionLinks.map((link) => document.getElementById(link.hash.slice(1)));

function updateCurrentSection() {
  const readingLine = header.offsetHeight + innerHeight * 0.24;
  let current = -1;
  for (const [index, section] of sections.entries()) {
    if (section.getBoundingClientRect().top > readingLine) {
      break;
    }
    current = index;
  }
  const page = document.scrollingElement;
  if (page.scrollTop > 0 && page.scrollHeight - page.scrollTop <= page.clientHeight + 2) {
    current = sections.length - 1;
  }
  for (const [index, link] of sectionLinks.entries()) {
    if (index === current) {
      link.setAttribute('aria-current', 'location');
    } else {
      link.removeAttribute('aria-current');
    }
  }
}

addEventListener('scroll', updateCurrentSection, { passive: true });
addEventListener('resize', updateCurrentSection);
updateCurrentSection();
