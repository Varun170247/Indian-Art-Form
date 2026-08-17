/**
 * PRINT TIMELINE & HARDCOPY SUBMISSION HELPER
 * Prepares the DOM for A4 academic submission formatting and triggers native print.
 */

import { timelinePeriods } from '../data/timelineData.js';
import { renderTimeline } from './timeline.js';

export function initPrintHelper() {
  const printBtnHeader = document.getElementById('btn-print-header');
  const printBtnHero = document.getElementById('btn-print-hero');

  if (printBtnHeader) {
    printBtnHeader.addEventListener('click', triggerPrintFlow);
  }
  if (printBtnHero) {
    printBtnHero.addEventListener('click', triggerPrintFlow);
  }

  // Handle beforeprint and afterprint events
  window.addEventListener('beforeprint', () => {
    preparePrintDocument();
  });
}

function triggerPrintFlow() {
  preparePrintDocument();
  // Small delay to ensure all assets and styles calculate correctly
  setTimeout(() => {
    window.print();
  }, 150);
}

function preparePrintDocument() {
  // Ensure the print header has current submission date if not already populated
  const dateField = document.getElementById('print-submission-date');
  if (dateField && (!dateField.textContent || dateField.textContent === 'Auto Date')) {
    const today = new Date();
    dateField.textContent = today.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric'
    });
  }

  // If a filter was active, ensure all periods are rendered for the hardcopy
  const filterBtns = document.querySelectorAll('.filter-btn');
  filterBtns.forEach(b => {
    if (b.getAttribute('data-category') === 'all') {
      b.classList.add('active');
    } else {
      b.classList.remove('active');
    }
  });

  const searchInput = document.getElementById('timeline-search-input');
  if (searchInput) searchInput.value = '';
}
