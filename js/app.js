/**
 * INDIAN ART THROUGH THE AGES - MAIN APPLICATION ENTRY POINT
 */

import { initTheme } from './theme.js';
import { initAudio } from './audio.js';
import { initPavilion } from './pavilion.js';
import { initTimeline } from './timeline.js';
import { initModal } from './modal.js';
import { initComparison } from './comparison.js';
import { initPrintHelper } from './printHelper.js';

document.addEventListener('DOMContentLoaded', () => {
  // 1. Initialize Theme Engine (Midnight Gallery / Sandstone Parchment)
  initTheme();

  // 2. Initialize Audio Narration Engine
  initAudio();

  // 3. Initialize Interactive Exhibition Pavilion & Time Scrubber
  initPavilion();

  // 4. Initialize Chronological Tapestry Grid & Search Filter
  initTimeline();

  // 5. Initialize Artifact Lightbox Deep-Dive Modal
  initModal();

  // 6. Initialize "What Changed Across the Ages?" Matrix
  initComparison();

  // 7. Initialize Academic Print Helper
  initPrintHelper();

  // Setup UI Navigation & Scroll Listeners
  setupStickyHeader();
  setupSmoothScroll();
});

/**
 * Adds background blur and border to header on scroll
 */
function setupStickyHeader() {
  const header = document.querySelector('.site-header');
  if (!header) return;

  window.addEventListener('scroll', () => {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }
  }, { passive: true });
}

/**
 * Handles smooth scrolling for in-page anchors
 */
function setupSmoothScroll() {
  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#' || !targetId) return;

      const targetElement = document.querySelector(targetId);
      if (targetElement) {
        e.preventDefault();
        targetElement.scrollIntoView({
          behavior: 'smooth',
          block: 'start'
        });
      }
    });
  });
}
