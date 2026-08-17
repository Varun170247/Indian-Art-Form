/**
 * WHAT CHANGED ACROSS THE AGES? - COMPARATIVE MATRIX COMPONENT
 * Interactive switcher to analyze historical transformations across dimensions.
 */

import { comparativeThemes } from '../data/comparisonsData.js';

let activeThemeId = 'materials';

export function initComparison() {
  renderThemeTabs();
  renderComparisonCard();
}

/**
 * Renders the category pill buttons
 */
function renderThemeTabs() {
  const tabsContainer = document.getElementById('comparison-tabs');
  if (!tabsContainer) return;

  tabsContainer.innerHTML = comparativeThemes.map(theme => `
    <button class="theme-tab-btn ${theme.id === activeThemeId ? 'active' : ''}" data-theme-id="${theme.id}">
      ${getThemeIconSvg(theme.icon)}
      <span>${theme.name}</span>
    </button>
  `).join('');

  tabsContainer.querySelectorAll('.theme-tab-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      activeThemeId = btn.getAttribute('data-theme-id');
      updateThemeTabsUI();
      renderComparisonCard();
    });
  });
}

function updateThemeTabsUI() {
  document.querySelectorAll('.theme-tab-btn').forEach(btn => {
    if (btn.getAttribute('data-theme-id') === activeThemeId) {
      btn.classList.add('active');
    } else {
      btn.classList.remove('active');
    }
  });
}

/**
 * Renders the active theme evolutionary analysis card
 */
function renderComparisonCard() {
  const cardContainer = document.getElementById('comparison-content-target');
  if (!cardContainer) return;

  const currentTheme = comparativeThemes.find(t => t.id === activeThemeId) || comparativeThemes[0];

  cardContainer.innerHTML = `
    <div class="comparison-theme-card">
      <div class="theme-card-header">
        <h3 class="theme-card-title">${currentTheme.name}</h3>
        <p class="theme-card-summary">${currentTheme.summary}</p>
        <p class="theme-card-description">${currentTheme.description}</p>
      </div>

      <div class="evolution-progression-grid">
        ${currentTheme.evolution.map(node => `
          <div class="evolution-node">
            <span class="node-era-badge">${node.era}</span>
            <h4 class="node-highlight-title">${node.highlight}</h4>
            <p class="node-detail-text">${node.detail}</p>
          </div>
        `).join('')}
      </div>
    </div>
  `;
}

function getThemeIconSvg(iconType) {
  switch (iconType) {
    case 'gem':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 3h12l4 6-10 12L2 9l4-6z"/><path d="M11 3 8 9l4 12 4-12-3-6"/><path d="M2 9h20"/></svg>`;
    case 'palette':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="13.5" cy="6.5" r=".5" fill="currentColor"/><circle cx="17.5" cy="10.5" r=".5" fill="currentColor"/><circle cx="8.5" cy="7.5" r=".5" fill="currentColor"/><circle cx="6.5" cy="12.5" r=".5" fill="currentColor"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.012 17.461 2 12 2z"/></svg>`;
    case 'om':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm0 18c-4.41 0-8-3.59-8-8s3.59-8 8-8 8 3.59 8 8-3.59 8-8 8z"/></svg>`;
    case 'crown':
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="m2 4 3 12h14l3-12-6 7-4-7-4 7-6-7zm3 16h14"/></svg>`;
    case 'user':
    default:
      return `<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></svg>`;
  }
}
