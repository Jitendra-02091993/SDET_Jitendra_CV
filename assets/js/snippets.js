/* ============================================================
   CODE ARCHITECTURE TABS & COPY — SNIPPETS.JS
   Showcases real, production-ready SDET code artifacts
   ============================================================ */

(function initCodeSnippets() {
  const tabs = document.querySelectorAll('.code-tab');
  const codeDisplay = document.getElementById('codeDisplayBlock');
  const copyBtn = document.getElementById('copyCodeBtn');

  if (!codeDisplay) return;

  const snippets = {
    fixture: `// tests/fixtures/banking-fixture.ts
import { test as base, Page, expect } from '@playwright/test';
import { MambuApiClient } from '../api/mambu-client';

type BankingFixtures = {
  authenticatedUser: Page;
  mambuApi: MambuApiClient;
};

export const test = base.extend<BankingFixtures>({
  mambuApi: async ({ request }, use) => {
    const client = new MambuApiClient(request, process.env.MAMBU_BASE_URL!);
    await use(client);
  },

  authenticatedUser: async ({ browser }, use) => {
    // Zero-Trust Session Cache: reuse storage state to skip repeated UI logins
    const context = await browser.newContext({
      storageState: '.auth/banking-teller.json',
      viewport: { width: 1440, height: 900 }
    });
    const page = await context.newPage();
    await page.goto('/dashboard/transfers');
    await expect(page.getByTestId('account-overview')).toBeVisible();
    await use(page);
    await context.close();
  }
});

export { expect } from '@playwright/test';`,

    kafka: `// tests/integration/kafka-payment-assertion.spec.ts
import { test, expect } from './fixtures/banking-fixture';
import { KafkaConsumerHelper } from '../helpers/kafka-consumer';

test('verify payment event publication & schema idempotency', async ({ authenticatedUser, mambuApi }) => {
  const kafka = new KafkaConsumerHelper({
    topic: 'payment-transactions-v2',
    groupId: 'sdet-verification-group'
  });

  const transactionPayload = {
    amount: 15000.00,
    currency: 'GBP',
    beneficiaryIban: 'GB29NWBK60161331926819',
    reference: 'INVOICE-2026-QA'
  };

  // Trigger transfer via API / UI
  const response = await mambuApi.initiateTransfer(transactionPayload);
  expect(response.status()).toBe(201);
  const { transactionId } = await response.json();

  // Validate event published on Kafka bus within 2500ms
  const event = await kafka.waitForMessage({
    predicate: (msg) => msg.transactionId === transactionId,
    timeoutMs: 2500
  });

  expect(event).toMatchObject({
    transactionId,
    status: 'SETTLED',
    complianceApproved: true
  });
});`,

    ai: `// scripts/ai-test-generator/rovo-playwright-synth.ts
import { GoogleGenAI } from '@google/genai';
import { extractOpenApiEndpoints } from './openapi-parser';

export async function generateResilientSpec(serviceSchemaPath: string) {
  const endpoints = await extractOpenApiEndpoints(serviceSchemaPath);
  const ai = new GoogleGenAI();

  const prompt = \`
    You are a Principal SDET for a high-concurrency fintech core.
    Generate resilient Playwright TypeScript end-to-end assertions for:
    \${JSON.stringify(endpoints)}
    Requirements:
    1. Zero hardcoded sleeps. Use web-first assertions expect(locator).toBeVisible().
    2. Comprehensive boundary test data: SQL injection payloads, Unicode chars, overdraft limit checks.
    3. Proper error handling and diagnostic trace attachments on failure.
  \`;

  const response = await ai.models.generateContent({
    model: 'gemini-2.5-pro',
    contents: prompt
  });

  return response.text;
}`
  };

  let activeKey = 'fixture';

  function formatHighlight(codeText) {
    // Basic clean HTML escaping
    const escaped = codeText
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');

    return escaped
      // Comments
      .replace(/(\/\/.+)/g, '<span class="syn-cmt">$1</span>')
      // Strings
      .replace(/('.+?'|".+?"|`.+?`)/g, '<span class="syn-str">$1</span>')
      // Keywords
      .replace(/\b(import|export|from|const|let|async|await|type|function|return|new)\b/g, '<span class="syn-kwd">$1</span>')
      // Types & Objects
      .replace(/\b(Page|MambuApiClient|BankingFixtures|KafkaConsumerHelper|GoogleGenAI)\b/g, '<span class="syn-type">$1</span>')
      // Numbers
      .replace(/\b(\d+)\b/g, '<span class="syn-num">$1</span>');
  }

  function renderSnippet(key) {
    activeKey = key;
    if (codeDisplay && snippets[key]) {
      codeDisplay.innerHTML = `<code>${formatHighlight(snippets[key])}</code>`;
    }
  }

  tabs.forEach(tab => {
    tab.addEventListener('click', () => {
      tabs.forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      const key = tab.getAttribute('data-snippet');
      renderSnippet(key);
    });
  });

  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const textToCopy = snippets[activeKey] || '';
      try {
        await navigator.clipboard.writeText(textToCopy);
        const originalHtml = copyBtn.innerHTML;
        copyBtn.innerHTML = `
          <svg viewBox="0 0 24 24" width="14" height="14" fill="var(--color-success)">
            <path d="M9 16.17L4.83 12l-1.42 1.41L9 19 21 7l-1.41-1.41z"/>
          </svg>
          Copied!
        `;
        if (window.showToast) window.showToast('Code snippet copied to clipboard');
        setTimeout(() => {
          copyBtn.innerHTML = originalHtml;
        }, 2000);
      } catch (err) {
        console.error('Copy failed', err);
      }
    });
  }

  // Initial render
  renderSnippet('fixture');
})();

