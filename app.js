// ==========================================
// 1. مفاتيح التخزين المحلي والمتغيرات الأساسية
// ==========================================
const WALLET_STORAGE_KEY = "wallet_transactions_data";
const SAVINGS_STORAGE_KEY = "savings_transactions_data";
const THEME_KEY = "wallet_theme_mode"; // "light" أو "dark"
const SHORTCUTS_KEY = "wallet_reason_shortcuts";

let walletTransactions = [];
let savingsTransactions = [];
let activeAccount = "wallet"; // "wallet" أو "savings"

let reasonShortcuts = [];
let currentTheme = "light";
let currentOperationType = "deposit"; // "deposit" أو "withdraw"
let selectedUnit = "none"; // "none" أو "K" أو "m"

// جلب عناصر الصفحة والواجهات الديناميكية
const appBodyEl = document.getElementById("appBody");
const mainContainerEl = document.getElementById("mainContainer");
const topHeaderEl = document.getElementById("topHeader");
const appBrandTitleEl = document.getElementById("appBrandTitle");
const historyHeadingEl = document.getElementById("historyHeading");
const recordsCountEl = document.getElementById("recordsCount");
const transactionsListEl = document.getElementById("transactionsList");

// عناصر كروت الحسابات (محفظة / مدخرات)
const accountsCarouselEl = document.getElementById("accountsCarousel");
const walletCardEl = document.getElementById("walletCard");
const savingsCardEl = document.getElementById("savingsCard");
const walletBalanceAmountEl = document.getElementById("walletBalanceAmount");
const savingsBalanceAmountEl = document.getElementById("savingsBalanceAmount");
const activeAccountBadgeEl = document.getElementById("activeAccountBadge");

const walletDepositBtn = document.getElementById("walletDepositBtn");
const walletWithdrawBtn = document.getElementById("walletWithdrawBtn");
const savingsDepositBtn = document.getElementById("savingsDepositBtn");
const savingsWithdrawBtn = document.getElementById("savingsWithdrawBtn");

const homeViewEl = document.getElementById("homeView");
const monthDynamicViewEl = document.getElementById("monthDynamicView");
const settingsDynamicViewEl = document.getElementById("settingsDynamicView");

// عناصر واجهة الشهر الديناميكية
const monthViewTitleEl = document.getElementById("monthViewTitle");
const monthViewInEl = document.getElementById("monthViewIn");
const monthViewOutEl = document.getElementById("monthViewOut");
const monthViewDatesEl = document.getElementById("monthViewDates");
const backFromMonthBtn = document.getElementById("backFromMonthBtn");

// عناصر القائمة الجانبية والثيم والأشهر
const openMenuBtn = document.getElementById("openMenuBtn");
const closeMenuBtn = document.getElementById("closeMenuBtn");
const sideMenuOverlay = document.getElementById("sideMenuOverlay");
const sideMenuPanel = document.getElementById("sideMenuPanel");
const openSettingsBtn = document.getElementById("openSettingsBtn");
const toggleThemeBtn = document.getElementById("toggleThemeBtn");
const themeIconEl = document.getElementById("themeIcon");
const monthsScrollBoxEl = document.getElementById("monthsScrollBox");
const clearAllBtn = document.getElementById("clearAllBtn");

// عناصر واجهة الإعدادات والاختصارات
const backFromSettingsBtn = document.getElementById("backFromSettingsBtn");
const toggleShortcutsSectionBtn = document.getElementById("toggleShortcutsSectionBtn");
const shortcutsArrowIconEl = document.getElementById("shortcutsArrowIcon");
const shortcutsPanelBoxEl = document.getElementById("shortcutsPanelBox");
const shortcutReasonInputEl = document.getElementById("shortcutReasonInput");
const shortcutCodeInputEl = document.getElementById("shortcutCodeInput");
const saveShortcutBtn = document.getElementById("saveShortcutBtn");
const shortcutsListBoxEl = document.getElementById("shortcutsListBox");

// عناصر نافذة الإضافة (PopUp)
const transactionModal = document.getElementById("transactionModal");
const transactionModalCard = document.getElementById("transactionModalCard");
const closeModalBtn = document.getElementById("closeModalBtn");
const modalTitleEl = document.getElementById("modalTitle");
const amountInputEl = document.getElementById("amountInput");
const unitMultiplierBtn = document.getElementById("unitMultiplierBtn");
const reasonInputEl = document.getElementById("reasonInput");
const reasonDropdownBtn = document.getElementById("reasonDropdownBtn");
const reasonDropdownMenu = document.getElementById("reasonDropdownMenu");
const saveTransactionBtn = document.getElementById("saveTransactionBtn");

// عناصر نافذة المعلومات (i و c)
const infoModal = document.getElementById("infoModal");
const infoModalCard = document.getElementById("infoModalCard");
const infoModalTitleEl = document.getElementById("infoModalTitle");
const infoModalTextEl = document.getElementById("infoModalText");
const closeInfoModalBtn = document.getElementById("closeInfoModalBtn");

// ==========================================
// 2. دوال الوصول للحساب النشط والتخزين المحلي
// ==========================================
function getActiveList() {
  if (activeAccount === "savings") {
    return savingsTransactions;
  }
  return walletTransactions;
}

function setActiveList(newList) {
  if (activeAccount === "savings") {
    savingsTransactions = newList;
  } else {
    walletTransactions = newList;
  }
}

function getActiveAccountLabel() {
  if (activeAccount === "savings") {
    return "المدخرات";
  }
  return "المحفظة";
}

function loadFromStorage() {
  const savedWallet = localStorage.getItem(WALLET_STORAGE_KEY);
  if (savedWallet !== null) {
    walletTransactions = JSON.parse(savedWallet);
  } else {
    walletTransactions = [];
  }

  const savedSavings = localStorage.getItem(SAVINGS_STORAGE_KEY);
  if (savedSavings !== null) {
    savingsTransactions = JSON.parse(savedSavings);
  } else {
    savingsTransactions = [];
  }

  const savedTheme = localStorage.getItem(THEME_KEY);
  if (savedTheme === "dark") {
    currentTheme = "dark";
  } else {
    currentTheme = "light";
  }

  const savedShortcuts = localStorage.getItem(SHORTCUTS_KEY);
  if (savedShortcuts !== null) {
    reasonShortcuts = JSON.parse(savedShortcuts);
  } else {
    reasonShortcuts = [];
  }
}

function saveActiveAccountToStorage() {
  if (activeAccount === "savings") {
    localStorage.setItem(SAVINGS_STORAGE_KEY, JSON.stringify(savingsTransactions));
  } else {
    localStorage.setItem(WALLET_STORAGE_KEY, JSON.stringify(walletTransactions));
  }
}

function saveThemeToStorage() {
  localStorage.setItem(THEME_KEY, currentTheme);
}

function saveShortcutsToStorage() {
  localStorage.setItem(SHORTCUTS_KEY, JSON.stringify(reasonShortcuts));
}

// ==========================================
// 3. تبديل الواجهات بنفس الصفحة (رئيسية / شهر / إعدادات)
// ==========================================
function showHomeView() {
  monthDynamicViewEl.classList.add("hidden");
  settingsDynamicViewEl.classList.add("hidden");
  topHeaderEl.classList.remove("hidden");
  homeViewEl.classList.remove("hidden");
  renderApp();
}

function showMonthDynamicView(monthNum, yearNum) {
  homeViewEl.classList.add("hidden");
  settingsDynamicViewEl.classList.add("hidden");
  topHeaderEl.classList.add("hidden");
  monthDynamicViewEl.classList.remove("hidden");

  const activeList = getActiveList();
  let totalIn = 0;
  let totalOut = 0;
  monthViewTitleEl.textContent = "تفاصيل " + monthNum + "/" + yearNum + " (" + getActiveAccountLabel() + ")";
  monthViewDatesEl.innerHTML = "";

  activeList.forEach(function (item) {
    const itemMY = extractMonthYear(item);
    if (itemMY.month === monthNum && itemMY.year === yearNum) {
      if (item.type === "deposit") {
        totalIn = totalIn + item.amount;
      } else if (item.type === "withdraw") {
        totalOut = totalOut + item.amount;
      }

      const rowEl = document.createElement("div");
      if (currentTheme === "dark") {
        rowEl.className = "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-800 border border-slate-700";
      } else {
        rowEl.className = "flex items-center justify-between gap-2 px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200";
      }

      const leftInfoEl = document.createElement("div");
      leftInfoEl.className = "min-w-0 flex-1";

      const dateEl = document.createElement("div");
      dateEl.className = "font-medium truncate";
      const timePart = item.timeLine ? " - " + item.timeLine : "";
      dateEl.textContent = (item.dateLine || item.date || "") + timePart;

      const reasonEl = document.createElement("div");
      reasonEl.className = "text-[11px] text-slate-400 truncate mt-0.5";
      reasonEl.textContent = "السبب: " + (item.reason || "بدون سبب مسجل");

      leftInfoEl.appendChild(dateEl);
      leftInfoEl.appendChild(reasonEl);

      const amtEl = document.createElement("span");
      if (item.type === "deposit") {
        amtEl.className = "font-bold text-emerald-500 shrink-0";
        amtEl.textContent = "+" + formatCompactNumber(item.amount);
      } else {
        amtEl.className = "font-bold text-rose-500 shrink-0";
        amtEl.textContent = "-" + formatCompactNumber(item.amount);
      }

      rowEl.appendChild(leftInfoEl);
      rowEl.appendChild(amtEl);
      monthViewDatesEl.appendChild(rowEl);
    }
  });

  monthViewInEl.textContent = "+" + formatCompactNumber(totalIn);
  monthViewOutEl.textContent = "-" + formatCompactNumber(totalOut);
}

function showSettingsDynamicView() {
  homeViewEl.classList.add("hidden");
  monthDynamicViewEl.classList.add("hidden");
  topHeaderEl.classList.add("hidden");
  settingsDynamicViewEl.classList.remove("hidden");

  shortcutsPanelBoxEl.classList.add("hidden");
  shortcutsArrowIconEl.textContent = "<";
  renderShortcutsInSettings();
}

// ==========================================
// 4. إدارة الثيم (نهاري شمس / ليلي هلال)
// ==========================================
function applyTheme() {
  if (currentTheme === "dark") {
    themeIconEl.textContent = "☾";

    appBodyEl.classList.remove("bg-slate-100", "text-slate-800");
    appBodyEl.classList.add("bg-slate-950", "text-slate-100");

    mainContainerEl.classList.remove("bg-white");
    mainContainerEl.classList.add("bg-slate-900");

    appBrandTitleEl.classList.remove("text-slate-500");
    appBrandTitleEl.classList.add("text-slate-400");

    historyHeadingEl.classList.remove("text-slate-800");
    historyHeadingEl.classList.add("text-slate-100");

    openMenuBtn.classList.remove("hover:bg-slate-100");
    openMenuBtn.classList.add("hover:bg-slate-800");

    sideMenuPanel.classList.remove("bg-white", "text-slate-800");
    sideMenuPanel.classList.add("bg-slate-900", "text-slate-100");

    transactionModalCard.classList.remove("bg-white", "text-slate-800");
    transactionModalCard.classList.add("bg-slate-900", "text-slate-100");

    infoModalCard.classList.remove("bg-white", "text-slate-800");
    infoModalCard.classList.add("bg-slate-900", "text-slate-100");

    amountInputEl.classList.remove("text-slate-800", "focus:border-slate-800", "border-slate-300", "border");
    amountInputEl.classList.add("text-black", "bg-white");

    reasonInputEl.classList.remove("text-slate-800", "focus:border-slate-800", "border-slate-300", "border");
    reasonInputEl.classList.add("text-black", "bg-white");

    walletCardEl.classList.remove("bg-slate-900");
    walletCardEl.classList.add("bg-gradient-to-br", "from-red-300", "via-indigo-900", "to-slate-800");

    savingsCardEl.classList.remove("bg-slate-900");
    savingsCardEl.classList.add("bg-gradient-to-br", "from-emerald-400/30", "via-slate-900", "to-indigo-950");
  } else {
    themeIconEl.textContent = "☀";

    appBodyEl.classList.remove("bg-slate-950", "text-slate-100");
    appBodyEl.classList.add("bg-slate-100", "text-slate-800");

    mainContainerEl.classList.remove("bg-slate-900");
    mainContainerEl.classList.add("bg-white");

    appBrandTitleEl.classList.remove("text-slate-400");
    appBrandTitleEl.classList.add("text-slate-500");

    historyHeadingEl.classList.remove("text-slate-100");
    historyHeadingEl.classList.add("text-slate-800");

    openMenuBtn.classList.remove("hover:bg-slate-800");
    openMenuBtn.classList.add("hover:bg-slate-100");

    sideMenuPanel.classList.remove("bg-slate-900", "text-slate-100");
    sideMenuPanel.classList.add("bg-white", "text-slate-800");

    transactionModalCard.classList.remove("bg-slate-900", "text-slate-100");
    transactionModalCard.classList.add("bg-white", "text-slate-800");

    infoModalCard.classList.remove("bg-slate-900", "text-slate-100");
    infoModalCard.classList.add("bg-white", "text-slate-800");

    amountInputEl.classList.remove("text-black", "bg-white");
    amountInputEl.classList.add("text-slate-800", "focus:border-slate-800", "border-slate-300", "border");

    reasonInputEl.classList.remove("text-black", "bg-white");
    reasonInputEl.classList.add("text-slate-800", "focus:border-slate-800", "border-slate-300", "border");

    walletCardEl.classList.remove("bg-gradient-to-br", "from-red-300", "via-indigo-900", "to-slate-800");
    walletCardEl.classList.add("bg-slate-900");

    savingsCardEl.classList.remove("bg-gradient-to-br", "from-emerald-400/30", "via-slate-900", "to-indigo-950");
    savingsCardEl.classList.add("bg-slate-900");
  }
}

function toggleTheme() {
  if (currentTheme === "light") {
    currentTheme = "dark";
  } else {
    currentTheme = "light";
  }

  saveThemeToStorage();
  applyTheme();
  renderApp();
}

// ==========================================
// 5. دوال تنسيق التاريخ والأرقام (K و m)
// ==========================================
function getFormattedDateParts() {
  const now = new Date();
  const day = now.getDate();
  const month = now.getMonth() + 1;
  const year = now.getFullYear();

  const hours24 = now.getHours();
  const minutes = now.getMinutes();

  let period = "am";
  if (hours24 >= 12) {
    period = "pm";
  }

  let hours12 = hours24 % 12;
  if (hours12 === 0) {
    hours12 = 12;
  }

  let formattedMinutes = String(minutes);
  if (minutes < 10) {
    formattedMinutes = "0" + minutes;
  }

  return {
    day: day,
    month: month,
    year: year,
    dateLine: day + "/" + month + "/" + year,
    timeLine: hours12 + ":" + formattedMinutes + period,
  };
}

function getCurrentMonthYear() {
  const now = new Date();
  return {
    month: now.getMonth() + 1,
    year: now.getFullYear(),
  };
}

function extractMonthYear(item) {
  let m = 0;
  let y = 0;

  if (item.month !== undefined) {
    m = Number(item.month);
  }
  if (item.year !== undefined) {
    y = Number(item.year);
  }

  if ((m <= 0 || y <= 0) && item.dateLine !== undefined) {
    const parts = item.dateLine.split("/");
    if (parts.length >= 3) {
      if (m <= 0) {
        m = Number(parts[1]);
      }
      if (y <= 0) {
        y = Number(parts[2]);
      }
    }
  }

  return { month: m, year: y };
}

function formatCompactNumber(num) {
  const absNum = Math.abs(num);
  let sign = "";
  if (num < 0) {
    sign = "-";
  }

  if (absNum >= 1000000) {
    const millions = Math.floor((absNum / 1000000) * 1000) / 1000;
    return sign + millions + "m";
  }

  if (absNum >= 1000) {
    const thousands = Math.floor((absNum / 1000) * 1000) / 1000;
    return sign + thousands + "K";
  }

  return sign + absNum;
}

function updateBalanceFontSize(el, textValue) {
  el.classList.remove("text-xl", "text-2xl", "sm:text-3xl");
  if (textValue.length >= 9) {
    el.classList.add("text-xl");
  } else {
    el.classList.add("text-2xl", "sm:text-3xl");
  }
}

// ==========================================
// 6. حساب الرصيد الإجمالي وتفاصيل زر c لما قبل العملية
// ==========================================
function calculateTotalBalanceForList(list) {
  let total = 0;

  list.forEach(function (item) {
    if (item.type === "deposit") {
      total = total + item.amount;
    } else if (item.type === "withdraw") {
      total = total - item.amount;
    }
  });

  return total;
}

function calculatePriorPeriodSummary(displayedIndex, displayedList) {
  const targetItem = displayedList[displayedIndex];
  const fullList = getActiveList();

  let targetFullIndex = -1;
  fullList.forEach(function (item, idx) {
    if (item.id === targetItem.id && targetFullIndex === -1) {
      targetFullIndex = idx;
    }
  });

  if (targetFullIndex === -1) {
    targetFullIndex = displayedIndex;
  }

  let netBefore = 0;
  let totalDepositedBefore = 0;
  let totalWithdrawnBefore = 0;

  // في المصفوفة، الأحدث في البداية والأقدم في النهاية.
  // العمليات التي حدثت قبل العملية المحددة هي العناصر بعد targetFullIndex حتى نهاية المصفوفة.
  for (let i = fullList.length - 1; i > targetFullIndex; i = i - 1) {
    const prevItem = fullList[i];
    if (prevItem.type === "deposit") {
      totalDepositedBefore = totalDepositedBefore + prevItem.amount;
      netBefore = netBefore + prevItem.amount;
    } else if (prevItem.type === "withdraw") {
      totalWithdrawnBefore = totalWithdrawnBefore + prevItem.amount;
      netBefore = netBefore - prevItem.amount;
    }
  }

  return {
    netBefore: netBefore,
    totalDepositedBefore: totalDepositedBefore,
    totalWithdrawnBefore: totalWithdrawnBefore,
  };
}

// ==========================================
// 7. الأشهر الماضية (غير الشهر والسنة الحالية)
// ==========================================
function getCurrentMonthTransactions() {
  const currentMY = getCurrentMonthYear();
  const activeList = getActiveList();
  const filtered = [];

  activeList.forEach(function (item) {
    const itemMY = extractMonthYear(item);
    if (itemMY.month === currentMY.month && itemMY.year === currentMY.year) {
      filtered.push(item);
    }
  });

  return filtered;
}

function renderMonthsList() {
  monthsScrollBoxEl.innerHTML = "";

  const currentMY = getCurrentMonthYear();
  const activeList = getActiveList();
  const uniquePeriods = [];

  activeList.forEach(function (item) {
    const itemMY = extractMonthYear(item);
    if (itemMY.month <= 0 || itemMY.year <= 0) {
      return;
    }

    // الشهر والسنة الحالية معروضان في السجل الرئيسي؛ الأشهر السابقة تظهر هنا
    const isCurrentPeriod = itemMY.month === currentMY.month && itemMY.year === currentMY.year;
    if (isCurrentPeriod) {
      return;
    }

    let exists = false;
    uniquePeriods.forEach(function (p) {
      if (p.month === itemMY.month && p.year === itemMY.year) {
        exists = true;
      }
    });

    if (exists === false) {
      uniquePeriods.push({ month: itemMY.month, year: itemMY.year });
    }
  });

  if (uniquePeriods.length === 0) {
    const emptyMonthEl = document.createElement("div");
    emptyMonthEl.className = "text-center text-xs text-slate-400 py-6";
    emptyMonthEl.textContent = "لا توجد أشهر ماضية بعد";
    monthsScrollBoxEl.appendChild(emptyMonthEl);
    return;
  }

  uniquePeriods.forEach(function (period) {
    const monthBtn = document.createElement("button");
    monthBtn.type = "button";
    monthBtn.className = "w-full text-right px-3 py-2 rounded-lg border border-slate-200 hover:bg-slate-500/10 text-xs font-semibold flex items-center justify-between";
    monthBtn.textContent = period.month + "/" + period.year;
    monthBtn.onclick = function () {
      closeSideMenu();
      showMonthDynamicView(period.month, period.year);
    };
    monthsScrollBoxEl.appendChild(monthBtn);
  });
}

// ==========================================
// 8. إدارة الاختصارات في الإعدادات والقائمة المنسدلة
// ==========================================
function updateUnitButtonLabel() {
  if (selectedUnit === "K") {
    unitMultiplierBtn.textContent = "K";
  } else if (selectedUnit === "m") {
    unitMultiplierBtn.textContent = "m";
  } else {
    unitMultiplierBtn.textContent = "عادي";
  }
}

function cycleUnitMultiplier() {
  if (selectedUnit === "none") {
    selectedUnit = "K";
  } else if (selectedUnit === "K") {
    selectedUnit = "m";
  } else {
    selectedUnit = "none";
  }
  updateUnitButtonLabel();
}

function renderShortcutsInSettings() {
  shortcutsListBoxEl.innerHTML = "";

  if (reasonShortcuts.length === 0) {
    const emptyEl = document.createElement("div");
    emptyEl.className = "text-slate-400 text-center py-3";
    emptyEl.textContent = "لا توجد اختصارات محفوظة";
    shortcutsListBoxEl.appendChild(emptyEl);
    return;
  }

  reasonShortcuts.forEach(function (entry, idx) {
    const rowEl = document.createElement("div");
    rowEl.className = "flex items-center justify-between px-3 py-2 rounded-lg border border-slate-500/20";

    const labelEl = document.createElement("span");
    labelEl.textContent = entry.code + " ← " + entry.reason;

    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "text-rose-500 font-semibold px-2";
    delBtn.textContent = "حذف";
    delBtn.onclick = function () {
      deleteShortcutAt(idx);
    };

    rowEl.appendChild(labelEl);
    rowEl.appendChild(delBtn);
    shortcutsListBoxEl.appendChild(rowEl);
  });
}

function addReasonShortcut() {
  const reasonVal = shortcutReasonInputEl.value.trim();
  const codeVal = shortcutCodeInputEl.value.trim();

  if (reasonVal === "" || codeVal === "") {
    alert("الرجاء إدخال السبب والاختصار");
    return;
  }

  if (codeVal.length > 4) {
    alert("الاختصار مسموح حتى 4 أحرف كحد أقصى");
    return;
  }

  const updated = [];
  reasonShortcuts.forEach(function (item) {
    if (item.code !== codeVal) {
      updated.push(item);
    }
  });

  updated.push({
    code: codeVal,
    reason: reasonVal,
  });

  reasonShortcuts = updated;
  saveShortcutsToStorage();
  shortcutReasonInputEl.value = "";
  shortcutCodeInputEl.value = "";
  renderShortcutsInSettings();
}

function deleteShortcutAt(targetIdx) {
  const updated = [];
  reasonShortcuts.forEach(function (item, idx) {
    if (idx !== targetIdx) {
      updated.push(item);
    }
  });
  reasonShortcuts = updated;
  saveShortcutsToStorage();
  renderShortcutsInSettings();
}

function renderReasonDropdownList() {
  reasonDropdownMenu.innerHTML = "";

  if (reasonShortcuts.length === 0) {
    const emptyEl = document.createElement("div");
    emptyEl.className = "text-xs text-slate-400 px-2 py-1.5 text-center";
    emptyEl.textContent = "أضف اختصارات من الإعدادات";
    reasonDropdownMenu.appendChild(emptyEl);
    return;
  }

  reasonShortcuts.forEach(function (entry) {
    const itemBtn = document.createElement("button");
    itemBtn.type = "button";
    itemBtn.className = "w-full text-right px-2.5 py-1.5 rounded-lg hover:bg-slate-100 text-xs flex items-center justify-between";

    const codeSpan = document.createElement("span");
    codeSpan.className = "font-bold text-slate-900";
    codeSpan.textContent = entry.code;

    const reasonSpan = document.createElement("span");
    reasonSpan.className = "text-slate-600 truncate mr-2";
    reasonSpan.textContent = entry.reason;

    itemBtn.appendChild(codeSpan);
    itemBtn.appendChild(reasonSpan);

    itemBtn.onclick = function () {
      reasonInputEl.value = entry.reason;
      reasonDropdownMenu.classList.add("hidden");
      reasonInputEl.focus();
    };

    reasonDropdownMenu.appendChild(itemBtn);
  });
}

// ==========================================
// 9. عرض الرصيد وسطور السجل في الصفحة
// ==========================================
function renderApp() {
  const walletTotal = calculateTotalBalanceForList(walletTransactions);
  const formattedWallet = formatCompactNumber(walletTotal);
  walletBalanceAmountEl.textContent = formattedWallet;
  updateBalanceFontSize(walletBalanceAmountEl, formattedWallet);

  const savingsTotal = calculateTotalBalanceForList(savingsTransactions);
  const formattedSavings = formatCompactNumber(savingsTotal);
  savingsBalanceAmountEl.textContent = formattedSavings;
  updateBalanceFontSize(savingsBalanceAmountEl, formattedSavings);

  activeAccountBadgeEl.textContent = "الحساب النشط: " + getActiveAccountLabel();

  const visibleTransactions = getCurrentMonthTransactions();
  recordsCountEl.textContent = visibleTransactions.length + " عمليات";

  renderMonthsList();

  transactionsListEl.innerHTML = "";

  if (visibleTransactions.length === 0) {
    const emptyDiv = document.createElement("div");
    emptyDiv.className = "text-center text-slate-400 text-sm py-8 border border-dashed border-slate-300 rounded-xl";
    emptyDiv.textContent = "لا توجد عمليات مسجلة في هذا الشهر";
    transactionsListEl.appendChild(emptyDiv);
    return;
  }

  visibleTransactions.forEach(function (item, index) {
    const rowDiv = document.createElement("div");
    rowDiv.style.gridTemplateColumns = "minmax(0, 1.35fr) auto minmax(0, 1.1fr) auto";
    if (currentTheme === "dark") {
      rowDiv.className = "grid items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs overflow-hidden";
    } else {
      rowDiv.className = "grid items-center gap-2 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs overflow-hidden";
    }

    const dateGridDiv = document.createElement("div");
    dateGridDiv.className = "grid grid-rows-2 leading-tight min-w-0";

    const dateTopDiv = document.createElement("div");
    dateTopDiv.className = "font-medium truncate";
    if (item.dateLine !== undefined) {
      dateTopDiv.textContent = item.dateLine;
    } else {
      dateTopDiv.textContent = item.date || "";
    }

    const timeBottomDiv = document.createElement("div");
    timeBottomDiv.className = "text-[11px] text-slate-400 truncate";
    if (item.timeLine !== undefined) {
      timeBottomDiv.textContent = item.timeLine;
    } else {
      timeBottomDiv.textContent = "";
    }

    dateGridDiv.appendChild(dateTopDiv);
    dateGridDiv.appendChild(timeBottomDiv);

    const infoGridDiv = document.createElement("div");
    infoGridDiv.className = "grid grid-cols-2 gap-3 shrink-0";

    const infoBtn = document.createElement("button");
    infoBtn.type = "button";
    infoBtn.className = "w-6 h-6 rounded-full bg-slate-200 hover:bg-slate-300 text-slate-700 font-bold flex items-center justify-center shrink-0";
    infoBtn.textContent = "i";
    infoBtn.onclick = function () {
      showInfoPopup("سبب العملية", item.reason);
    };

    const beforeBalanceBtn = document.createElement("button");
    beforeBalanceBtn.type = "button";
    beforeBalanceBtn.className = "w-6 h-6 rounded-full bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold flex items-center justify-center shrink-0";
    beforeBalanceBtn.textContent = "c";
    beforeBalanceBtn.onclick = function () {
      const summary = calculatePriorPeriodSummary(index, visibleTransactions);
      const msg = "المجمل قبل هذه العملية: " + formatCompactNumber(summary.netBefore) + " (" + summary.netBefore + ")\n" + "فاتك هديك الفترة: +" + formatCompactNumber(summary.totalDepositedBefore) + " (+" + summary.totalDepositedBefore + ")\n" + "انسحب منك هديك الفترة: -" + formatCompactNumber(summary.totalWithdrawnBefore) + " (-" + summary.totalWithdrawnBefore + ")";
      showInfoPopup("تفاصيل ما قبل العملية", msg);
    };

    infoGridDiv.appendChild(infoBtn);
    infoGridDiv.appendChild(beforeBalanceBtn);

    const amountGridDiv = document.createElement("div");
    amountGridDiv.className = "min-w-0 text-center overflow-hidden";

    const amountSpan = document.createElement("span");
    const compactAmount = formatCompactNumber(item.amount);
    if (item.type === "deposit") {
      amountSpan.className = "font-bold text-emerald-500 text-xs sm:text-sm whitespace-nowrap block truncate";
      amountSpan.textContent = "+" + compactAmount;
    } else {
      amountSpan.className = "font-bold text-rose-500 text-xs sm:text-sm whitespace-nowrap block truncate";
      amountSpan.textContent = "-" + compactAmount;
    }
    amountGridDiv.appendChild(amountSpan);

    const deleteGridDiv = document.createElement("div");
    deleteGridDiv.className = "shrink-0";

    const deleteBtn = document.createElement("button");
    deleteBtn.type = "button";
    deleteBtn.className = "px-2 py-1 rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-700 font-semibold shrink-0 whitespace-nowrap";
    deleteBtn.textContent = "del";
    deleteBtn.onclick = function () {
      deleteTransaction(item.id);
    };
    deleteGridDiv.appendChild(deleteBtn);

    rowDiv.appendChild(dateGridDiv);
    rowDiv.appendChild(infoGridDiv);
    rowDiv.appendChild(amountGridDiv);
    rowDiv.appendChild(deleteGridDiv);

    transactionsListEl.appendChild(rowDiv);
  });
}

// ==========================================
// 10. إضافة عملية جديدة وحذف عملية
// ==========================================
function addNewTransaction() {
  const rawAmount = amountInputEl.value;
  let amountValue = Number(rawAmount);
  let reasonText = reasonInputEl.value.trim();

  if (rawAmount === "" || amountValue <= 0) {
    alert("الرجاء إدخال مبلغ صحيح أكبر من صفر");
    return;
  }

  if (selectedUnit === "K") {
    amountValue = amountValue * 1000;
  } else if (selectedUnit === "m") {
    amountValue = amountValue * 1000000;
  }

  if (reasonText === "") {
    reasonText = "بدون سبب مسجل";
  }

  const dateParts = getFormattedDateParts();

  const newRecord = {
    id: Date.now(),
    type: currentOperationType,
    amount: amountValue,
    reason: reasonText,
    month: dateParts.month,
    year: dateParts.year,
    dateLine: dateParts.dateLine,
    timeLine: dateParts.timeLine,
  };

  const currentList = getActiveList();
  currentList.unshift(newRecord);
  setActiveList(currentList);

  saveActiveAccountToStorage();
  renderApp();
  closeTransactionModal();
}

function deleteTransaction(recordId) {
  const currentList = getActiveList();
  const updatedList = [];

  currentList.forEach(function (item) {
    if (item.id !== recordId) {
      updatedList.push(item);
    }
  });

  setActiveList(updatedList);
  saveActiveAccountToStorage();
  renderApp();
}

// ==========================================
// 11. التحكم بالسحب الأفقي والنوافذ والقائمة
// ==========================================
function syncActiveAccountFromScroll() {
  const scrollLeft = accountsCarouselEl.scrollLeft;
  const cardWidth = accountsCarouselEl.clientWidth;
  if (cardWidth <= 0) {
    return;
  }

  // في RTL قد يكون scrollLeft سالباً أو موجباً حسب المتصفح، لذا نستخدم القيمة المطلقة
  const ratio = Math.abs(scrollLeft) / cardWidth;
  const nextAccount = ratio >= 0.5 ? "savings" : "wallet";

  if (nextAccount !== activeAccount) {
    activeAccount = nextAccount;
    renderApp();
  }
}

accountsCarouselEl.addEventListener("scroll", function () {
  syncActiveAccountFromScroll();
});

function openTransactionModal(type, targetAccount) {
  if (targetAccount === "wallet" || targetAccount === "savings") {
    activeAccount = targetAccount;
  }

  currentOperationType = type;
  selectedUnit = "none";
  updateUnitButtonLabel();
  reasonDropdownMenu.classList.add("hidden");
  amountInputEl.value = "";
  reasonInputEl.value = "";

  if (type === "deposit") {
    modalTitleEl.textContent = "إيداع مبلغ (+) - " + getActiveAccountLabel();
  } else {
    modalTitleEl.textContent = "سحب مبلغ (-) - " + getActiveAccountLabel();
  }

  transactionModal.classList.remove("hidden");
  transactionModal.classList.add("flex");
  amountInputEl.focus();
}

function closeTransactionModal() {
  reasonDropdownMenu.classList.add("hidden");
  transactionModal.classList.add("hidden");
  transactionModal.classList.remove("flex");
}

function showInfoPopup(title, message) {
  infoModalTitleEl.textContent = title;
  infoModalTextEl.textContent = message;
  infoModal.classList.remove("hidden");
  infoModal.classList.add("flex");
}

function closeInfoPopup() {
  infoModal.classList.add("hidden");
  infoModal.classList.remove("flex");
}

function closeSideMenu() {
  sideMenuOverlay.classList.add("hidden");
}

amountInputEl.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    if (amountInputEl.value.trim() !== "") {
      reasonInputEl.focus();
    }
  }
});

reasonInputEl.addEventListener("keydown", function (event) {
  if (event.key === "Enter") {
    event.preventDefault();
    addNewTransaction();
  }
});

walletDepositBtn.onclick = function () {
  openTransactionModal("deposit", "wallet");
};

walletWithdrawBtn.onclick = function () {
  openTransactionModal("withdraw", "wallet");
};

savingsDepositBtn.onclick = function () {
  openTransactionModal("deposit", "savings");
};

savingsWithdrawBtn.onclick = function () {
  openTransactionModal("withdraw", "savings");
};

unitMultiplierBtn.onclick = cycleUnitMultiplier;

reasonDropdownBtn.onclick = function () {
  if (reasonDropdownMenu.classList.contains("hidden")) {
    renderReasonDropdownList();
    reasonDropdownMenu.classList.remove("hidden");
  } else {
    reasonDropdownMenu.classList.add("hidden");
  }
};

closeModalBtn.onclick = closeTransactionModal;
saveTransactionBtn.onclick = addNewTransaction;
closeInfoModalBtn.onclick = closeInfoPopup;

openMenuBtn.onclick = function () {
  renderMonthsList();
  sideMenuOverlay.classList.remove("hidden");
};

closeMenuBtn.onclick = closeSideMenu;

sideMenuOverlay.onclick = function (event) {
  if (event.target === sideMenuOverlay) {
    closeSideMenu();
  }
};

toggleThemeBtn.onclick = toggleTheme;

openSettingsBtn.onclick = function () {
  closeSideMenu();
  showSettingsDynamicView();
};

toggleShortcutsSectionBtn.onclick = function () {
  if (shortcutsPanelBoxEl.classList.contains("hidden")) {
    shortcutsPanelBoxEl.classList.remove("hidden");
    shortcutsArrowIconEl.textContent = "⌄";
  } else {
    shortcutsPanelBoxEl.classList.add("hidden");
    shortcutsArrowIconEl.textContent = "<";
  }
};

backFromMonthBtn.onclick = showHomeView;
backFromSettingsBtn.onclick = showHomeView;
saveShortcutBtn.onclick = addReasonShortcut;

clearAllBtn.onclick = function () {
  localStorage.removeItem(WALLET_STORAGE_KEY);
  localStorage.removeItem(SAVINGS_STORAGE_KEY);
  walletTransactions = [];
  savingsTransactions = [];
  showHomeView();
  closeSideMenu();
};

// ==========================================
// 12. تشغيل التطبيق عند فتح الصفحة
// ==========================================
loadFromStorage();
applyTheme();
renderApp();

if ("serviceWorker" in navigator) {
  window.addEventListener("load", function () {
    navigator.serviceWorker.register("./sw.js");
  });
}