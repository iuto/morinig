(() => {
  const WEEKDAYS = ['日', '月', '火', '水', '木', '金', '土'];

  const state = {
    simulatedNow: null, // Date | null
    manualDate: null,   // 'YYYY-MM-DD' | null（ユーザーが一覧や前後ボタンで選択中の日付）
    activeFilter: 'all',
  };

  // DOM 要素
  const els = {
    periodLabel: document.getElementById('period-label'),
    clockDisplay: document.getElementById('clock-display'),
    simToggleBtn: document.getElementById('sim-toggle-btn'),
    simPanel: document.getElementById('sim-panel'),
    simDatetime: document.getElementById('sim-datetime'),
    simResetBtn: document.getElementById('sim-reset-btn'),
    heroCard: document.getElementById('hero-card'),
    prevMenuBtn: document.getElementById('prev-menu-btn'),
    nextMenuBtn: document.getElementById('next-menu-btn'),
    autoMenuBtn: document.getElementById('auto-menu-btn'),
    filterBar: document.getElementById('filter-bar'),
    scheduleGrid: document.getElementById('schedule-grid'),
    footerNotice: document.getElementById('footer-notice'),
  };

  // 日付ユーティリティ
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
    const msPerDay = 24 * 60 * 60 * 1000;
    return Math.round((b - a) / msPerDay);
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
   * 9:00切り替え & 休日スキップのコア判定ロジック
   * - 9:00前: 当日以降で最も近い提供日
   * - 9:00以降: 翌日以降で最も近い提供日
   */
  function resolveAutoMenu(now) {
    const todayKey = toDateKey(now);
    const isAfterCutoff = now.getHours() >= MENU_META.cutoffHour;
    const searchStartKey = isAfterCutoff ? toDateKey(addDays(now, 1)) : todayKey;
    const isTodayServed = MENU_DATA.some((m) => m.date === todayKey);

    const targetMenu = MENU_DATA.find((m) => m.date >= searchStartKey) || null;

    if (!targetMenu) {
      return {
        menu: null,
        searchStartKey,
        todayKey,
        isAfterCutoff,
        badgeText: '提供終了',
        subBadgeText: '',
        reasonText: `${MENU_META.periodLabel}の100円朝食はすべて終了しました。`,
      };
    }

    const daysUntil = diffDays(todayKey, targetMenu.date);
    const { weekday } = formatJpDate(targetMenu.date);

    let badgeText = '次回のメニュー';
    let subBadgeText = '';
    let reasonText = '';

    if (daysUntil === 0) {
      badgeText = '本日のメニュー';
      subBadgeText = `${MENU_META.cutoffHour}:00まで表示`;
      reasonText = `現在${MENU_META.cutoffHour}:00前のため、本日のメニューを表示しています。`;
    } else if (daysUntil === 1) {
      badgeText = '明日のメニュー';
      if (isTodayServed && isAfterCutoff) {
        subBadgeText = `${MENU_META.cutoffHour}:00切替済`;
        reasonText = `${MENU_META.cutoffHour}:00を過ぎたため、明日のメニューを表示しています。`;
      } else {
        subBadgeText = '休業日スキップ';
        reasonText = '本日はお休みのため、明日のメニューを表示しています。';
      }
    } else {
      badgeText = '次回のメニュー';
      subBadgeText = `${daysUntil}日後（${weekday}）`;
      if (isTodayServed && isAfterCutoff) {
        reasonText = `${MENU_META.cutoffHour}:00を過ぎたため、お休み明けの次回メニューを表示しています。`;
      } else {
        reasonText = 'お休みを挟むため、次の提供日のメニューを表示しています。';
      }
    }

    return {
      menu: targetMenu,
      searchStartKey,
      todayKey,
      isAfterCutoff,
      badgeText,
      subBadgeText,
      reasonText,
    };
  }

  function renderClock(now) {
    const m = now.getMonth() + 1;
    const d = now.getDate();
    const w = WEEKDAYS[now.getDay()];
    const hh = pad2(now.getHours());
    const mm = pad2(now.getMinutes());
    const prefix = state.simulatedNow ? 'テスト中 ' : '';
    els.clockDisplay.textContent = `${prefix}${m}/${d} (${w}) ${hh}:${mm}`;
    els.clockDisplay.classList.toggle('is-simulated', Boolean(state.simulatedNow));
  }

  function renderHero(now, autoResult) {
    const manualMenu = state.manualDate
      ? MENU_DATA.find((m) => m.date === state.manualDate) || null
      : null;

    const isManual = Boolean(manualMenu);
    const displayMenu = isManual ? manualMenu : autoResult.menu;

    if (!displayMenu) {
      els.heroCard.className = 'hero-card theme-closed';
      els.heroCard.innerHTML = `
        <div class="closed-state">
          <div class="closed-emoji" aria-hidden="true">🌅</div>
          <h2>${MENU_META.periodLabel}の提供は終了しました</h2>
          <p>${autoResult.reasonText}<br />下のスケジュール一覧から過去のメニューを確認できます。</p>
        </div>
      `;
    } else {
      const cat = MENU_CATEGORIES[displayMenu.category];
      const { month, day, weekday } = formatJpDate(displayMenu.date);

      let badgeText = autoResult.badgeText;
      let subBadgeText = autoResult.subBadgeText;
      let reasonText = autoResult.reasonText;

      if (isManual) {
        const diff = diffDays(autoResult.todayKey, displayMenu.date);
        if (autoResult.menu && displayMenu.date === autoResult.menu.date) {
          badgeText = autoResult.badgeText;
          subBadgeText = autoResult.subBadgeText;
          reasonText = autoResult.reasonText;
        } else if (diff < 0) {
          badgeText = '過去のメニュー';
          subBadgeText = `${Math.abs(diff)}日前`;
          reasonText = 'スケジュール一覧から選択した日のメニューを表示しています。';
        } else if (diff === 0) {
          badgeText = '本日のメニュー';
          subBadgeText = '選択中';
          reasonText = '本日のメニューを表示しています（9:00以降は自動表示では次回に切り替わります）。';
        } else if (diff === 1) {
          badgeText = '明日のメニュー';
          subBadgeText = '選択中';
          reasonText = 'スケジュール一覧から選択した日のメニューを表示しています。';
        } else {
          badgeText = '今後のメニュー';
          subBadgeText = `${diff}日後`;
          reasonText = 'スケジュール一覧から選択した日のメニューを表示しています。';
        }
      }

      els.heroCard.className = `hero-card ${cat.theme}`;
      els.heroCard.innerHTML = `
        <div class="hero-top-bar">
          <div class="status-group">
            <span class="status-badge">${badgeText}</span>
            ${subBadgeText ? `<span class="status-sub-badge">${subBadgeText}</span>` : ''}
          </div>
          <span class="category-pill">
            <span aria-hidden="true">${cat.emoji}</span>
            ${cat.label}
          </span>
        </div>
        <div class="hero-body">
          <div class="hero-date-row">
            <div>
              <h2 class="hero-date">
                ${month}月${day}日<span class="hero-weekday">（${weekday}）</span>
              </h2>
              <p class="hero-reason">${reasonText}</p>
            </div>
            <div class="calorie-box">
              <span class="calorie-label">エネルギー</span>
              <span>${displayMenu.calories}</span>
            </div>
          </div>
          <ul class="menu-list">
            ${displayMenu.items
              .map(
                (item, idx) => `
                <li class="menu-list-item">
                  <span class="item-bullet" aria-hidden="true">${idx + 1}</span>
                  <span>${item}</span>
                </li>
              `
              )
              .join('')}
          </ul>
        </div>
      `;
    }

    // ナビゲーションボタンの更新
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

  function renderSchedule(autoResult) {
    const selectedDate = state.manualDate || (autoResult.menu ? autoResult.menu.date : null);
    const filtered =
      state.activeFilter === 'all'
        ? MENU_DATA
        : MENU_DATA.filter((m) => m.category === state.activeFilter);

    els.scheduleGrid.innerHTML = filtered
      .map((menu) => {
        const cat = MENU_CATEGORIES[menu.category];
        const { month, day, weekday } = formatJpDate(menu.date);
        const isAutoTarget = autoResult.menu && menu.date === autoResult.menu.date;
        const isSelected = selectedDate === menu.date;
        const isPast = menu.date < autoResult.searchStartKey;

        const classes = ['day-card', cat.theme];
        if (isSelected) classes.push('is-selected');
        if (isPast) classes.push('is-past');

        const autoLabel =
          isAutoTarget && autoResult.badgeText === '本日のメニュー'
            ? '本日'
            : isAutoTarget
            ? '次回'
            : '';

        return `
          <button type="button" class="${classes.join(' ')}" data-date="${menu.date}">
            <div class="day-card-top">
              <div class="day-card-date">
                ${month}/${day}<span class="day-card-weekday">（${weekday}）</span>
              </div>
              <div class="day-card-badges">
                ${autoLabel ? `<span class="mini-badge mini-badge-auto">${autoLabel}</span>` : ''}
                <span class="mini-badge mini-badge-cat">${cat.emoji} ${cat.label}</span>
              </div>
            </div>
            <ul class="day-card-items">
              ${menu.items.map((item) => `<li>${item}</li>`).join('')}
            </ul>
            <div class="day-card-footer">
              <span>${isPast ? '提供終了' : '100円朝食'}</span>
              <span>${menu.calories}</span>
            </div>
          </button>
        `;
      })
      .join('');
  }

  function renderAll() {
    const now = getNow();
    const autoResult = resolveAutoMenu(now);
    renderClock(now);
    renderHero(now, autoResult);
    renderSchedule(autoResult);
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

  // イベント登録
  function bindEvents() {
    els.prevMenuBtn.addEventListener('click', () => stepMenu(-1));
    els.nextMenuBtn.addEventListener('click', () => stepMenu(1));
    els.autoMenuBtn.addEventListener('click', () => {
      state.manualDate = null;
      renderAll();
    });

    // スケジュールカード選択
    els.scheduleGrid.addEventListener('click', (e) => {
      const card = e.target.closest('.day-card');
      if (!card) return;
      state.manualDate = card.dataset.date;
      renderAll();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    // ジャンルフィルター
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

    // 日時シミュレーター開閉
    els.simToggleBtn.addEventListener('click', () => {
      const isHidden = els.simPanel.hidden;
      els.simPanel.hidden = !isHidden;
      els.simToggleBtn.setAttribute('aria-expanded', String(isHidden));
      if (isHidden) {
        els.simDatetime.value = formatDatetimeLocal(getNow());
      }
    });

    // 任意の日時入力
    els.simDatetime.addEventListener('change', (e) => {
      if (!e.target.value) return;
      state.simulatedNow = new Date(e.target.value);
      state.manualDate = null;
      renderAll();
    });

    // プリセットボタン
    els.simPanel.addEventListener('click', (e) => {
      const presetBtn = e.target.closest('[data-preset]');
      if (!presetBtn) return;
      const val = presetBtn.dataset.preset;
      state.simulatedNow = new Date(val);
      state.manualDate = null;
      els.simDatetime.value = val;
      renderAll();
    });

    // 現在時刻リセット
    els.simResetBtn.addEventListener('click', () => {
      state.simulatedNow = null;
      state.manualDate = null;
      els.simDatetime.value = formatDatetimeLocal(new Date());
      renderAll();
    });
  }

  // 初期化
  function init() {
    els.periodLabel.textContent = MENU_META.periodLabel;
    els.footerNotice.textContent = MENU_META.notice;
    bindEvents();
    renderAll();

    // 9:00をまたいだ際に自動更新されるよう15秒ごとに再チェック
    setInterval(() => {
      if (!state.simulatedNow) {
        renderAll();
      }
    }, 15000);
  }

  init();
})();
