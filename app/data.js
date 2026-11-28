/* Hearthbook's local ledger: integer cents, calendar-relative demo data, no network. */
"use strict";
window.Ledger = (() => {
  const categories = [
    {
      id: "home",
      name: "Home & bills",
      color: "#315b49",
      icon: "⌂",
      limit: 240000,
    },
    {
      id: "groceries",
      name: "Groceries",
      color: "#9ba777",
      icon: "▧",
      limit: 65000,
    },
    {
      id: "dining",
      name: "Food & coffee",
      color: "#d5a34f",
      icon: "♧",
      limit: 30000,
    },
    {
      id: "transport",
      name: "Getting around",
      color: "#87a9a6",
      icon: "↗",
      limit: 30000,
    },
    {
      id: "shopping",
      name: "Shopping",
      color: "#bd8973",
      icon: "◇",
      limit: 25000,
    },
    {
      id: "wellbeing",
      name: "Health & joy",
      color: "#9f97ad",
      icon: "♡",
      limit: 30000,
    },
  ];
  const incomeCategories = [
    { id: "salary", name: "Salary", color: "#315b49", icon: "↙" },
    { id: "other-income", name: "Other income", color: "#87a9a6", icon: "+" },
  ];
  const now = new Date();
  const monthKey = (d) =>
    d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0");
  const currentMonth = monthKey(now);
  const dateKey = (d) =>
    monthKey(d) + "-" + String(d.getDate()).padStart(2, "0");
  const months = Array.from({ length: 6 }, (_, i) =>
    monthKey(new Date(now.getFullYear(), now.getMonth() - i, 1)),
  );
  const storageKey = "hearthbook-ledger-v1";
  function generateMonth(key) {
    const [year, month] = key.split("-").map(Number);
    const ordinal = year * 12 + month;
    const availableDays =
      key === currentMonth ? now.getDate() : new Date(year, month, 0).getDate();
    const rows = [
      [1, "income", "salary", 425000, "Northline Studio", "Monthly salary"],
      [2, "income", "salary", 265000, "Cedar Engineering", "Monthly salary"],
      [
        9,
        "income",
        "other-income",
        32000,
        "Weekend design project",
        "Freelance illustration",
      ],
      [1, "expense", "home", 185000, "Oak Lane Apartments", "Monthly rent"],
      [4, "expense", "home", 13840, "City Energy", "Electricity and heating"],
      [5, "expense", "home", 6500, "Home internet", "Fiber plan"],
      [12, "expense", "home", 7800, "Clearwater Utilities", "Water and waste"],
      [
        3,
        "expense",
        "groceries",
        12648,
        "Whole Foods Market",
        "Weekly groceries",
      ],
      [
        10,
        "expense",
        "groceries",
        14372,
        "Trader Joe’s",
        "Pantry and fresh produce",
      ],
      [
        18,
        "expense",
        "groceries",
        9845,
        "Sunday farmers market",
        "Seasonal vegetables",
      ],
      [
        25,
        "expense",
        "groceries",
        15832,
        "Whole Foods Market",
        "Family grocery run",
      ],
      [6, "expense", "dining", 6850, "Little Olive Kitchen", "Dinner together"],
      [
        11,
        "expense",
        "dining",
        1275,
        "Morning Ritual Coffee",
        "Coffee and pastries",
      ],
      [17, "expense", "dining", 9270, "Juniper Table", "Friday night dinner"],
      [
        23,
        "expense",
        "dining",
        5620,
        "Corner Noodle House",
        "An easy weeknight",
      ],
      [27, "expense", "dining", 6420, "Sunday Brunch Club", "Weekend brunch"],
      [
        8,
        "expense",
        "dining",
        3850,
        "Little Olive Kitchen",
        "Lunch with friends",
      ],
      [
        7,
        "expense",
        "transport",
        8200,
        "Metro Transit",
        "Monthly transit pass",
      ],
      [15, "expense", "transport", 5436, "Shell Fuel", "Fuel for the week"],
      [22, "expense", "transport", 2450, "City parking", "Weekend outing"],
      [16, "expense", "shopping", 8950, "Everyday Goods", "Kitchen essentials"],
      [21, "expense", "shopping", 6470, "Field & Thread", "A new autumn layer"],
      [
        8,
        "expense",
        "wellbeing",
        4500,
        "Neighborhood Gym",
        "Monthly membership",
      ],
      [
        19,
        "expense",
        "wellbeing",
        3280,
        "Elm Street Pharmacy",
        "Household essentials",
      ],
      [
        26,
        "expense",
        "wellbeing",
        4200,
        "The Local Cinema",
        "Family movie night",
      ],
    ];
    return rows.map((r, i) => {
      const day = Math.max(1, Math.round((r[0] / 28) * availableDays));
      const adjustment =
        r[1] === "income"
          ? key === currentMonth
            ? 0
            : (((ordinal + i) % 6) - 3) * 8500
          : r[3] === 185000
            ? 0
            : (((ordinal + i * 7) % 9) - 4) * 315;
      return {
        id: "demo-" + key + "-" + i,
        date: key + "-" + String(day).padStart(2, "0"),
        type: r[1],
        category: r[2],
        amount: r[3] + adjustment,
        merchant: r[4],
        note: r[5],
      };
    });
  }
  let state;
  let storageAvailable = true;
  try {
    state = JSON.parse(localStorage.getItem(storageKey));
  } catch {
    storageAvailable = false;
  }
  if (
    !state ||
    state.version !== 1 ||
    !Array.isArray(state.transactions) ||
    !Array.isArray(state.seededMonths) ||
    !state.budgets
  )
    state = {
      version: 1,
      transactions: [],
      budgets: Object.fromEntries(categories.map((c) => [c.id, c.limit])),
      seededMonths: [],
    };
  for (const month of months)
    if (!state.seededMonths.includes(month)) {
      state.transactions.push(...generateMonth(month));
      state.seededMonths.push(month);
    }
  function save() {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
      storageAvailable = true;
      return true;
    } catch {
      storageAvailable = false;
      return false;
    }
  }
  save();
  function category(id) {
    return (
      [...categories, ...incomeCategories].find((c) => c.id === id) || {
        id,
        name: "Other",
        color: "#888",
        icon: "•",
      }
    );
  }
  function rows(month) {
    return state.transactions
      .filter((t) => !month || t.date.startsWith(month))
      .sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  }
  function totals(month) {
    const result = { income: 0, expense: 0 };
    rows(month).forEach((t) => (result[t.type] += t.amount));
    result.balance = result.income - result.expense;
    result.rate = result.income ? (result.balance / result.income) * 100 : 0;
    return result;
  }
  function spent(month, id) {
    return rows(month)
      .filter((t) => t.type === "expense" && t.category === id)
      .reduce((s, t) => s + t.amount, 0);
  }
  function money(cents, decimals = 0) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(cents / 100);
  }
  function monthLabel(key, short = false) {
    const [y, m] = key.split("-").map(Number);
    return new Date(y, m - 1, 1).toLocaleDateString("en-US", {
      month: short ? "short" : "long",
      ...(short ? {} : { year: "numeric" }),
    });
  }
  return {
    categories,
    incomeCategories,
    now,
    currentMonth,
    months,
    dateKey,
    monthLabel,
    money,
    category,
    rows,
    totals,
    spent,
    state,
    save,
    get storageAvailable() {
      return storageAvailable;
    },
  };
})();
