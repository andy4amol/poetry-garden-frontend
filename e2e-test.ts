import { chromium, Browser, Page, ConsoleMessage } from 'playwright';

const BASE_URL = 'http://localhost:3000';
const pages = [
  { path: '/', name: 'Home (首页)' },
  { path: '/poems', name: 'Poems List (诗词列表)' },
  { path: '/poems/1', name: 'Poem Detail (诗词详情)' },
  { path: '/ci', name: 'Ci List (词列表)' },
  { path: '/ci/1', name: 'Ci Detail (词详情)' },
  { path: '/prose', name: 'Prose List (古文列表)' },
  { path: '/prose/1', name: 'Prose Detail (古文详情)' },
  { path: '/authors', name: 'Authors List (作者列表)' },
  { path: '/authors/1', name: 'Author Detail (作者详情)' },
  { path: '/collections', name: 'Collections (收藏页)' },
  { path: '/search', name: 'Search (搜索页)' },
  { path: '/login', name: 'Login (登录页)' },
  { path: '/register', name: 'Register (注册页)' },
  { path: '/discover', name: 'Discover (发现页)' },
  { path: '/classical', name: 'Classical (经典页)' },
];

interface TestResult {
  page: string;
  status: 'PASS' | 'FAIL' | 'ERROR';
  loaded: boolean;
  title?: string;
  consoleErrors: string[];
  apiErrors: string[];
  issues: string[];
  navigation: string[];
}

async function testPage(page: Page, url: string, name: string): Promise<TestResult> {
  const result: TestResult = {
    page: name,
    status: 'PASS',
    loaded: false,
    consoleErrors: [],
    apiErrors: [],
    issues: [],
    navigation: [],
  };

  const consoleHandler = (msg: ConsoleMessage) => {
    if (msg.type() === 'error') {
      result.consoleErrors.push(`[Console Error] ${msg.text()}`);
    }
  };

  page.on('console', consoleHandler);

  try {
    console.log(`\n  Testing: ${name} (${url})`);

    const response = await page.goto(url, { waitUntil: 'networkidle', timeout: 30000 });

    if (!response) {
      result.status = 'ERROR';
      result.issues.push('No response received');
      return result;
    }

    result.loaded = true;

    // Check HTTP status
    const status = response.status();
    if (status === 404) {
      result.status = 'FAIL';
      result.issues.push('Page returned 404 Not Found');
    } else if (status >= 500) {
      result.status = 'FAIL';
      result.issues.push(`Server error: HTTP ${status}`);
    }

    // Get page title
    result.title = await page.title();

    // Wait a bit for any dynamic content
    await page.waitForTimeout(1000);

    // Check for error text on page
    const bodyText = await page.textContent('body');
    if (bodyText?.includes('404') && bodyText?.includes('not found')) {
      result.issues.push('Page shows 404 content');
    }
    if (bodyText?.includes('Error') || bodyText?.includes('error')) {
      const errorMatches = bodyText?.match(/Error[:\s]+([^\n]+)/g);
      if (errorMatches) {
        result.issues.push(...errorMatches.slice(0, 3));
      }
    }

    // Check for API errors in page
    const apiErrorElements = await page.locator('text=/error|failed|Error/i').count();
    if (apiErrorElements > 0) {
      result.apiErrors.push(`Found ${apiErrorElements} error-related elements`);
    }

    // Check for visible content
    const visibleContent = await page.locator('body').textContent();
    if (!visibleContent || visibleContent.length < 50) {
      result.issues.push('Page appears to have minimal or no content');
    }

    // Try to find navigation links
    const navLinks = await page.locator('nav a, header a, .card a').count();
    if (navLinks > 0) {
      result.navigation.push(`Found ${navLinks} navigation/link elements`);
    }

  } catch (error) {
    result.status = 'ERROR';
    result.issues.push(`Exception: ${(error as Error).message}`);
  }

  page.off('console', consoleHandler);

  return result;
}

async function main() {
  console.log('='.repeat(80));
  console.log('Chinese Poetry Frontend - E2E Test Report');
  console.log('='.repeat(80));
  console.log(`\nTesting ${pages.length} pages against backend at http://localhost:8000\n`);

  const browser: Browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  const page = await context.newPage();

  // Enable request interception to catch API errors
  page.on('requestfailed', request => {
    console.log(`  [Network Error] ${request.url()} - ${request.failure()?.errorText}`);
  });

  const results: TestResult[] = [];

  for (const { path, name } of pages) {
    const result = await testPage(page, `${BASE_URL}${path}`, name);
    results.push(result);
  }

  await browser.close();

  // Print detailed results
  console.log('\n');
  console.log('='.repeat(80));
  console.log('DETAILED RESULTS');
  console.log('='.repeat(80));

  for (const r of results) {
    console.log(`\n[${r.status}] ${r.page}`);
    console.log(`  - URL: ${BASE_URL}${pages.find(p => p.name === r.page)?.path}`);
    console.log(`  - Loaded: ${r.loaded ? 'Yes' : 'No'}`);
    console.log(`  - Title: ${r.title || 'N/A'}`);

    if (r.consoleErrors.length > 0) {
      console.log(`  - Console Errors (${r.consoleErrors.length}):`);
      r.consoleErrors.slice(0, 5).forEach(e => console.log(`      ${e}`));
    }

    if (r.apiErrors.length > 0) {
      console.log(`  - API Errors: ${r.apiErrors.join(', ')}`);
    }

    if (r.issues.length > 0) {
      console.log(`  - Issues (${r.issues.length}):`);
      r.issues.forEach(i => console.log(`      - ${i}`));
    }

    if (r.navigation.length > 0) {
      console.log(`  - Navigation: ${r.navigation.join(', ')}`);
    }

    if (r.status === 'PASS' && r.issues.length === 0 && r.consoleErrors.length === 0) {
      console.log(`  - Status: OK`);
    }
  }

  // Summary
  console.log('\n');
  console.log('='.repeat(80));
  console.log('SUMMARY');
  console.log('='.repeat(80));

  const passCount = results.filter(r => r.status === 'PASS').length;
  const failCount = results.filter(r => r.status === 'FAIL').length;
  const errorCount = results.filter(r => r.status === 'ERROR').length;
  const totalIssues = results.reduce((acc, r) => acc + r.issues.length + r.consoleErrors.length, 0);

  console.log(`  Total Pages Tested: ${results.length}`);
  console.log(`  Passed: ${passCount}`);
  console.log(`  Failed: ${failCount}`);
  console.log(`  Errors: ${errorCount}`);
  console.log(`  Total Issues Found: ${totalIssues}`);

  // Pages with issues
  const pagesWithIssues = results.filter(r => r.issues.length > 0 || r.consoleErrors.length > 0);
  if (pagesWithIssues.length > 0) {
    console.log('\n  Pages with issues:');
    pagesWithIssues.forEach(r => {
      console.log(`    - ${r.page} (${r.issues.length + r.consoleErrors.length} issues)`);
    });
  }

  console.log('\n' + '='.repeat(80));
  console.log('TEST COMPLETE');
  console.log('='.repeat(80) + '\n');

  return results;
}

main().catch(console.error);
