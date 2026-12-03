(() => {
  const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];
  const MON_TO_FRI = ['月', '火', '水', '木', '金'];

  const state = {
    simulatedNow: null,
    manualDate: null,
    activeFilter: 'all',
  };

  const els = {
    periodLabel: document.getElementById('period-label'),
    simIndicator: document.getElementById('sim-indicator'),
    simToggleBtn: document.getElementById('sim-toggle-btn'),
    simPanel: document.getElementById('sim-panel'),
    simDatetime: document.getElementById('sim-datetime'),
    simResetBtn: document.getElementById('sim-reset-btn'),
    heroCard: document.getElementById('hero-card'),
    prevMenuBtn: document.getElementById('prev-menu-btn'),
    nextMenuBtn: document.getElementById('next-menu-btn'),
    autoMenuBtn: document.getElementById('auto-menu-btn'),
    filterBar: document.getElementById('filter-bar'),
    calendarContainer: document.getElementById('calendar-container'),
    footerNotice: document.getElementById('footer-notice'),
  };

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function toDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function parseDateKey(dateKey) {
    const [y, m, d] = dateKey.split('-').map(Number);
    return new Date(y, m - 1, d);
  }

  function addDays(date, days) {
    const next = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    next.setDate(next.getDate() + days);
    return next;
  }

  function diffDays(fromKey, toKey) {
    const a = parseDateKey(fromKey);
    const b = parseDateKey(toKey);
    return Math.round((b - a) / (24 * 60 * 60 * 1000));
  }

  function formatJpDate(dateKey) {
    const d = parseDateKey(dateKey);
    return {
      month: d.getMonth() + 1,
      day: d.getDate(),
      weekday: WEEKDAYS[d.getDay()],
    };
  }

  function formatDatetimeLocal(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
  }

  function getNow() {
    return state.simulatedNow ? new Date(state.simulatedNow.getTime()) : new Date();
  }

  /**
   * 9:00切り替え & 休日スキップ判定
   */
  function resolveAutoMenu(now) {
    const todayKey = toDateKey(now);
    const isAfterCutoff = now.getHours() >= MENU_META.cutoffHour;
    const searchStartKey = isAfterCutoff ? toDateKey(addDays(now, 1)) : todayKey;
    const targetMenu = MENU_DATA.find((m) => m.date >= searchStartKey) || null;

    if (!targetMenu) {
      return {
        menu: null,
        searchStartKey,
        todayKey,
        badgeText: '提供終了',
        subNote: '',
      };
    }

    const daysUntil = diffDays(todayKey, targetMenu.date);
    const { weekday } = formatJpDate(targetMenu.date);

    let badgeText = '次回のメニュー';
    let subNote = '';

    if (daysUntil === 0) {
      badgeText = '本日のメニュー';
      subNote = `${MENU_META.cutoffHour}:00まで`;
    } else if (daysUntil === 1) {
      badgeText = '明日のメニュー';
      subNote = isAfterCutoff ? `${MENU_META.cutoffHour}:00以降` : 'お休み明け';
    } else {
      badgeText = '次回のメニュー';
      subNote = `${daysUntil}日後（${weekday}）`;
    }

    return {
      menu: targetMenu,
      searchStartKey,
      todayKey,
      badgeText,
      subNote,
    };
  }

  function renderSimIndicator(now) {
    if (!state.simulatedNow) {
      els.simIndicator.hidden = true;
      return;
    }
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const w = WEEKDAYS[now.getDay()];
    const hh = pad2(now.getHours());
    const mm = pad2(now.getMinutes());
    els.simIndicator.textContent = `テスト ${m}/${d}(${w}) ${hh}:${mm}`;
    els.simIndicator.hidden = false;
  }

  function renderHero(autoResult) {
    const manualMenu = state.manualDate
      ? MENU_DATA.find((m) => m.date === state.manualDate) || null
      : null;

    const isManual = Boolean(manualMenu);
    const displayMenu = isManual ? manualMenu : autoResult.menu;

    if (!displayMenu) {
      els.heroCard.className = 'hero-card theme-closed';
      els.heroCard.innerHTML = `
        <div class="closed-state">
          <div style="font-size: 2.2rem" aria-hidden="true">🌅</div>
          <h2>${MENU_META.periodLabel}の提供は終了しました</h2>
          <p>下のメニュー表から過去の内容を確認できます。</p>
        </div>
      `;
    } else {
      const cat = MENU_CATEGORIES[displayMenu.category];
      const { month, day, weekday } = formatJpDate(displayMenu.date);

      let badgeText = autoResult.badgeText;
      let subNote = autoResult.subNote;

      if (isManual && (!autoResult.menu || displayMenu.date !== autoResult.menu.date)) {
        const diff = diffDays(autoResult.todayKey, displayMenu.date);
        if (diff < 0) {
          badgeText = '過去のメニュー';
          subNote = `${Math.abs(diff)}日前`;
        } else if (diff === 0) {
          badgeText = '本日のメニュー';
          subNote = '選択中';
        } else if (diff === 1) {
          badgeText = '明日のメニュー';
          subNote = '選択中';
        } else {
          badgeText = '今後のメニュー';
          subNote = `${diff}日後`;
        }
      }

      els.heroCard.className = `hero-card ${cat.theme}`;
      els.heroCard.innerHTML = `
        <div class="hero-header">
          <div class="hero-kicker-row">
            <span class="status-badge">${badgeText}</span>
            ${subNote ? `<span class="hero-sub-note">${subNote}</span>` : ''}
          </div>
          <h2 class="hero-date">
            ${month}月${day}日<span class="hero-weekday">（${weekday}）</span>
          </h2>
        </div>
        <div class="hero-body">
          <ul class="menu-list">
            ${displayMenu.items
              .map(
                (item, idx) => `
                <li class="menu-list-item ${idx === 0 ? 'is-main' : ''}">
                  <span class="menu-dot" aria-hidden="true"></span>
                  <span>${item}</span>
                </li>
              `
              )
              .join('')}
          </ul>
          <div class="hero-meta-footer">
            <span class="category-tag">
              <span aria-hidden="true">${cat.emoji}</span>${cat.label}
            </span>
            <span class="calorie-text">${displayMenu.calories}</span>
          </div>
        </div>
      `;
    }

    // ナビボタン状態
    const currentIndex = displayMenu
      ? MENU_DATA.findIndex((m) => m.date === displayMenu.date)
      : -1;

    if (currentIndex === -1) {
      els.prevMenuBtn.disabled = MENU_DATA.length === 0;
      els.nextMenuBtn.disabled = true;
    } else {
      els.prevMenuBtn.disabled = currentIndex <= 0;
      els.nextMenuBtn.disabled = currentIndex >= MENU_DATA.length - 1;
    }

    const showAutoReturn =
      isManual && (!autoResult.menu || displayMenu.date !== autoResult.menu.date);
    els.autoMenuBtn.hidden = !showAutoReturn;
  }

  function renderDayCell(menu, autoResult, selectedDate, showWeekdayAlways = false) {
    const cat = MENU_CATEGORIES[menu.category];
    const { month, day, weekday } = formatJpDate(menu.date);
    const isAutoTarget = autoResult.menu && menu.date === autoResult.menu.date;
    const isSelected = selectedDate === menu.date;
    const isPast = menu.date < autoResult.searchStartKey;

    const classes = ['cal-cell', cat.theme];
    if (isSelected) classes.push('is-selected');
    if (isPast) classes.push('is-past');

    const autoBadge =
      isAutoTarget && autoResult.badgeText === '本日のメニュー'
        ? '本日'
        : isAutoTarget
        ? '次回'
        : '';

    const [mainDish, ...subDishes] = menu.items;

    return `
      <button type="button" class="${classes.join(' ')}" data-date="${menu.date}">
        <div class="cal-top">
          <span class="cal-date">
            ${month}/${day}<span class="${showWeekdayAlways ? '' : 'cal-day-mobile'}">（${weekday}）</span>
          </span>
          ${autoBadge ? `<span class="cal-badge">${autoBadge}</span>` : ''}
        </div>
        <div class="cal-main-dish">${mainDish}</div>
        <div class="cal-sub-dishes">${subDishes.join('・')}</div>
        <div class="cal-foot">
          <span>${cat.emoji} ${cat.label}</span>
          <span>${menu.calories}</span>
        </div>
      </button>
    `;
  }

  function buildWeeks() {
    if (MENU_DATA.length === 0) return [];
    const first = parseDateKey(MENU_DATA[0].date);
    const last = parseDateKey(MENU_DATA[MENU_DATA.length - 1].date);

    // 最初の日の週の月曜日
    const startOffset = (first.getDay() + 6) % 7;
    const startMon = addDays(first, -startOffset);

    // 最後の日の週の金曜日
    const endOffset = (5 - last.getDay() + 7) % 7;
    const endFri = addDays(last, endOffset);

    const menuMap = new Map(MENU_DATA.map((m) => [m.date, m]));
    const weeks = [];

    for (let cursor = startMon; cursor <= endFri; cursor = addDays(cursor, 7)) {
      const days = [];
      for (let i = 0; i < 5; i++) {
        const d = addDays(cursor, i);
        const key = toDateKey(d);
        days.push({
          dateKey: key,
          dateObj: d,
          menu: menuMap.get(key) || null,
        });
      }
      weeks.push(days);
    }
    return weeks;
  }

  function renderCalendar(autoResult) {
    const selectedDate = state.manualDate || (autoResult.menu ? autoResult.menu.date : null);

    // ジャンル絞り込み時は該当カードのみ表示
    if (state.activeFilter !== 'all') {
      const filtered = MENU_DATA.filter((m) => m.category === state.activeFilter);
      els.calendarContainer.innerHTML = `
        <div class="filtered-grid">
          ${filtered.map((m) => renderDayCell(m, autoResult, selectedDate, true)).join('')}
        </div>
      `;
      return;
    }

    const weeks = buildWeeks();
    const targetMonth = parseDateKey(MENU_DATA[0].date).getMonth();

    const headerHtml = `
      <div class="weekday-header" aria-hidden="true">
        ${MON_TO_FRI.map((w) => `<div class="weekday-cell">${w}</div>`).join('')}
      </div>
    `;

    const weeksHtml = weeks
      .map((days, wIdx) => {
        const firstInMonth = days.find((d) => d.dateObj.getMonth() === targetMonth) || days[0];
        const lastInMonth = [...days].reverse().find((d) => d.dateObj.getMonth() === targetMonth) || days[4];
        const weekLabel = `第${wIdx + 1}週（${firstInMonth.dateObj.getMonth() + 1}/${firstInMonth.dateObj.getDate()}〜${lastInMonth.dateObj.getMonth() + 1}/${lastInMonth.dateObj.getDate()}）`;

        const cellsHtml = days
          .map(({ dateKey, dateObj, menu }) => {
            if (menu) {
              return renderDayCell(menu, autoResult, selectedDate, false);
            }
            const isTargetMonth = dateObj.getMonth() === targetMonth;
            return `
              <div class="cal-cell-empty" aria-hidden="true">
                <span>${isTargetMonth ? `${dateObj.getMonth() + 1}/${dateObj.getDate()}` : ''}</span>
                <span class="cal-empty-label">${isTargetMonth ? 'お休み' : ''}</span>
                <span></span>
              </div>
            `;
          })
          .join('');

        return `
          <div class="week-label-mobile">${weekLabel}</div>
          <div class="week-row">${cellsHtml}</div>
        `;
      })
      .join('');

    els.calendarContainer.innerHTML = headerHtml + weeksHtml;
  }

  function renderAll() {
    const now = getNow();
    const autoResult = resolveAutoMenu(now);
    renderSimIndicator(now);
    renderHero(autoResult);
    renderCalendar(autoResult);
  }

  function stepMenu(delta) {
    const now = getNow();
    const autoResult = resolveAutoMenu(now);
    const currentKey = state.manualDate || (autoResult.menu ? autoResult.menu.date : null);

    if (!currentKey) {
      if (delta < 0 && MENU_DATA.length > 0) {
        state.manualDate = MENU_DATA[MENU_DATA.length - 1].date;
        renderAll();
      }
      return;
    }

    const idx = MENU_DATA.findIndex((m) => m.date === currentKey);
    const nextIdx = idx + delta;
    if (nextIdx >= 0 && nextIdx < MENU_DATA.length) {
      state.manualDate = MENU_DATA[nextIdx].date;
      renderAll();
    }
  }

  function bindEvents() {
    els.prevMenuBtn.addEventListener('click', () => stepMenu(-1));
    els.nextMenuBtn.addEventListener('click', () => stepMenu(1));
    els.autoMenuBtn.addEventListener('click', () => {
      state.manualDate = null;
      renderAll();
    });

    els.calendarContainer.addEventListener('click', (e) => {
      const cell = e.target.closest('.cal-cell');
      if (!cell) return;
      state.manualDate = cell.dataset.date;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    els.filterBar.addEventListener('click', (e) => {
      const chip = e.target.closest('.filter-chip');
      if (!chip) return;
      state.activeFilter = chip.dataset.filter;
      els.filterBar.querySelectorAll('.filter-chip').forEach((btn) => {
        const active = btn === chip;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', String(active));
      });
      renderAll();
    });

    els.simToggleBtn.addEventListener('click', () => {
      const isHidden = els.simPanel.hidden;
      els.simPanel.hidden = !isHidden;
      els.simToggleBtn.setAttribute('aria-expanded', String(isHidden));
      if (isHidden) {
        els.simDatetime.value = formatDatetimeLocal(getNow());
      }
    });

    els.simDatetime.addEventListener('change', (e) => {
      if (!e.target.value) return;
      state.simulatedNow = new Date(e.target.value);
      state.manualDate = null;
      renderAll();
    });

    els.simPanel.addEventListener('click', (e) => {
      const presetBtn = e.target.closest('[data-preset]');
      if (!presetBtn) return;
      const val = presetBtn.dataset.preset;
      state.simulatedNow = new Date(val);
      state.manualDate = null;
      els.simDatetime.value = val;
      renderAll();
    });

    els.simResetBtn.addEventListener('click', () => {
      state.simulatedNow = null;
      state.manualDate = null;
      els.simDatetime.value = formatDatetimeLocal(new Date());
      renderAll();
    });
  }

  function init() {
    els.periodLabel.textContent = MENU_META.periodLabel;
    els.footerNotice.textContent = MENU_META.notice;
    bindEvents();
    renderAll();

    setInterval(() => {
      if (!state.simulatedNow) {
        renderAll();
      }
    }, 15000);
  }

  init();
})();
