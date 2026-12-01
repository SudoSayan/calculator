(function () {
  'use strict';

  const { evaluate, formatNumber } = window.ScientificCalculator;

  const state = {
    angleMode: 'DEG',
    isSecond: false,
    isHyp: false,
    ans: 0,
    memory: 0,
    hasMemory: false,
    justEvaluated: false,
    history: [],
    theme: 'dark',
  };

  const exprInput = document.getElementById('expression-input');
  const resultOutput = document.getElementById('result-output');
  const errorBanner = document.getElementById('error-banner');
  const statusIndicators = document.getElementById('status-indicators');
  const memoryBadge = document.getElementById('memory-badge');
  const historyPanel = document.getElementById('history-panel');
  const historyList = document.getElementById('history-list');
  const historyToggle = document.getElementById('history-toggle');
  const themeToggle = document.getElementById('theme-toggle');
  const btn2nd = document.getElementById('btn-2nd');
  const btnHyp = document.getElementById('btn-hyp');

  function updateIndicators() {
    const flags = [];
    if (state.isSecond) flags.push('2ND');
    if (state.isHyp) flags.push('HYP');
    statusIndicators.textContent = flags.join(' · ');

    btn2nd.setAttribute('aria-pressed', String(state.isSecond));
    btnHyp.setAttribute('aria-pressed', String(state.isHyp));

    if (state.hasMemory) {
      memoryBadge.textContent = `M = ${formatNumber(state.memory)}`;
      memoryBadge.classList.remove('hidden');
    } else {
      memoryBadge.classList.add('hidden');
    }

    updateDynamicKeyLabels();
  }

  function updateDynamicKeyLabels() {
    document.querySelectorAll('[data-fn-primary]').forEach((btn) => {
      btn.textContent = state.isSecond ? btn.dataset.labelSecondary : btn.dataset.labelPrimary;
    });

    document.querySelectorAll('[data-trig]').forEach((btn) => {
      const base = btn.dataset.trig;
      if (state.isHyp && state.isSecond) {
        btn.textContent = `${base}h⁻¹`;
      } else if (state.isHyp) {
        btn.textContent = `${base}h`;
      } else if (state.isSecond) {
        btn.textContent = `${base}⁻¹`;
      } else {
        btn.textContent = base;
      }
    });
  }

  function clearError() {
    errorBanner.textContent = '';
  }

  function insertAtCursor(text, cursorOffsetFromEnd = 0) {
    clearError();
    const start = exprInput.selectionStart ?? exprInput.value.length;
    const end = exprInput.selectionEnd ?? exprInput.value.length;
    const val = exprInput.value;

    const atEnd = start === val.length && end === val.length;
    const isContinuationOp = /^(?:[+\-−×÷*/^%!]| mod )/.test(text);

    let baseVal = val;
    let insertStart = start;
    let insertEnd = end;

    if (state.justEvaluated && atEnd) {
      if (isContinuationOp) {
        baseVal = 'Ans';
        insertStart = baseVal.length;
        insertEnd = baseVal.length;
      } else if (!text.startsWith(')')) {
        baseVal = '';
        insertStart = 0;
        insertEnd = 0;
      }
    }

    state.justEvaluated = false;

    const nextValue = baseVal.slice(0, insertStart) + text + baseVal.slice(insertEnd);
    exprInput.value = nextValue;

    const caretPos = insertStart + text.length + cursorOffsetFromEnd;
    exprInput.focus();
    exprInput.setSelectionRange(caretPos, caretPos);
    updateLivePreview();
  }

  function handleTrigClick(base) {
    let fnName = base;
    if (state.isHyp && state.isSecond) {
      fnName = `a${base}h`;
    } else if (state.isHyp) {
      fnName = `${base}h`;
    } else if (state.isSecond) {
      fnName = `a${base}`;
    }
    insertAtCursor(`${fnName}()`, -1);
  }

  function handleDualFunction(fnKey) {
    switch (fnKey) {
      case 'sq':
        insertAtCursor('^2');
        break;
      case 'sqrt':
        insertAtCursor('sqrt()', -1);
        break;
      case 'cube':
        insertAtCursor('^3');
        break;
      case 'cbrt':
        insertAtCursor('cbrt()', -1);
        break;
      case 'pow':
        insertAtCursor('^');
        break;
      case 'root':
        insertAtCursor('root(, )', -3);
        break;
      case 'fact':
        insertAtCursor('!');
        break;
      case 'nCr':
        insertAtCursor('nCr(, )', -3);
        break;
      case 'ln':
        insertAtCursor('ln()', -1);
        break;
      case 'exp':
        insertAtCursor('exp()', -1);
        break;
      case 'log':
        insertAtCursor('log()', -1);
        break;
      case 'pow10':
        insertAtCursor('10^');
        break;
      case 'percent':
        insertAtCursor('%');
        break;
      case 'nPr':
        insertAtCursor('nPr(, )', -3);
        break;
      case 'inv':
        if (exprInput.value.trim() && state.justEvaluated) {
          exprInput.value = `1/(${exprInput.value})`;
          state.justEvaluated = false;
          updateLivePreview();
        } else {
          insertAtCursor('1/()', -1);
        }
        break;
      case 'abs':
        insertAtCursor('abs()', -1);
        break;
      default:
        break;
    }
  }

  function handleExpNotation() {
    const pos = exprInput.selectionStart ?? exprInput.value.length;
    const before = exprInput.value.slice(0, pos);
    if (/[0-9]$/.test(before) && !state.justEvaluated) {
      insertAtCursor('e');
    } else {
      insertAtCursor('×10^');
    }
  }

  function handleNegate() {
    clearError();
    const val = exprInput.value.trim();
    if (!val) {
      insertAtCursor('-');
      return;
    }
    if (val.startsWith('-(') && val.endsWith(')')) {
      exprInput.value = val.slice(2, -1);
    } else if (/^-?\d+(\.\d+)?(e[+-]?\d+)?$/i.test(val)) {
      exprInput.value = val.startsWith('-') ? val.slice(1) : `-${val}`;
    } else {
      exprInput.value = `-(${val})`;
    }
    state.justEvaluated = false;
    updateLivePreview();
  }

  function handleBackspace() {
    clearError();
    state.justEvaluated = false;
    const start = exprInput.selectionStart ?? exprInput.value.length;
    const end = exprInput.selectionEnd ?? exprInput.value.length;
    const val = exprInput.value;

    if (start !== end) {
      exprInput.value = val.slice(0, start) + val.slice(end);
      exprInput.setSelectionRange(start, start);
    } else if (start > 0) {
      exprInput.value = val.slice(0, start - 1) + val.slice(start);
      exprInput.setSelectionRange(start - 1, start - 1);
    }
    exprInput.focus();
    updateLivePreview();
  }

  function clearAll() {
    exprInput.value = '';
    resultOutput.textContent = '0';
    resultOutput.classList.remove('is-preview');
    state.justEvaluated = false;
    clearError();
    exprInput.focus();
  }

  function updateLivePreview() {
    const raw = exprInput.value.trim();
    if (!raw) {
      resultOutput.textContent = '0';
      resultOutput.classList.remove('is-preview');
      return;
    }
    try {
      const value = evaluate(raw, { angleMode: state.angleMode, ans: state.ans });
      resultOutput.textContent = formatNumber(value);
      resultOutput.classList.add('is-preview');
    } catch (_err) {
      resultOutput.classList.add('is-preview');
    }
  }

  function evaluateExpression() {
    const raw = exprInput.value.trim();
    if (!raw) return;

    try {
      const value = evaluate(raw, { angleMode: state.angleMode, ans: state.ans });
      const formatted = formatNumber(value);
      clearError();
      state.ans = value;
      state.justEvaluated = true;
      resultOutput.textContent = formatted;
      resultOutput.classList.remove('is-preview');

      addToHistory(raw, formatted);
    } catch (err) {
      errorBanner.textContent = err.message || 'Invalid expression';
    }
  }

  function addToHistory(expression, result) {
    state.history.unshift({
      expression,
      result,
      angleMode: state.angleMode,
    });
    if (state.history.length > 50) {
      state.history.pop();
    }
    renderHistory();
  }

  function renderHistory() {
    historyList.innerHTML = '';
    if (state.history.length === 0) {
      const empty = document.createElement('p');
      empty.className = 'history-empty';
      empty.textContent = 'No calculations yet.';
      historyList.appendChild(empty);
      return;
    }

    state.history.forEach((entry) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'history-item';

      const exprEl = document.createElement('span');
      exprEl.className = 'history-expr';
      exprEl.textContent = `${entry.expression} (${entry.angleMode})`;

      const resEl = document.createElement('span');
      resEl.className = 'history-res';
      resEl.textContent = `= ${entry.result}`;

      btn.appendChild(exprEl);
      btn.appendChild(resEl);
      btn.addEventListener('click', () => {
        exprInput.value = entry.expression;
        state.justEvaluated = false;
        clearError();
        updateLivePreview();
        exprInput.focus();
      });

      historyList.appendChild(btn);
    });
  }

  function getCurrentNumericValue() {
    const raw = exprInput.value.trim();
    if (!raw) return state.ans;
    return evaluate(raw, { angleMode: state.angleMode, ans: state.ans });
  }

  function handleMemory(action) {
    clearError();
    try {
      switch (action) {
        case 'MC':
          state.memory = 0;
          state.hasMemory = false;
          break;
        case 'MR':
          if (state.hasMemory) {
            insertAtCursor(formatNumber(state.memory));
          }
          break;
        case 'MS':
          state.memory = getCurrentNumericValue();
          state.hasMemory = true;
          break;
        case 'M+':
          state.memory += getCurrentNumericValue();
          state.hasMemory = true;
          break;
        case 'M-':
          state.memory -= getCurrentNumericValue();
          state.hasMemory = true;
          break;
        default:
          break;
      }
      updateIndicators();
    } catch (err) {
      errorBanner.textContent = err.message || 'Cannot store invalid expression';
    }
  }

  document.querySelectorAll('.mode-pill').forEach((pill) => {
    pill.addEventListener('click', () => {
      state.angleMode = pill.dataset.angle;
      document.querySelectorAll('.mode-pill').forEach((p) => {
        const active = p === pill;
        p.classList.toggle('active', active);
        p.setAttribute('aria-pressed', String(active));
      });
      updateLivePreview();
    });
  });

  document.querySelectorAll('.mem-btn').forEach((btn) => {
    btn.addEventListener('click', () => handleMemory(btn.dataset.mem));
  });

  document.querySelector('.keypad').addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;

    if (btn.dataset.insert !== undefined) {
      insertAtCursor(btn.dataset.insert);
      return;
    }

    if (btn.dataset.trig) {
      handleTrigClick(btn.dataset.trig);
      return;
    }

    if (btn.dataset.fnPrimary) {
      const fnKey = state.isSecond ? btn.dataset.fnSecondary : btn.dataset.fnPrimary;
      handleDualFunction(fnKey);
      return;
    }

    switch (btn.dataset.action) {
      case 'toggle-2nd':
        state.isSecond = !state.isSecond;
        updateIndicators();
        break;
      case 'toggle-hyp':
        state.isHyp = !state.isHyp;
        updateIndicators();
        break;
      case 'clear-all':
        clearAll();
        break;
      case 'backspace':
        handleBackspace();
        break;
      case 'exp-notation':
        handleExpNotation();
        break;
      case 'negate':
        handleNegate();
        break;
      case 'evaluate':
        evaluateExpression();
        break;
      default:
        break;
    }
  });

  exprInput.addEventListener('input', () => {
    state.justEvaluated = false;
    clearError();
    updateLivePreview();
  });

  exprInput.addEventListener('keydown', (event) => {
    if (event.key === 'Enter' || event.key === '=') {
      event.preventDefault();
      evaluateExpression();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      clearAll();
    }
  });

  document.addEventListener('keydown', (event) => {
    if (document.activeElement === exprInput) return;

    if (event.key === 'Enter' || event.key === '=') {
      event.preventDefault();
      evaluateExpression();
    } else if (event.key === 'Escape') {
      event.preventDefault();
      clearAll();
    } else if (event.key === 'Backspace') {
      event.preventDefault();
      handleBackspace();
    } else if (/^[0-9+\-*/^%!().,]$/.test(event.key)) {
      event.preventDefault();
      const map = { '*': '×', '/': '÷', '-': '−' };
      insertAtCursor(map[event.key] || event.key);
    } else if (event.key === 'p' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      insertAtCursor('π');
    } else if (event.key.toLowerCase() === 'h' && !event.ctrlKey && !event.metaKey) {
      event.preventDefault();
      historyToggle.click();
    }
  });

  historyToggle.addEventListener('click', () => {
    const isCollapsed = historyPanel.classList.toggle('collapsed');
    historyToggle.setAttribute('aria-expanded', String(!isCollapsed));
  });

  document.getElementById('clear-history').addEventListener('click', () => {
    state.history = [];
    renderHistory();
  });

  themeToggle.addEventListener('click', () => {
    state.theme = state.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.theme);
    themeToggle.textContent = state.theme === 'dark' ? 'Light' : 'Dark';
  });

  updateIndicators();
  renderHistory();
})();
