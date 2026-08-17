/**
 * ARTIFACT DEEP-DIVE MODAL & INSPECTION CONTROLS
 * Provides rich academic analysis panels, image zoom, cycling navigation,
 * and keyboard accessibility.
 */

import { timelinePeriods } from '../data/timelineData.js';

// Flatten all artifacts into an indexed roster for prev/next traversal
const allArtifacts = timelinePeriods.flatMap(period => period.artifacts);

let currentArtifactIndex = 0;
let isZoomed = false;

export function initModal() {
  const overlay = document.getElementById('artifact-modal-overlay');
  const closeBtn = document.getElementById('modal-close-btn');
  const prevBtn = document.getElementById('modal-prev-btn');
  const nextBtn = document.getElementById('modal-next-btn');

  // Close on backdrop click
  if (overlay) {
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        closeArtifactModal();
      }
    });
  }

  // Close button
  if (closeBtn) {
    closeBtn.addEventListener('click', closeArtifactModal);
  }

  // Prev / Next buttons
  if (prevBtn) {
    prevBtn.addEventListener('click', () => navigateArtifact(-1));
  }
  if (nextBtn) {
    nextBtn.addEventListener('click', () => navigateArtifact(1));
  }

  // Keyboard navigation
  document.addEventListener('keydown', (e) => {
    const isModalOpen = overlay && overlay.classList.contains('active');
    if (!isModalOpen) return;

    if (e.key === 'Escape') {
      closeArtifactModal();
    } else if (e.key === 'ArrowLeft') {
      navigateArtifact(-1);
    } else if (e.key === 'ArrowRight') {
      navigateArtifact(1);
    }
  });
}

/**
 * Opens modal for specified artifact ID
 */
export function openArtifactModal(artifactId) {
  const index = allArtifacts.findIndex(a => a.id === artifactId);
  if (index === -1) return;

  currentArtifactIndex = index;
  renderModalContent(allArtifacts[currentArtifactIndex]);

  const overlay = document.getElementById('artifact-modal-overlay');
  if (overlay) {
    overlay.classList.add('active');
    document.body.style.overflow = 'hidden'; // Prevent background scrolling
  }
}

/**
 * Closes modal
 */
export function closeArtifactModal() {
  const overlay = document.getElementById('artifact-modal-overlay');
  if (overlay) {
    overlay.classList.remove('active');
    document.body.style.overflow = '';
  }
  isZoomed = false;
}

/**
 * Cycles to prev/next artifact
 */
function navigateArtifact(direction) {
  currentArtifactIndex = (currentArtifactIndex + direction + allArtifacts.length) % allArtifacts.length;
  renderModalContent(allArtifacts[currentArtifactIndex]);
}

/**
 * Renders artifact details into modal DOM
 */
function renderModalContent(artifact) {
  const container = document.getElementById('modal-content-target');
  if (!container) return;

  isZoomed = false;

  container.innerHTML = `
    <!-- Visual Display Stage -->
    <div class="modal-visual-stage" style="background: ${artifact.fallbackBg || '#1D1714'};">
      <img 
        id="modal-main-image"
        src="${artifact.image}" 
        alt="${artifact.imageAlt || artifact.name}" 
        class="modal-artifact-img" 
        onerror="this.onerror=null; this.src='https://images.unsplash.com/photo-1599839575945-a9e5af0c3fa5?auto=format&fit=crop&w=1200&q=80';"
      />
      <button class="btn-zoom-toggle" id="btn-modal-zoom" title="Toggle Zoom">
        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="11" y1="8" x2="11" y2="14"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
        <span id="zoom-text">Inspect / Zoom</span>
      </button>
    </div>

    <!-- Title & Vernacular Header -->
    <div class="modal-title-area">
      <div class="modal-period-chip">${artifact.period} • ${artifact.approxDate}</div>
      <h2 class="modal-artifact-name">${artifact.name}</h2>
      ${artifact.vernacularName ? `<div class="modal-vernacular-name">${artifact.vernacularName}</div>` : ''}
    </div>

    <!-- Specification Grid -->
    <div class="artifact-specs-grid">
      <div class="spec-item">
        <span class="spec-label">Dynasty / Civilization</span>
        <span class="spec-value">${artifact.dynasty}</span>
      </div>
      <div class="spec-item">
        <span class="spec-label">Approximate Date</span>
        <span class="spec-value">${artifact.approxDate}</span>
      </div>
      <div class="spec-item">
        <span class="spec-label">Material / Medium</span>
        <span class="spec-value">${artifact.material}</span>
      </div>
      <div class="spec-item">
        <span class="spec-label">Dimensions</span>
        <span class="spec-value">${artifact.dimensions || 'Museum Standard'}</span>
      </div>
      <div class="spec-item">
        <span class="spec-label">Artistic Technique</span>
        <span class="spec-value">${artifact.technique || 'Traditional Craftsmanship'}</span>
      </div>
      <div class="spec-item">
        <span class="spec-label">Location / Collection</span>
        <span class="spec-value">${artifact.location}</span>
      </div>
    </div>

    <!-- Historical Significance -->
    <section class="modal-section">
      <h3 class="modal-section-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm1 15h-2v-6h2v6zm0-8h-2V7h2v2z"/></svg>
        Historical Context & Significance
      </h3>
      <p class="modal-section-text">${artifact.historicalSignificance}</p>
    </section>

    <!-- Artistic Features & Style -->
    <section class="modal-section">
      <h3 class="modal-section-title">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 3c-4.97 0-9 4.03-9 9 0 2.12.74 4.07 1.97 5.61L4.35 19.4c-.39.39-.39 1.02 0 1.41.39.39 1.02.39 1.41 0l1.9-1.9C9.28 19.63 10.6 20 12 20c4.97 0 9-4.03 9-9s-4.03-9-9-9zm0 15c-3.31 0-6-2.69-6-6s2.69-6 6-6 6 2.69 6 6-2.69 6-6 6z"/></svg>
        Artistic Features & Iconography
      </h3>
      <p class="modal-section-text">${artifact.artisticFeatures}</p>
    </section>

    <!-- Did You Know? Callout -->
    <div class="did-you-know-box">
      <div class="did-you-know-icon">
        <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M9 21c0 .55.45 1 1 1h4c.55 0 1-.45 1-1v-1H9v1zm3-19C8.14 2 5 5.14 5 9c0 2.38 1.19 4.47 3 5.74V17c0 .55.45 1 1 1h6c.55 0 1-.45 1-1v-2.26c1.81-1.27 3-3.36 3-5.74 0-3.86-3.14-7-7-7zm2.85 11.1l-.85.6V16h-4v-2.3l-.85-.6C7.8 12.16 7 10.63 7 9c0-2.76 2.24-5 5-5s5 2.24 5 5c0 1.63-.8 3.16-2.15 4.1z"/></svg>
      </div>
      <div class="did-you-know-content">
        <div class="did-you-know-title">Did You Know?</div>
        <div class="did-you-know-text">${artifact.didYouKnow}</div>
      </div>
    </div>

    <!-- Verified Academic Source Link -->
    <div class="modal-citation-bar">
      <div><strong>Academic Citation:</strong> ${artifact.academicSource}</div>
      ${artifact.sourceUrl ? `
        <a href="${artifact.sourceUrl}" target="_blank" rel="noopener noreferrer" class="modal-citation-link">
          Official Institutional Source
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6M15 3h6v6M10 14L21 3"/></svg>
        </a>
      ` : ''}
    </div>
  `;

  // Attach zoom toggle
  const zoomBtn = document.getElementById('btn-modal-zoom');
  const mainImg = document.getElementById('modal-main-image');
  const zoomText = document.getElementById('zoom-text');
  
  if (zoomBtn && mainImg) {
    zoomBtn.addEventListener('click', () => {
      isZoomed = !isZoomed;
      if (isZoomed) {
        mainImg.style.transform = 'scale(1.75)';
        mainImg.style.cursor = 'zoom-out';
        if (zoomText) zoomText.textContent = 'Reset View';
      } else {
        mainImg.style.transform = 'scale(1)';
        mainImg.style.cursor = 'default';
        if (zoomText) zoomText.textContent = 'Inspect / Zoom';
      }
    });

    mainImg.addEventListener('click', () => {
      zoomBtn.click();
    });
  }
}
