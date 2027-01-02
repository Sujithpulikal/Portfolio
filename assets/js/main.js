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

const select = document.getElementById('project-select');
const projectFilters = document.querySelector('.project-filters');
const filterButtons = projectFilters.querySelectorAll('button');
const projectCards = document.querySelectorAll('.projects [data-project-type]');
const projectCount = document.querySelector('.project-count');
const projectResults = document.querySelector('#project-results');

function filterProjects(category) {
  select.value = category;
  let visible = 0;
  for (const card of projectCards) {
    card.hidden = category === 'featured'
      ? !card.hasAttribute('data-featured')
      : category !== 'all' && card.dataset.projectType !== category;
    visible += Number(!card.hidden);
  }
  for (const button of filterButtons) {
    const selected = button.dataset.filter === category;
    button.setAttribute('aria-selected', String(selected));
    button.tabIndex = selected ? 0 : -1;
    if (selected) projectResults.setAttribute('aria-labelledby', button.id);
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

document.querySelector('#filter-all').textContent = `All (${projectCards.length})`;
for (const button of filterButtons) {
  select.add(new Option(button.textContent, button.dataset.filter));
}
select.addEventListener('change', () => filterProjects(select.value));
select.hidden = false;
filterProjects('featured');
projectFilters.hidden = false;

// Keep the original case studies in the document for direct links and non-JS visitors.
const dialog = document.getElementById('case-dialog');
const studies = document.getElementById('case-studies');
const heading = document.getElementById('case-heading');

if (dialog.showModal) {
  studies.hidden = true;
  const activeStudy = () => document.getElementById(location.hash.slice(1))?.closest('.case-study');

  function showStudy() {
    const study = activeStudy();
    if (!study) {
      if (dialog.open) dialog.close();
      return;
    }
    const summary = study.querySelector('summary');
    heading.textContent = summary.firstChild.textContent.trim();
    dialog.querySelector('.case-study-body')?.remove();
    const body = study.querySelector('.case-study-body').cloneNode(true);
    const subtitle = document.createElement('p');
    subtitle.className = 'case-subtitle';
    subtitle.textContent = summary.querySelector('span').textContent;
    body.prepend(subtitle);
    dialog.append(body);
    if (!dialog.open) dialog.showModal();
    dialog.scrollTop = 0;
  }

  document.querySelectorAll('.case-link').forEach(link => {
    link.setAttribute('aria-haspopup', 'dialog');
    link.addEventListener('click', event => {
      if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      history.pushState({ fromProject: true }, '', link.hash);
      showStudy();
    });
  });

  dialog.addEventListener('click', event => {
    if (event.target !== dialog) return;
    const box = dialog.getBoundingClientRect();
    if (event.clientX < box.left || event.clientX > box.right ||
        event.clientY < box.top || event.clientY > box.bottom) dialog.close();
  });
  dialog.addEventListener('close', () => {
    if (!activeStudy()) return;
    if (history.state?.fromProject) history.back();
    else {
      history.replaceState(null, '', '#projects');
      document.querySelector('#projects').scrollIntoView();
    }
  });
  addEventListener('hashchange', showStudy);
  showStudy();
}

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
