const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const navigation = document.querySelector('#site-nav');
const systemTheme = matchMedia('(prefers-color-scheme: dark)');
const compactLayout = matchMedia('(max-width: 57.999rem)');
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

menu.addEventListener('click', () => syncMenu(navigation.hidden));
compactLayout.addEventListener('change', () => syncMenu());
navigation.addEventListener('click', (event) => {
  if (compactLayout.matches && event.target.closest('a')) {
    syncMenu();
    const destination = document.querySelector(event.target.hash);
    destination.setAttribute('tabindex', '-1');
    destination.focus({ preventScroll: true });
  }
});
document.querySelector('.site-header').addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && compactLayout.matches && !navigation.hidden) {
    syncMenu();
    menu.focus();
  }
});

systemTheme.addEventListener('change', syncTheme);
syncTheme();
syncMenu();
theme.hidden = false;

const projectFilters = document.querySelector('.project-filters');
const filterButtons = projectFilters.querySelectorAll('button');
const projectCards = document.querySelectorAll('.projects [data-category]');
const projectCount = document.querySelector('.project-count');
const projectGroups = document.querySelectorAll('[data-project-group]');
const projectResults = document.querySelector('#project-results');

function filterProjects(category) {
  let visible = 0;
  for (const card of projectCards) {
    card.hidden = category !== 'all' && !card.dataset.category.split(' ').includes(category);
    visible += Number(!card.hidden);
  }
  for (const button of filterButtons) {
    const selected = button.dataset.filter === category;
    button.setAttribute('aria-selected', String(selected));
    button.classList.toggle('is-active', selected);
    button.tabIndex = selected ? 0 : -1;
    if (selected) projectResults.setAttribute('aria-labelledby', button.id);
  }
  for (const group of projectGroups) {
    group.hidden = !group.querySelector('[data-category]:not([hidden])');
  }
  projectCount.textContent = `Showing ${visible} of ${projectCards.length} projects`;
}

projectFilters.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-filter]');
  if (button) {
    filterProjects(button.dataset.filter);
  }
});

projectFilters.addEventListener('keydown', (event) => {
  const current = [...filterButtons].indexOf(document.activeElement);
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

filterProjects('all');
projectFilters.hidden = false;
projectCount.hidden = false;

const caseStudyLinks = document.querySelectorAll('.case-link');
for (const link of caseStudyLinks) {
  const caseStudy = document.getElementById(link.hash.slice(1));
  link.addEventListener('click', (event) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) {
      return;
    }
    event.preventDefault();
    caseStudy.open = true;
    if (location.hash !== link.hash) {
      history.pushState(null, '', link.hash);
    }
    caseStudy.scrollIntoView();
    caseStudy.querySelector('summary').focus({ preventScroll: true });
  });
}

function openLinkedCaseStudy() {
  const target = document.getElementById(location.hash.slice(1));
  if (target?.matches('details.case-study')) {
    target.open = true;
  }
}

addEventListener('hashchange', openLinkedCaseStudy);
openLinkedCaseStudy();

const sectionLinks = [...navigation.querySelectorAll('a')];
const sections = sectionLinks.map((link) => document.getElementById(link.hash.slice(1)));
const header = document.querySelector('.site-header');

function updateCurrentSection() {
  const readingLine = (compactLayout.matches ? 0 : header.offsetHeight) + innerHeight * 0.24;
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
