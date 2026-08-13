// AI Placement Coach - Content Script for LeetCode

(function () {
  'use strict';

  // Only run on LeetCode
  if (!window.location.hostname.includes('leetcode.com')) return;

  console.log('[AI Coach] Content script loaded on LeetCode');

  // Watch for submission results
  let lastSubmissionResult = null;

  // Observer for submission result changes
  const observer = new MutationObserver((mutations) => {
    for (const mutation of mutations) {
      for (const node of mutation.addedNodes) {
        if (node.nodeType !== Node.ELEMENT_NODE) continue;

        // Look for submission result elements
        const resultEl = node.querySelector?.('[data-e2e-locator="submission-result"]') ||
                         node.querySelector?.('.success__3Ai7') ||
                         node.querySelector?.('.error__2yZ');

        if (resultEl) {
          const resultText = resultEl.textContent.trim();
          if (resultText && resultText !== lastSubmissionResult) {
            lastSubmissionResult = resultText;
            detectSubmission(resultText);
          }
        }

        // Also check the node itself
        if (node.getAttribute?.('data-e2e-locator') === 'submission-result' ||
            node.classList?.contains('success__3Ai7')) {
          const resultText = node.textContent.trim();
          if (resultText && resultText !== lastSubmissionResult) {
            lastSubmissionResult = resultText;
            detectSubmission(resultText);
          }
        }
      }
    }
  });

  observer.observe(document.body, { childList: true, subtree: true });

  function detectSubmission(resultText) {
    const url = window.location.href;
    const match = url.match(/problems\/([^/]+)/);
    const problemSlug = match ? match[1].replace(/-/g, ' ') : 'Unknown Problem';
    const problemId = match ? match[1] : `lc-${Date.now()}`;

    // Determine result
    let result = 'Unknown';
    const lower = resultText.toLowerCase();
    if (lower.includes('accepted') || lower.includes('success')) {
      result = 'Accepted';
    } else if (lower.includes('wrong answer')) {
      result = 'Wrong Answer';
    } else if (lower.includes('time limit')) {
      result = 'Time Limit Exceeded';
    } else if (lower.includes('runtime error')) {
      result = 'Runtime Error';
    } else if (lower.includes('compile')) {
      result = 'Compilation Error';
    }

    if (result === 'Unknown') return;

    // Try to get the language from the page
    const langEl = document.querySelector('[data-mode]') ||
                   document.querySelector('.lang-select') ||
                   document.querySelector('[data-cy="lang-select"]');
    let language = 'Python';
    if (langEl) {
      const langText = langEl.textContent || langEl.getAttribute('data-mode') || '';
      if (langText.toLowerCase().includes('python')) language = 'Python';
      else if (langText.toLowerCase().includes('java')) language = 'Java';
      else if (langText.toLowerCase().includes('cpp') || langText.toLowerCase().includes('c++')) language = 'C++';
      else if (langText.toLowerCase().includes('javascript') || langText.toLowerCase().includes('js')) language = 'JavaScript';
      else if (langText.toLowerCase().includes('c ')) language = 'C';
    }

    // Try to get submitted code
    let code = null;
    const codeEl = document.querySelector('.CodeMirror');
    if (codeEl && codeEl.CodeMirror) {
      code = codeEl.CodeMirror.getValue();
    }

    const submissionData = {
      problemId,
      problemTitle: problemSlug,
      leetcodeUrl: url,
      leetcodeNumber: null,
      language,
      result,
      code,
      timeComplexity: null,
      spaceComplexity: null,
    };

    console.log('[AI Coach] Submission detected:', submissionData);

    // Send to background
    chrome.runtime.sendMessage({
      type: 'SUBMISSION_DETECTED',
      data: submissionData,
    });
  }

  // Also listen for URL changes (SPA navigation)
  let lastUrl = window.location.href;
  setInterval(() => {
    if (window.location.href !== lastUrl) {
      lastUrl = window.location.href;
      lastSubmissionResult = null;
    }
  }, 1000);
})();
