/* ============================================================
   INTERACTIVE SDET TEST RUNNER SIMULATOR — TEST-RUNNER.JS
   Demonstrates real-time automation execution, assertions,
   and test metrics right inside the hero section.
   ============================================================ */

(function initTestRunner() {
  const runBtn = document.getElementById('runTestSuiteBtn');
  const testList = document.getElementById('testRunnerList');
  const suiteStats = document.getElementById('suiteStatsText');
  const runnerStatus = document.getElementById('runnerStatusText');

  if (!runBtn || !testList) return;

  const testSpecs = [
    {
      name: 'Verify Zero-Trust Auth & MFA Session',
      type: 'Playwright E2E',
      duration: '42ms'
    },
    {
      name: 'Validate Mambu Core Ledger Invariant Balance',
      type: 'REST API',
      duration: '28ms'
    },
    {
      name: 'AML Watchlist Screening via ComplyAdvantage',
      type: 'Compliance',
      duration: '65ms'
    },
    {
      name: 'Kafka Payment Event Pipeline Idempotency',
      type: 'Event Stream',
      duration: '31ms'
    },
    {
      name: 'Multi-Currency Settlement & Reconciliation',
      type: 'BDD Spec',
      duration: '54ms'
    }
  ];

  let isExecuting = false;

  function renderInitialTests() {
    testList.innerHTML = testSpecs.map(test => `
      <div class="test-item passed">
        <div class="test-meta">
          <span class="test-icon">
            <svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor">
              <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
            </svg>
          </span>
          <span class="test-title" title="${test.name}">${test.name}</span>
        </div>
        <span class="test-duration">${test.duration}</span>
      </div>
    `).join('');
  }

  async function executeTestSuite() {
    if (isExecuting) return;
    isExecuting = true;
    runBtn.disabled = true;
    runBtn.innerHTML = `
      <svg class="spin-icon" viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2">
        <path d="M21 12a9 9 0 1 1-6.219-8.56"/>
      </svg>
      Executing Matrix...
    `;

    if (suiteStats) suiteStats.textContent = 'Simulating sample tests...';
    if (runnerStatus) runnerStatus.textContent = 'Simulating a sample test run...';

    // Reset items to pending state
    testList.innerHTML = testSpecs.map(test => `
      <div class="test-item">
        <div class="test-meta">
          <span class="test-icon" style="color: var(--text-dim);">○</span>
          <span class="test-title" title="${test.name}">${test.name}</span>
        </div>
        <span class="test-duration" style="opacity: 0.5;">queued</span>
      </div>
    `).join('');

    const items = testList.querySelectorAll('.test-item');

    for (let i = 0; i < testSpecs.length; i++) {
      const item = items[i];
      const spec = testSpecs[i];

      // Mark as actively executing
      item.classList.add('running');
      item.querySelector('.test-icon').innerHTML = `
        <span style="display:inline-block; animation: pulseRipple 1s infinite; width:8px; height:8px; background:var(--color-primary); border-radius:50%;"></span>
      `;
      item.querySelector('.test-duration').textContent = 'evaluating...';
      if (runnerStatus) runnerStatus.textContent = `Executing [${spec.type}] ${spec.name}`;

      // Delay to simulate realistic execution
      await new Promise(r => setTimeout(r, 220 + Math.random() * 150));

      // Mark as passed
      item.classList.remove('running');
      item.classList.add('passed');
      item.querySelector('.test-icon').innerHTML = `
        <svg viewBox="0 0 24 24" width="16" height="16" fill="var(--color-success)">
          <path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-2 15l-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8l-9 9z"/>
        </svg>
      `;
      item.querySelector('.test-duration').textContent = spec.duration;

      if (suiteStats) suiteStats.textContent = `Passed ${i + 1}/${testSpecs.length} tests`;
    }

    if (suiteStats) suiteStats.textContent = 'Demo: 5 sample scenarios completed';
    if (runnerStatus) runnerStatus.textContent = 'Demo complete. These results are simulated, not from CI.';

    runBtn.disabled = false;
    runBtn.innerHTML = `
      <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor">
        <path d="M8 5v14l11-7z"/>
      </svg>
      Replay Demo
    `;
    isExecuting = false;
  }

  renderInitialTests();
  runBtn.addEventListener('click', executeTestSuite);
})();

