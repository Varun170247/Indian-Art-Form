/**
 * INTERACTIVE EXHIBITION PAVILION & EPOCH TIME SCRUBBER MODULE
 * Manages epoch transitions, time scrubber controls, artifact showcases,
 * and view mode toggles.
 */

import { timelinePeriods } from '../data/timelineData.js';
import { openArtifactModal } from './modal.js';
import { toggleNarration, stopNarration } from './audio.js';

let currentPeriodIndex = 0;
let currentArtifactIndexInPeriod = 0;
let currentViewMode = 'pavilion'; // 'pavilion' | 'grid' | 'comparator'

// Era comparator selection state
let comparatorEra1 = 'indus-valley';
let comparatorEra2 = 'chola-period';

export function initPavilion() {
  renderViewModeSwitcher();
  renderTimeScrubber();
  renderPavilionStage();
  renderEraComparator();
  setupViewModeListeners();
}

/**
 * Renders View Mode Switcher
 */
function renderViewModeSwitcher() {
  const container = document.getElementById('view-mode-container');
  if (!container) return;

  container.innerHTML = `
    <div class="view-mode-bar">
      <button class="view-mode-btn ${currentViewMode === 'pavilion' ? 'active' : ''}" data-view="pavilion">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 21h18M5 21V7l7-4 7 4v14M9 21v-6h6v6"/></svg>
        <span>Curated Exhibition Pavilion</span>
      </button>
      <button class="view-mode-btn ${currentViewMode === 'grid' ? 'active' : ''}" data-view="grid">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
        <span>Chronological Tapestry Grid</span>
      </button>
      <button class="view-mode-btn ${currentViewMode === 'comparator' ? 'active' : ''}" data-view="comparator">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 3h5v5M4 20L21 3M21 16v5h-5M15 15l6 6M4 4l5 5"/></svg>
        <span>Side-by-Side Era Comparator</span>
      </button>
    </div>
  `;
}

function setupViewModeListeners() {
  document.querySelectorAll('.view-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentViewMode = btn.getAttribute('data-view');
      document.querySelectorAll('.view-mode-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const pavilionSection = document.getElementById('pavilion-view-section');
      const gridSection = document.getElementById('grid-view-section');
      const comparatorSection = document.getElementById('comparator-view-section');

      if (pavilionSection) pavilionSection.style.display = currentViewMode === 'pavilion' ? 'block' : 'none';
      if (gridSection) gridSection.style.display = currentViewMode === 'grid' ? 'block' : 'none';
      if (comparatorSection) comparatorSection.style.display = currentViewMode === 'comparator' ? 'block' : 'none';
    });
  });
}

/**
 * Renders Time Scrubber Slider
 */
function renderTimeScrubber() {
  const container = document.getElementById('time-scrubber-container');
  if (!container) return;

  const currentPeriod = timelinePeriods[currentPeriodIndex];

  container.innerHTML = `
    <div class="time-scrubber-wrapper">
      <div class="scrubber-header">
        <div class="scrubber-title">
          <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          Interactive Time Scrubber
        </div>
        <div class="scrubber-year-display" id="scrubber-year-text">${currentPeriod.dateRange}</div>
      </div>

      <div class="scrubber-track-container">
        <input 
          type="range" 
          id="scrubber-slider" 
          class="scrubber-range-slider" 
          min="0" 
          max="${timelinePeriods.length - 1}" 
          value="${currentPeriodIndex}" 
          step="1"
          aria-label="Time scrubber"
        />
      </div>

      <div class="scrubber-milestones-row">
        ${timelinePeriods.map((p, idx) => `
          <button class="scrubber-node-btn ${idx === currentPeriodIndex ? 'active' : ''}" data-index="${idx}">
            ${idx + 1}. ${p.title.split(' ')[0]}
          </button>
        `).join('')}
      </div>
    </div>
  `;

  // Slider input event
  const slider = document.getElementById('scrubber-slider');
  if (slider) {
    slider.addEventListener('input', (e) => {
      setPeriodIndex(parseInt(e.target.value, 10));
    });
  }

  // Milestone node buttons
  container.querySelectorAll('.scrubber-node-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      setPeriodIndex(parseInt(btn.getAttribute('data-index'), 10));
    });
  });
}

function setPeriodIndex(index) {
  currentPeriodIndex = index;
  currentArtifactIndexInPeriod = 0;
  stopNarration();
  renderTimeScrubber();
  renderPavilionStage();
}

/**
 * Renders the Interactive Exhibition Pavilion Stage
 */
function renderPavilionStage() {
  const stage = document.getElementById('pavilion-stage-target');
  if (!stage) return;

  const period = timelinePeriods[currentPeriodIndex];
  const activeArtifact = period.artifacts[currentArtifactIndexInPeriod] || period.artifacts[0];

  stage.innerHTML = `
    <div class="pavilion-stage">
      
      <!-- Left Info Column -->
      <div class="pavilion-info-column">
        <div class="pavilion-epoch-badge">
          <span>EPOCH ${period.periodNumber} OF 10</span>
          <span>•</span>
          <span>${period.category.toUpperCase()}</span>
        </div>

        <h2 class="pavilion-title">${period.title}</h2>
        <div class="pavilion-vernacular">${period.vernacularTitle}</div>
        
        <div class="pavilion-dates">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>
          ${period.dateRange}
        </div>

        <p class="pavilion-narrative">${period.historicalContext}</p>

        <!-- Audio Guide Action -->
        <button class="btn-audio-guide" id="btn-audio-epoch">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M3 9v6h4l5 5V4L7 9H3zm13.5 3c0-1.77-1.02-3.29-2.5-4.03v8.05c1.48-.73 2.5-2.25 2.5-4.02zM14 3.23v2.06c2.89.86 5 3.54 5 6.71s-2.11 5.85-5 6.71v2.06c4.01-.91 7-4.49 7-8.77s-2.99-7.86-7-8.77z"/></svg>
          <span>Listen to Curatorial Audio Guide</span>
        </button>

        <div class="pavilion-meta-block">
          <div class="pavilion-meta-label">Geographical Epicenters</div>
          <div class="pavilion-hubs-list">${period.geographicalHubs}</div>

          <div class="pavilion-meta-label">Pioneering Milestones</div>
          <div class="period-milestones-list">
            ${period.culturalMilestones.map(m => `
              <span class="milestone-pill">
                <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l3.09 6.26L22 9.27l-5 4.87 1.18 6.88L12 17.77l-6.18 3.25L7 14.14 2 9.27l6.91-1.01L12 2z"/></svg>
                ${m}
              </span>
            `).join('')}
          </div>
        </div>
      </div>

      <!-- Right Showcase Column -->
      <div class="pavilion-showcase-column">
        
        <!-- Artifact Selector Tabs -->
        <div class="showcase-selector-tabs">
          ${period.artifacts.map((art, idx) => `
            <button class="showcase-thumb-btn ${idx === currentArtifactIndexInPeriod ? 'active' : ''}" data-art-idx="${idx}">
              <img src="${art.image}" class="showcase-thumb-img" alt="${art.name}" onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=100&q=80';"/>
              <span>${art.name.split(' ')[0]}</span>
            </button>
          `).join('')}
        </div>

        <!-- Featured Display Stage -->
        <div class="featured-artifact-stage">
          <div class="featured-img-box">
            <img 
              src="${activeArtifact.image}" 
              alt="${activeArtifact.imageAlt || activeArtifact.name}" 
              class="featured-main-image"
              onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=800&q=80';"
            />
          </div>

          <div class="featured-info-box">
            <h3 class="featured-title">${activeArtifact.name}</h3>
            
            <div class="featured-specs-row">
              <span>${activeArtifact.material}</span>
              <span>•</span>
              <span>${activeArtifact.approxDate}</span>
              <span>•</span>
              <span>${activeArtifact.dynasty}</span>
            </div>

            <!-- Hotspots if present -->
            ${activeArtifact.hotspots ? `
              <div class="hotspots-row">
                ${activeArtifact.hotspots.map(h => `
                  <span class="hotspot-chip" title="${h.text}">
                    ✦ ${h.title}
                  </span>
                `).join('')}
              </div>
            ` : ''}

            <p class="featured-desc">${activeArtifact.historicalSignificance}</p>

            <div class="featured-actions-row">
              <button class="btn-inspect-pavilion" id="btn-inspect-active">
                <span>Deep-Dive Inspection</span>
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M5 12h14M12 5l7 7-7 7"/></svg>
              </button>
              
              <span style="font-size: 0.82rem; color: var(--text-muted);">
                ${currentArtifactIndexInPeriod + 1} of ${period.artifacts.length} in this epoch
              </span>
            </div>
          </div>
        </div>

      </div>

    </div>
  `;

  // Attach audio button event
  const audioBtn = document.getElementById('btn-audio-epoch');
  if (audioBtn) {
    audioBtn.addEventListener('click', () => {
      const narrativeText = `${period.title}. ${period.dateRange}. ${period.historicalContext}. Featured masterpiece: ${activeArtifact.name}. ${activeArtifact.historicalSignificance}`;
      toggleNarration(narrativeText, audioBtn);
    });
  }

  // Attach tab switching events
  stage.querySelectorAll('.showcase-thumb-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      currentArtifactIndexInPeriod = parseInt(btn.getAttribute('data-art-idx'), 10);
      renderPavilionStage();
    });
  });

  // Attach deep-dive button
  const inspectBtn = document.getElementById('btn-inspect-active');
  if (inspectBtn) {
    inspectBtn.addEventListener('click', () => {
      openArtifactModal(activeArtifact.id);
    });
  }
}

/**
 * Renders the Side-by-Side Era Comparator Tool
 */
function renderEraComparator() {
  const container = document.getElementById('comparator-tool-target');
  if (!container) return;

  const p1 = timelinePeriods.find(p => p.id === comparatorEra1) || timelinePeriods[0];
  const p2 = timelinePeriods.find(p => p.id === comparatorEra2) || timelinePeriods[3];

  container.innerHTML = `
    <div class="era-comparator-tool">
      
      <div class="comparator-selectors-row">
        <div class="era-select-wrapper">
          <label>Compare First Era:</label>
          <select class="era-select-dropdown" id="select-era-1">
            ${timelinePeriods.map(p => `
              <option value="${p.id}" ${p.id === comparatorEra1 ? 'selected' : ''}>${p.periodNumber}. ${p.title} (${p.dateRange})</option>
            `).join('')}
          </select>
        </div>

        <div class="comparator-vs-badge">VS</div>

        <div class="era-select-wrapper">
          <label>Compare Second Era:</label>
          <select class="era-select-dropdown" id="select-era-2">
            ${timelinePeriods.map(p => `
              <option value="${p.id}" ${p.id === comparatorEra2 ? 'selected' : ''}>${p.periodNumber}. ${p.title} (${p.dateRange})</option>
            `).join('')}
          </select>
        </div>
      </div>

      <div class="comparison-dual-panels">
        
        <!-- Panel 1 -->
        <div class="dual-panel">
          <h3 class="dual-panel-title">${p1.title}</h3>
          <div class="dual-panel-dates">${p1.dateRange} • ${p1.vernacularTitle}</div>
          
          <div class="dual-spec-block">
            <div class="dual-spec-label">Historical Context</div>
            <div class="dual-spec-val">${p1.historicalContext}</div>
          </div>

          <div class="dual-spec-block">
            <div class="dual-spec-label">Key Craft &amp; Material Innovations</div>
            <div class="dual-spec-val">${p1.culturalMilestones.join(' • ')}</div>
          </div>

          <div class="dual-spec-block">
            <div class="dual-spec-label">Geographical Epicenters</div>
            <div class="dual-spec-val">${p1.geographicalHubs}</div>
          </div>

          <div class="dual-spec-block">
            <div class="dual-spec-label">Featured Masterpieces</div>
            <div class="dual-spec-val">${p1.artifacts.map(a => a.name).join(', ')}</div>
          </div>
        </div>

        <!-- Panel 2 -->
        <div class="dual-panel">
          <h3 class="dual-panel-title">${p2.title}</h3>
          <div class="dual-panel-dates">${p2.dateRange} • ${p2.vernacularTitle}</div>
          
          <div class="dual-spec-block">
            <div class="dual-spec-label">Historical Context</div>
            <div class="dual-spec-val">${p2.historicalContext}</div>
          </div>

          <div class="dual-spec-block">
            <div class="dual-spec-label">Key Craft &amp; Material Innovations</div>
            <div class="dual-spec-val">${p2.culturalMilestones.join(' • ')}</div>
          </div>

          <div class="dual-spec-block">
            <div class="dual-spec-label">Geographical Epicenters</div>
            <div class="dual-spec-val">${p2.geographicalHubs}</div>
          </div>

          <div class="dual-spec-block">
            <div class="dual-spec-label">Featured Masterpieces</div>
            <div class="dual-spec-val">${p2.artifacts.map(a => a.name).join(', ')}</div>
          </div>
        </div>

      </div>

    </div>
  `;

  // Attach change events
  const sel1 = document.getElementById('select-era-1');
  const sel2 = document.getElementById('select-era-2');

  if (sel1) {
    sel1.addEventListener('change', (e) => {
      comparatorEra1 = e.target.value;
      renderEraComparator();
    });
  }

  if (sel2) {
    sel2.addEventListener('change', (e) => {
      comparatorEra2 = e.target.value;
      renderEraComparator();
    });
  }
}
