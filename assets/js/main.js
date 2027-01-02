const theme = document.querySelector('#theme');
const menu = document.querySelector('#menu');
const navigation = document.querySelector('#site-nav');
const compactLayout = matchMedia('(width < 66rem)');
const root = document.documentElement;
const kochiTimeZone = 'Asia/Kolkata';
const kochiHourFormat = new Intl.DateTimeFormat('en-GB', {
  timeZone: kochiTimeZone, hour: 'numeric', hourCycle: 'h23',
});

try {
  const preference = localStorage.getItem('portfolio-theme');
  if (['auto', 'light', 'dark'].includes(preference)) {
    theme.value = preference;
  }
} catch {
  // Theme selection still works when storage is unavailable.
}

function syncTheme(now = new Date()) {
  let activeTheme = theme.value;
  if (activeTheme === 'auto') {
    const kochiHour = Number(kochiHourFormat.format(now));
    activeTheme = kochiHour >= 6 && kochiHour < 18 ? 'light' : 'dark';
  }
  if (root.dataset.theme !== activeTheme) root.dataset.theme = activeTheme;
}

theme.addEventListener('change', () => {
  syncTheme();
  try {
    localStorage.setItem('portfolio-theme', theme.value);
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

syncMenu();

const localTime = document.querySelector('#kochi-time');
const timeFormat = new Intl.DateTimeFormat('en-US', {
  timeZone: kochiTimeZone, hour: 'numeric', minute: '2-digit',
});
function updateLocalTime() {
  const now = new Date();
  localTime.textContent = timeFormat.format(now) + ' IST';
  localTime.hidden = false;
  syncTheme(now);
}
updateLocalTime();
theme.closest('.theme-picker').hidden = false;
setInterval(updateLocalTime, 15000);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) updateLocalTime();
});

// Keep the filters and project disclosure in sync.
const projectFilters = document.querySelector('.project-filters');
const filterButtons = [...projectFilters.querySelectorAll('button')];
const projectSelect = document.getElementById('project-select');
const projectCount = document.querySelector('.project-count');
const projectCards = document.querySelectorAll('#projects [data-project-type]');
const featuredProjects = document.getElementById('project-results');
const showMoreProjects = document.getElementById('show-more-projects');
const moreProjects = document.getElementById('more-projects');
const caseStudies = document.getElementById('case-studies');
const caseDialog = document.getElementById('case-dialog');
const modalSupported = typeof caseDialog.showModal === 'function';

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
  showMoreProjects.hidden = category !== 'featured' && category !== 'all';
  showMoreProjects.setAttribute('aria-expanded', String(!moreProjects.hidden));
  showMoreProjects.querySelector('span').textContent = moreProjects.hidden ? 'Show more projects' : 'Show fewer projects';
  caseStudies.hidden = modalSupported || !caseStudies.querySelector('details:not([hidden])');
  projectCount.textContent = `Showing ${visible} of ${projectCards.length} projects`;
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
showMoreProjects.addEventListener('click', () => filterProjects(moreProjects.hidden ? 'all' : 'featured'));

// With no JavaScript, all projects remain visible and the controls stay hidden.
filterProjects('featured');
projectFilters.hidden = false;
projectSelect.hidden = false;

function activeCaseStudy() {
  const study = document.getElementById(location.hash.slice(1));
  return study?.matches('details.case-study') ? study : null;
}

let caseStudyTrigger;
function restoreCaseStudyFocus() {
  caseStudyTrigger?.focus({ preventScroll: true });
  caseStudyTrigger = null;
}

function showCaseStudy() {
  const study = activeCaseStudy();
  if (!study) {
    if (caseDialog.open) caseDialog.close();
    else restoreCaseStudyFocus();
    return;
  }

  const summary = study.querySelector('summary');
  if (!modalSupported) {
    if (study.hidden) filterProjects('featured');
    study.open = true;
    summary.focus({ preventScroll: true });
    study.scrollIntoView({ block: 'start' });
    return;
  }

  caseDialog.querySelector('#case-heading').textContent = summary.firstChild.textContent.trim();
  caseDialog.querySelector('#case-subtitle').textContent = summary.querySelector('span').textContent;
  const content = study.querySelector('.case-study-body').cloneNode(true);
  caseDialog.querySelector('#case-dialog-content').replaceChildren(...content.childNodes);
  if (!caseDialog.open) caseDialog.showModal();
  caseDialog.scrollTop = 0;
}

for (const link of document.querySelectorAll('.case-link')) {
  if (modalSupported) link.setAttribute('aria-haspopup', 'dialog');
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (!modalSupported && link.hash !== location.hash) return;
    event.preventDefault();
    if (modalSupported) {
      caseStudyTrigger = link;
      if (link.hash !== location.hash) history.pushState({ portfolioCaseStudy: true }, '', link.hash);
    }
    showCaseStudy();
  });
}

caseDialog.addEventListener('click', event => {
  if (event.target !== caseDialog) return;
  const { left, right, top, bottom } = caseDialog.getBoundingClientRect();
  if (event.clientX < left || event.clientX > right ||
      event.clientY < top || event.clientY > bottom) caseDialog.close();
});

caseDialog.addEventListener('close', () => {
  if (caseDialog.open) return;
  if (!activeCaseStudy()) {
    restoreCaseStudyFocus();
    return;
  }
  if (history.state?.portfolioCaseStudy) {
    // Restore focus once the previous URL and scroll position are back.
    history.back();
  } else {
    caseStudyTrigger = null;
    history.replaceState(history.state, '', '#projects');
    document.getElementById('projects-heading').focus({ preventScroll: true });
    document.getElementById('projects').scrollIntoView({ block: 'start' });
  }
});

addEventListener('hashchange', showCaseStudy);
showCaseStudy();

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
