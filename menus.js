/**
 * 100円朝食メニューデータ（2026年12月）
 * 新しい月のメニューを追加する場合は、MENU_DATA 配列に同じ形式で追記してください。
 */

const MENU_CATEGORIES = {
  japanese: {
    id: 'japanese',
    label: '和食定食',
    emoji: '🍚',
    theme: 'theme-japanese',
  },
  noodle: {
    id: 'noodle',
    label: '麺セット',
    emoji: '🍜',
    theme: 'theme-noodle',
  },
  curry: {
    id: 'curry',
    label: 'カレーの日',
    emoji: '🍛',
    theme: 'theme-curry',
  },
  bread: {
    id: 'bread',
    label: 'パンセット',
    emoji: '🥐',
    theme: 'theme-bread',
  },
};

const MENU_META = {
  title: '100円朝食メニュー',
  periodLabel: '2026年12月',
  cutoffHour: 9, // 9:00以降は翌営業日のメニューに切り替え
  notice: '※諸事情により、急遽メニューを変更する事も想定されますが、ご理解頂きます様お願い致します。',
};

const MENU_DATA = [
  {
    date: '2026-12-01',
    category: 'noodle',
    items: ['はいからそば', 'いなりずし', '竹輪とつくね煮'],
    calories: '574 kcal',
  },
  {
    date: '2026-12-02',
    category: 'curry',
    items: ['カレーライス（SかM）', 'コロッケ'],
    calories: 'S: 576 kcal / M: 792 kcal',
  },
  {
    date: '2026-12-03',
    category: 'bread',
    items: [
      '黒糖食パン・人参パン',
      'チキントマトソース',
      'アジフライ',
      'マカロニサラダ',
      '乳酸菌飲料＆ポタージュ',
    ],
    calories: '708 kcal',
  },
  {
    date: '2026-12-04',
    category: 'japanese',
    items: [
      '豆腐ハンバーグ甘酢',
      'タラ天',
      '大根煮',
      '納豆',
      'ライス＆味噌汁',
    ],
    calories: '632 kcal',
  },
  {
    date: '2026-12-07',
    category: 'japanese',
    items: [
      '春巻き',
      'ミニオムレツ',
      'ひじき大豆煮',
      '冷奴',
      'ライス＆味噌汁',
    ],
    calories: '694 kcal',
  },
  {
    date: '2026-12-08',
    category: 'noodle',
    items: ['はいからうどん', 'いなりずし', '竹輪とつくね煮'],
    calories: '617 kcal',
  },
  {
    date: '2026-12-09',
    category: 'curry',
    items: ['カレーライス（SかM）', 'コロッケ'],
    calories: 'S: 576 kcal / M: 792 kcal',
  },
  {
    date: '2026-12-10',
    category: 'bread',
    items: [
      '黒糖食パン・ほうれん草パン',
      'ハンバーグトマトソース',
      'ハムカツ',
      'ポテトサラダ',
      '乳酸菌飲料＆ポタージュ',
    ],
    calories: '611 kcal',
  },
  {
    date: '2026-12-11',
    category: 'japanese',
    items: [
      'チキントマトソース',
      'サバの竜田揚げ',
      'ひとくちがんも煮',
      '納豆',
      'ライス＆味噌汁',
    ],
    calories: '704 kcal',
  },
  {
    date: '2026-12-14',
    category: 'japanese',
    items: [
      '豆腐ハンバーグ甘酢',
      'タラ天',
      '大根煮',
      '冷奴',
      'ライス＆味噌汁',
    ],
    calories: '669 kcal',
  },
  {
    date: '2026-12-15',
    category: 'noodle',
    items: ['はいからそば', 'いなりずし', '竹輪とつくね煮'],
    calories: '574 kcal',
  },
  {
    date: '2026-12-16',
    category: 'curry',
    items: ['カレーライス（SかM）', 'コロッケ'],
    calories: 'S: 576 kcal / M: 792 kcal',
  },
  {
    date: '2026-12-17',
    category: 'bread',
    items: [
      '全粒食パン・クロワッサンS',
      'メンチカツ',
      'ミニオムレツ',
      'マカロニサラダ',
      '乳酸菌飲料＆ポタージュ',
    ],
    calories: '579 kcal',
  },
  {
    date: '2026-12-18',
    category: 'japanese',
    items: [
      'さわらの西京焼',
      'ハムカツ',
      '厚揚げ',
      '納豆',
      'ライス＆味噌汁',
    ],
    calories: '726 kcal',
  },
  {
    date: '2026-12-21',
    category: 'japanese',
    items: [
      'ハンバーグトマトソース',
      '白身フライ',
      '切干大根煮',
      '冷奴',
      'ライス＆味噌汁',
    ],
    calories: '734 kcal',
  },
  {
    date: '2026-12-22',
    category: 'noodle',
    items: ['はいからうどん', 'いなりずし', '竹輪とつくね煮'],
    calories: '617 kcal',
  },
  {
    date: '2026-12-23',
    category: 'curry',
    items: ['カレーライス（SかM）', 'コロッケ'],
    calories: 'S: 576 kcal / M: 792 kcal',
  },
];
