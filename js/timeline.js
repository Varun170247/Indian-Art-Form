/**
 * TIMELINE RENDERER & INTERACTIVE CONTROLS
 * Handles dynamic timeline generation, search filtering, category filtering,
 * scroll observation for progress pills, and jump minimap.
 */

import { timelinePeriods } from '../data/timelineData.js';
import { openArtifactModal } from './modal.js';

let activeCategory = 'all';
let searchQuery = '';

export function initTimeline() {
  renderMinimap();
  renderTimeline();
  setupFilters();
  setupSearch();
  setupScrollObserver();
}

/**
 * Renders the quick jump minimap nodes
 */
function renderMinimap() {
  const minimapContainer = document.getElementById('timeline-minimap');
  if (!minimapContainer) return;

  minimapContainer.innerHTML = timelinePeriods.map((period, idx) => `
    <a href="#period-${period.id}" class="minimap-node" data-period-id="${period.id}" title="${period.title}">
      ${idx + 1}. ${period.title.split(' ')[0]}
    </a>
  `).join('');
}

/**
 * Renders the main chronological timeline milestones and artifact cards
 */
export function renderTimeline() {
  const container = document.getElementById('timeline-container');
  const resultsInfo = document.getElementById('search-results-info');
  if (!container) return;

  // Filter periods and artifacts based on category and search query
  let totalMatchingArtifacts = 0;
  let matchingPeriodsCount = 0;

  const filteredPeriods = timelinePeriods.map(period => {
    // Category match
    const categoryMatches = (activeCategory === 'all' || period.category === activeCategory);
    if (!categoryMatches) return null;

    // Search match on period or its artifacts
    const query = searchQuery.trim().toLowerCase();
    
    const matchingArtifacts = period.artifacts.filter(art => {
      if (!query) return true;
      return (
        art.name.toLowerCase().includes(query) ||
        (art.vernacularName && art.vernacularName.toLowerCase().includes(query)) ||
        art.material.toLowerCase().includes(query) ||
        art.location.toLowerCase().includes(query) ||
        art.historicalSignificance.toLowerCase().includes(query) ||
        art.artisticFeatures.toLowerCase().includes(query) ||
        art.dynasty.toLowerCase().includes(query)
      );
    });

    const periodMatchesQuery = !query || 
      period.title.toLowerCase().includes(query) ||
      period.historicalContext.toLowerCase().includes(query) ||
      matchingArtifacts.length > 0;

    if (periodMatchesQuery) {
      const artifactsToDisplay = query ? matchingArtifacts : period.artifacts;
      totalMatchingArtifacts += artifactsToDisplay.length;
      matchingPeriodsCount++;
      return {
        ...period,
        displayArtifacts: artifactsToDisplay
      };
    }
    return null;
  }).filter(Boolean);

  // Update results info banner if searching
  if (resultsInfo) {
    if (searchQuery.trim()) {
      resultsInfo.textContent = `Found ${totalMatchingArtifacts} artifact${totalMatchingArtifacts === 1 ? '' : 's'} across ${matchingPeriodsCount} historical period${matchingPeriodsCount === 1 ? '' : 's'}`;
    } else {
      resultsInfo.textContent = '';
    }
  }

  // Handle empty search results
  if (filteredPeriods.length === 0) {
    container.innerHTML = `
      <div class="no-results-box">
        <h3 class="no-results-title">No artifacts found matching "${escapeHtml(searchQuery)}"</h3>
        <p>Try searching for materials (e.g. "bronze", "sandstone"), dynasties ("Chola", "Mughal", "Gupta"), or specific icons ("Nataraja", "Buddha").</p>
        <button class="filter-btn active" style="margin-top: 1rem;" id="btn-reset-search">Reset Search & Filters</button>
      </div>
    `;
    const resetBtn = document.getElementById('btn-reset-search');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const searchInput = document.getElementById('timeline-search-input');
        if (searchInput) searchInput.value = '';
        searchQuery = '';
        activeCategory = 'all';
        updateFilterTabsUI();
        renderTimeline();
      });
    }
    return;
  }

  // Generate timeline markup
  container.innerHTML = filteredPeriods.map((period) => `
    <article class="period-milestone" id="period-${period.id}" data-period-number="${period.periodNumber}">
      <div class="period-marker-badge">${period.periodNumber}</div>
      
      <header class="period-header-card">
        <div class="period-meta-row">
          <span class="period-epoch-tag">${formatCategory(period.category)}</span>
          <span class="period-date-range">${period.dateRange}</span>
        </div>
        
        <h3 class="period-title">${period.title}</h3>
        <div class="period-vernacular">${period.vernacularTitle}</div>
        
        <p class="period-description">${period.shortDescription}</p>
        
        <div class="period-milestones-list">
          ${period.culturalMilestones.map(m => `
            <span class="milestone-pill">
              <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
              ${m}
            </span>
          `).join('')}
        </div>
      </header>

      <div class="artifacts-grid">
        ${period.displayArtifacts.map(art => renderArtifactCard(art, period)).join('')}
      </div>
    </article>
  `).join('');

  // Attach click listeners to cards and explore buttons
  container.querySelectorAll('.artifact-card').forEach(card => {
    card.addEventListener('click', () => {
      const artifactId = card.getAttribute('data-artifact-id');
      openArtifactModal(artifactId);
    });
  });
}

/**
 * Helper to render individual artifact card
 */
function renderArtifactCard(art, period) {
  return `
    <div class="artifact-card" data-artifact-id="${art.id}" tabindex="0" role="button" aria-label="Explore ${art.name}">
      <div class="artifact-image-container" style="background: ${art.fallbackBg || '#241D1A'};">
        <img 
          src="${art.image}" 
          alt="${art.imageAlt || art.name}" 
          class="artifact-image" 
          loading="lazy"
          onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=800&q=80';"
        />
        <div class="artifact-badge-top">${art.period}</div>
        <div class="artifact-date-badge">${art.approxDate}</div>
      </div>
      
      <div class="artifact-card-body">
        <div class="artifact-tags-row">
          <span class="artifact-tag">${art.material.split(' ')[0]}</span>
          <span class="artifact-tag">${art.dynasty.split(' ')[0]}</span>
        </div>

        <h4 class="artifact-title">${art.name}</h4>
        
        <div class="artifact-location-info">
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 21s-8-4.5-8-11.8A8 8 0 0 1 12 2a8 8 0 0 1 8 7.2c0 7.3-8 11.8-8 11.8z"/><circle cx="12" cy="10" r="3"/></svg>
          <span>${art.location.split(';')[0]}</span>
        </div>

        <p class="artifact-snippet">${art.historicalSignificance}</p>

        <div class="artifact-footer-action">
          <span class="btn-explore-artifact">
            Explore Artifact
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
          </span>
        </div>
      </div>
    </div>
  `;
}

/**
 * Filter buttons setup
 */
function setupFilters() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      activeCategory = btn.getAttribute('data-category');
      renderTimeline();
    });
  });
}

function updateFilterTabsUI() {
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(b => {
    if (b.getAttribute('data-category') === activeCategory) {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  });
}

/**
 * Instant Search Setup
 */
function setupSearch() {
  const searchInput = document.getElementById('timeline-search-input');
  const clearBtn = document.getElementById('search-clear-btn');
  if (!searchInput) return;

  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    if (clearBtn) {
      if (searchQuery.trim().length > 0) {
        clearBtn.classList.add('visible');
      } else {
        clearBtn.classList.remove('visible');
      }
    }
    renderTimeline();
  });

  if (clearBtn) {
    clearBtn.addEventListener('click', () => {
      searchInput.value = '';
      searchQuery = '';
      clearBtn.classList.remove('visible');
      renderTimeline();
      searchInput.focus();
    });
  }
}

/**
 * Intersection Observer for progress pill ("Period 4 of 10") and Minimap active state
 */
function setupScrollObserver() {
  const progressPill = document.getElementById('floating-progress-text');
  const backToTopBtn = document.getElementById('btn-back-to-top');

  window.addEventListener('scroll', () => {
    // Show back to top button after 500px scroll
    if (window.scrollY > 500) {
      backToTopBtn?.classList.add('visible');
    } else {
      backToTopBtn?.classList.remove('visible');
    }

    // Determine current visible period
    const periods = document.querySelectorAll('.period-milestone');
    let currentPeriodNum = 1;
    let currentPeriodId = 'indus-valley';

    periods.forEach(p => {
      const rect = p.getBoundingClientRect();
      if (rect.top <= 260 && rect.bottom >= 150) {
        currentPeriodNum = p.getAttribute('data-period-number');
        currentPeriodId = p.id.replace('period-', '');
      }
    });

    if (progressPill) {
      progressPill.textContent = `Period ${currentPeriodNum} of 10`;
    }

    // Highlight current node in minimap
    document.querySelectorAll('.minimap-node').forEach(node => {
      if (node.getAttribute('data-period-id') === currentPeriodId) {
        node.classList.add('current');
      } else {
        node.classList.remove('current');
      }
    });
  }, { passive: true });

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
}

function formatCategory(cat) {
  const map = {
    'ancient': 'Ancient Era',
    'classical': 'Classical Golden Age',
    'medieval': 'Medieval Era',
    'early-modern': 'Early Modern Era',
    'modern-transition': 'Colonial-Modern Transition',
    'modern': 'Modern Era',
    'contemporary': 'Contemporary Era'
  };
  return map[cat] || cat;
}

function escapeHtml(str) {
  return str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
