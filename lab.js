'use strict';
(() => {
  const el = (tag, text, css) => {
    const node = document.createElement(tag);
    if (text != null) node.textContent = text;
    if (css) node.className = css;
    return node;
  };

  // Keep the short profile in sync with the full experience and project listings.
  jobs.forEach((job, i) => {
    const block = el('article');
    block.append(el('b', job.name), el('small', job.dates), el('div', job.role), el('p', job.work[i === 0 ? 2 : 0]));
    $('#brief-jobs').append(block);
  });
  projects.forEach(project => {
    const link = el('a', project.title);
    link.href = github + '/' + project.repo;
    link.target = '_blank';
    link.rel = 'noopener';
    $('#brief-projects').append(link);
  });
  $('#recruiter').addEventListener('close', () => { $('#recruiter').scrollTop = 0; });

  const tabs = $$('#lab-tabs button');
  function selectView(view, focus = false) {
    for (const tab of tabs) {
      const id = tab.getAttribute('aria-controls');
      const active = view === id;
      tab.setAttribute('aria-selected', active);
      tab.tabIndex = active ? 0 : -1;
      document.getElementById(id).hidden = !active;
      if (active && focus) tab.focus({preventScroll: true});
    }
  }
  function jumpTo(view) {
    selectView(view, true);
    $('#lab').scrollIntoView({block: 'start'});
  }
  tabs.forEach((tab, i) => {
    tab.onclick = () => selectView(tab.getAttribute('aria-controls'));
    tab.onkeydown = event => {
      const next = {ArrowLeft:(i+tabs.length-1)%tabs.length, ArrowRight:(i+1)%tabs.length, Home:0, End:tabs.length-1}[event.key];
      if (next == null) return;
      event.preventDefault();
      selectView(tabs[next].getAttribute('aria-controls'), true);
    };
  });
  for (const [names, panel] of Object.entries({'lab playground':'playground', 'architecture framework':'architecture', 'ai':'ai-checks'})) {
    register(names, () => { selectView(panel); return go('lab'); });
  }
  register('impact', () => go('impact'));
  register('recruiter', () => { shell.close(); openModal('recruiter'); return 'Opened recruiter mode'; });

  // Browser demo. A static copy also allows double-clicking the extracted HTML offline.
  const fixture = {"orderId":"ORD-1042","currency":"INR","status":"paid","items":[{"name":"Desk mat","qty":1,"price":1200},{"name":"Cable clips","qty":2,"price":150}],"total":1500};
  const copyOrder = () => JSON.parse(JSON.stringify(fixture));
  const sum = items => items.reduce((n, item) => n + item.qty * item.price, 0);
  const money = value => '₹' + value.toLocaleString('en-IN');
  const scenario = $('#scenario'), app = $('#sample-app'), run = $('#run-tests');
  const report = $('#get-report'), inspect = $('#inspect-order');
  let latest, payload;

  function renderReceipt(order, wrongTotal) {
    $('#sample-path').textContent = 'demo / orders';
    const header = el('div', null, 'receipt-heading');
    header.innerHTML = icon('bag');
    header.append(el('b', 'Order ' + order.orderId.slice(4)), el('span', order.status));
    const lines = order.items.map(item => {
      const line = el('div', null, 'receipt-row');
      line.append(el('span', item.name + ' × ' + item.qty), el('span', money(item.qty * item.price)));
      return line;
    });
    const total = el('div', null, 'receipt-total');
    const output = el('b', money(order.total + (wrongTotal ? 150 : 0)));
    output.id = 'receipt-amount';
    total.append(el('span', 'Total'), output);
    app.replaceChildren(header, ...lines, total);
  }
  function renderLogin() {
    $('#sample-path').textContent = 'demo / sign-in';
    const view = el('div', null, 'demo-login');
    view.innerHTML = icon('bag');
    const signIn = el('button', 'Sign in as demo user');
    signIn.onclick = () => {
      $('#sample-path').textContent = 'demo / orders';
      app.replaceChildren(el('div','Loading sample order…','demo-login'));
    };
    view.append(el('b','Order history'), signIn);
    app.replaceChildren(view);
    return signIn;
  }
  const checks = [
    ['Sign-in screen', 'Look for the sign-in button'],
    ['Demo session', 'Open the order history'],
    ['API response', 'Verify the order fields'],
    ['Displayed total', 'Add up the items and check the screen'],
    ['Saved total', 'Compare the record with the response']
  ];
  const rows = checks.map(([title]) => {
    const item = el('li');
    item.append(el('span', null, 'verdict'), el('div'));
    item.lastChild.append(el('b', title), el('small'));
    $('#check-list').append(item);
    return item;
  });
  function showResult(row, status, message) {
    row.dataset.state = status;
    const badge = row.querySelector('.verdict');
    badge.innerHTML = status === 'passed' ? icon('tick') : status === 'failed' ? icon('close') : '';
    badge.setAttribute('aria-label', status);
    badge.setAttribute('role', 'img');
    row.querySelector('small').textContent = message;
  }
  function resetRun() {
    latest = null;
    payload = null;
    report.hidden = inspect.hidden = true;
    $('#run-status').textContent = 'Ready';
    $('#run-time').textContent = 'Runs in this browser';
    $('.run-progress i').style.width = '0';
    checks.forEach((check, i) => showResult(rows[i], 'queued', check[1]));
    renderReceipt(fixture, scenario.value === 'ui');
  }
  scenario.onchange = resetRun;
  resetRun();

  async function loadOrder() {
    if (location.protocol === 'file:') return {data:copyOrder(), source:'Embedded sample'};
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 4000);
    try {
      const res = await fetch('./sample-order.json', {signal:controller.signal});
      if (!res.ok) throw Error('Sample response unavailable');
      return {data:await res.json(), source:'sample-order.json'};
    } catch {
      return {data:copyOrder(), source:'Embedded sample (offline fallback)'};
    } finally { clearTimeout(timer); }
  }

  run.onclick = async () => {
    if (run.disabled) return;
    resetRun();
    run.disabled = scenario.disabled = true;
    const fault = scenario.value;
    const store = new Map([[fixture.orderId, fault === 'db' ? 1350 : fixture.total]]);
    const results = [];
    const startedAt = new Date().toISOString();
    const start = performance.now();
    let signIn, source;
    const actions = [
      () => {
        signIn = renderLogin();
        return [app.contains(signIn) && !signIn.disabled, 'Demo sign-in button is available', 'Sign-in button unavailable'];
      },
      () => {
        signIn.click();
        const ok = !app.contains(signIn) && $('#sample-path').textContent === 'demo / orders';
        return [ok, 'Order history opened', 'Could not open order history'];
      },
      async () => {
        const order = await loadOrder();
        source = order.source;
        payload = order.data;
        if (fault === 'api') delete payload.currency;
        const valid = assertions(payload);
        const issue = valid.find(test => !test[1]);
        return [!issue, 'Paid order received in INR', issue?.[2]];
      },
      () => {
        renderReceipt(payload, fault === 'ui');
        const expected = money(sum(payload.items));
        const actual = $('#receipt-amount').textContent;
        return [expected === actual, 'Screen and items match at ' + actual, 'Expected ' + expected + ', displayed ' + actual];
      },
      () => {
        const value = store.get(payload.orderId);
        return [value === payload.total, 'Saved ' + money(value ?? 0) + ' for ' + payload.orderId,
          'Expected ' + money(payload.total) + ', saved ' + (value == null ? 'no record' : money(value))];
      }
    ];
    try {
      for (const [i, action] of actions.entries()) {
        $('#run-status').textContent = 'Running ' + (i+1) + ' of ' + actions.length;
        showResult(rows[i], 'running', checks[i][1]);
        const t = performance.now();
        let passed, detail;
        try {
          const [ok, success, failure] = await action();
          passed = Boolean(ok);
          detail = passed ? success : failure;
        } catch {
          passed = false;
          detail = 'Could not complete this check with the sample data.';
        }
        const durationMs = +(performance.now() - t).toFixed(2);
        if (motion()) await new Promise(resolve => setTimeout(resolve, 460));
        const status = passed ? 'passed' : 'failed';
        results.push({name:checks[i][0], status, detail, durationMs});
        showResult(rows[i], status, detail);
        $('.run-progress i').style.width = (i+1)*100/actions.length + '%';
      }
      const failures = results.filter(r => r.status === 'failed').length;
      const summary = (results.length-failures) + ' passed' + (failures ? ' · ' + failures + ' failed' : '');
      const elapsedMs = Math.round(performance.now() - start);
      latest = {scenario:scenario.selectedOptions[0].textContent, startedAt, source, storage:'Simulated in-memory database',
        summary, elapsedMsIncludingAnimation:elapsedMs, results};
      $('#run-status').textContent = summary;
      $('#run-time').textContent = (elapsedMs < 100 ? elapsedMs+' ms' : (elapsedMs/1000).toFixed(2)+' s') +
        ' · ' + (source === 'sample-order.json' ? 'Local JSON' : 'Embedded sample');
      report.hidden = false;
      inspect.hidden = !payload;
    } finally { run.disabled = scenario.disabled = false; }
  };
  report.onclick = () => {
    if (!latest) return;
    const url = URL.createObjectURL(new Blob([JSON.stringify(latest,null,2)], {type:'application/json'}));
    const link = el('a');
    link.href = url;
    link.download = 'order-checks-' + scenario.value + '.json';
    document.body.append(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 30000);
  };
  inspect.onclick = () => {
    if (!payload) return;
    setResponse('custom',payload);
    jumpTo('ai-checks');
  };


  // The independent snippets illustrate each stage of a sample deployment.
  const stages = {
    actions: ['Workflow · GitHub Actions', 'Each pull request starts the same checks in a clean environment. The workflow installs dependencies and a browser before running the suite.',
      '.github/workflows/tests.yml', [
        'on: [pull_request]', 'jobs:', '  test:', '    runs-on: ubuntu-latest', '    steps:', '      - uses: actions/checkout@v4',
        '      - run: npm ci','      - run: npx playwright install --with-deps chromium','      - run: npx playwright test'
      ]],
    playwright: ['Playwright + TypeScript', 'A shared configuration sets the test directory and runs independent tests in parallel. The first retry captures a trace for debugging.',
      'playwright.config.ts', [
        "import { defineConfig } from '@playwright/test';", '', 'export default defineConfig({', "  testDir: './tests',", '  fullyParallel: true,', '  retries: 1,', "  use: { trace: 'on-first-retry' }", '});'
      ]],
    ui: ['UI tests', 'A browser test checks what a customer sees. Here it compares the displayed total with the expected value for a sample order.',
      'order.spec.ts', [
        "test('shows the paid total', async ({ page }) => {", "  await page.goto('/demo/orders/1042');", "  const total = page.getByTestId('total');", "  await expect(total).toHaveText('₹1,500');", '});'
      ]],
    api: ['API tests', 'A separate request checks the order response before any page renders. This helps isolate service defects from display errors.',
      'order-api.spec.ts', [
        "test('paid order', async ({ request }) => {", "  const res = await request.get('/orders/1042');", '  expect(res.ok()).toBeTruthy();',
        '  expect(await res.json()).toMatchObject({', "    status: 'paid', currency: 'INR'", '  });','});'
      ]],
    pages: ['Page objects & fixtures', 'Page objects keep element selectors in one place. A Playwright fixture supplies a fresh page object to each test that requests it.',
      'fixtures.ts', [
        'class OrderPage {', '  constructor(readonly page: Page) {}', "  total() { return this.page.getByTestId('total'); }", '}',
        '', 'const test = base.extend<{ order: OrderPage }>({','  order: async ({ page }, use) => {', '    await use(new OrderPage(page));', '  }','});'
      ]],
    assist: ['AI-assisted checks', 'AI suggests cases for review. Once approved, fixed assertions run on each response, so the same input always produces the same result.',
      'test_order.py', [
        'def test_paid_order(order):', '    assert order["currency"] == "INR"', '    assert order["status"] == "paid"', '    expected = sum(', '        row["qty"] * row["price"]', '        for row in order["items"]', '    )', '    assert order["total"] == expected'
      ]],
    report: ['Test report', 'Both branches feed an HTML report for investigation and a JUnit file for automated reporting. Each failure links back to its test.',
      'playwright.config.ts', [
        'export default defineConfig({', '  reporter: [', "    ['html', { open: 'never' }],", "    ['junit', { outputFile: 'results.xml' }]", '  ]','});'
      ]],
    xray: ['Xray', 'The pipeline imports the JUnit file into Xray so the QA team can review the execution alongside its Jira project. This example reads settings from the CI environment.',
      'publish-results.py', [
        'from os import environ', 'from pathlib import Path', 'import requests', '', 'requests.post(', '    environ["XRAY_JUNIT_URL"],', '    headers={', '        "Authorization": "Bearer " + environ["XRAY_TOKEN"],', '        "Content-Type": "text/xml"', '    },', '    data=Path("results.xml").read_bytes(),', '    timeout=20', ').raise_for_status()'
      ]],
    chat: ['Google Chat', 'The team gets a short summary with a link to the report, so someone can investigate a failed run without opening the build logs first.',
      'notify.py', [
        'from os import environ', 'import requests', '', 'def notify(passed, failed, report_url):', '    summary = f"{passed} passed · {failed} failed"', '    requests.post(', '        environ["CHAT_WEBHOOK"],', '        json={"text": summary + "\\n" + report_url},', '        timeout=10', '    ).raise_for_status()'
      ]]
  };
  const nodes = $$('.framework-map button');
  function describe(button) {
    nodes.forEach(node => node.setAttribute('aria-pressed', node === button));
    const id = button.dataset.stage;
    const [title, text, file, code] = stages[id];
    $('#stage-text h4').textContent = title;
    $('#stage-text p').textContent = text;
    $('#stage-file').textContent = file;
    $('#stage-code').textContent = code.join('\n');
    const checkAPI = id === 'assist' || id === 'api';
    $('#stage-action').textContent = checkAPI ? 'Try the API checks' : 'Try the playground';
    $('#stage-action').onclick = () => jumpTo(checkAPI ? 'ai-checks' : 'playground');
    if (motion()) $('.stage-info').animate?.([{opacity:.6, transform:'translateY(4px)'},{opacity:1,transform:'none'}],{duration:220});
  }
  nodes.forEach(node => node.onclick = () => describe(node));
  describe(nodes[1]);

  // Only JSON is parsed. User edits never become executable code or HTML.
  const preset = $('#response-preset'), editor = $('#sample-json'), error = $('#json-error');
  function assertions(order) {
    const id = order?.orderId, items = order?.items;
    const validItems = Array.isArray(items) && items.length > 0 && items.every(item =>
      Number.isSafeInteger(item?.qty) && item.qty > 0 && Number.isSafeInteger(item.price) && item.price >= 0);
    const expected = validItems ? sum(items) : null;
    return [
      ['Order ID', typeof id === 'string' && /^ORD-\d{4}$/.test(id), 'Use ORD- followed by four digits.', 'Matches ORD- and four digits'],
      ['Payment status', order?.status === 'paid', 'Expected a paid order.', 'Paid'],
      ['Currency', order?.currency === 'INR', order?.currency == null ? 'Missing currency. Expected INR.' : 'Expected INR.', 'INR'],
      ['Line items', validItems, 'Include items with positive quantities and nonnegative prices.', 'Valid quantities and prices'],
      ['Order total', Number.isSafeInteger(expected) && expected === order?.total,
        !validItems ? 'Cannot verify without valid items.' : !Number.isSafeInteger(expected) ? 'Total is outside the supported range.' :
        'Expected ' + money(expected) + (Number.isSafeInteger(order?.total) ? ', received ' + money(order.total) : '. Enter a whole number.'),
        validItems ? 'Matches ' + money(expected) : '']
    ];
  }
  function displayAssertions(tests, pending = false) {
    $('#ai-results').replaceChildren();
    for (const [label, ok, fail, pass] of tests) {
      const row = el('div', null, 'ai-check');
      row.append(el('span', null, 'verdict'), el('b', label), el('small'));
      showResult(row, pending ? 'queued' : ok ? 'passed' : 'failed', pending ? 'Pending' : ok ? pass : fail);
      $('#ai-results').append(row);
    }
    $('#ai-score').textContent = pending ? 'Run checks to update results' : tests.filter(t => t[1]).length + ' of ' + tests.length + ' checks passed';
  }
  function checkResponse() {
    error.hidden = true;
    editor.removeAttribute('aria-invalid');
    let data;
    try {
      data = JSON.parse(editor.value);
      if (!data || typeof data !== 'object' || Array.isArray(data)) throw Error();
    } catch {
      displayAssertions(assertions(null),true);
      error.textContent = 'Enter a JSON object with double-quoted keys. Check the commas and braces, or reset the sample.';
      error.hidden = false;
      editor.setAttribute('aria-invalid','true');
      return;
    }
    displayAssertions(assertions(data));
  }
  function setResponse(name, response = copyOrder()) {
    preset.value = name;
    if (name === 'missing') delete response.currency;
    if (name === 'wrong') response.total += 150;
    if (name === 'empty') { response.items = []; response.total = 0; }
    editor.value = JSON.stringify(response, null, 2).replace(/\{\s+"name": [^{}]*?\}/g, item => JSON.stringify(JSON.parse(item)));
    editor.scrollTop = 0;
    checkResponse();
  }
  preset.onchange = () => setResponse(preset.value);
  editor.oninput = () => {
    preset.value = 'custom';
    editor.removeAttribute('aria-invalid');
    error.hidden = true;
    displayAssertions(assertions(null),true);
  };
  $('#check-json').onclick = checkResponse;
  $('#reset-json').onclick = () => setResponse('valid');
  $('#example-python').textContent = [
    'import re', '', 'def check_order(order):', '    assert re.fullmatch(r"ORD-[0-9]{4}", order["orderId"])',
    '    assert order["status"] == "paid"', '    assert order["currency"] == "INR"', '    items = order["items"]',
    '    assert isinstance(items, list) and items', '    for item in items:', '        qty, price = item["qty"], item["price"]',
    '        assert type(qty) is int and qty > 0', '        assert type(price) is int and price >= 0', '    assert order["total"] == sum(',
    '        i["qty"] * i["price"] for i in items', '    )'
  ].join('\n');
  setResponse('valid');
})();
