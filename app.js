/**
 * SplitRide - Mobile Carpool Fuel Calculator
 * Supports Metric & Imperial, Direct Fuel & Distance/Economy modes,
 * PWA installation, Offline caching, and Native Sharing.
 */

(function () {
  'use strict';

  // --- STATE ---
  const state = {
    mode: 'distance', // 'distance' | 'direct'
    peopleCount: 3,
    includeDriver: true,
    isRoundTrip: false,
    unitSystem: 'metric', // 'metric' | 'imperial'
    currency: '€',
    roundingRule: 0, // 0: exact, 0.5: nearest 0.5, 1: ceil 1, 5: ceil 5
    darkTheme: true,
    
    // Inputs
    distance: 0,
    consumption: 6.5,
    directFuel: 0,
    fuelPrice: 1.65,
    tolls: 0,
    parking: 0,
    carWear: 2,
    wearMode: 'percent', // 'percent' | 'fixed'

    // Route & Map State
    routePlannerOpen: true,
    waypoints: [
      { id: 'wp-start', query: '', label: '', lat: null, lon: null },
      { id: 'wp-end', query: '', label: '', lat: null, lon: null }
    ],
    routeDistanceMeters: null,
    routeDurationSeconds: null,
    routeLegs: [],
    activeMapPickId: null,

    // Storage
    cars: [],
    history: []
  };

  // --- DOM ELEMENTS ---
  const elements = {
    // Mode switcher
    tabDistance: document.getElementById('tabDistance'),
    tabDirectFuel: document.getElementById('tabDirectFuel'),
    modeDistanceSection: document.getElementById('modeDistanceSection'),
    modeDirectSection: document.getElementById('modeDirectSection'),

    // People stepper
    peopleCountInput: document.getElementById('peopleCountInput'),
    peopleMinusBtn: document.getElementById('peopleMinusBtn'),
    peoplePlusBtn: document.getElementById('peoplePlusBtn'),
    peopleCountLabel: document.getElementById('peopleCountLabel'),
    includeDriverToggle: document.getElementById('includeDriverToggle'),
    driverSplitDesc: document.getElementById('driverSplitDesc'),
    splitBadge: document.getElementById('splitBadge'),

    // Route & Map Planner
    routePlanner: document.getElementById('routePlanner'),
    routeOfflineBadge: document.getElementById('routeOfflineBadge'),
    toggleRoutePlannerBtn: document.getElementById('toggleRoutePlannerBtn'),
    routePlannerBody: document.getElementById('routePlannerBody'),
    waypointsContainer: document.getElementById('waypointsContainer'),
    addStopBtn: document.getElementById('addStopBtn'),
    reverseRouteBtn: document.getElementById('reverseRouteBtn'),
    calcRouteBtn: document.getElementById('calcRouteBtn'),
    mapPickBanner: document.getElementById('mapPickBanner'),
    mapPickText: document.getElementById('mapPickText'),
    cancelMapPickBtn: document.getElementById('cancelMapPickBtn'),
    routeMapWrapper: document.getElementById('routeMapWrapper'),
    routeMap: document.getElementById('routeMap'),
    toggleMapSizeBtn: document.getElementById('toggleMapSizeBtn'),
    routeSummaryBar: document.getElementById('routeSummaryBar'),
    routeSummaryMain: document.getElementById('routeSummaryMain'),
    routeLegsList: document.getElementById('routeLegsList'),

    // Inputs
    distanceInput: document.getElementById('distanceInput'),
    distanceLabel: document.getElementById('distanceLabel'),
    distanceUnitSuffix: document.getElementById('distanceUnitSuffix'),
    roundTripBtn: document.getElementById('roundTripBtn'),
    consumptionInput: document.getElementById('consumptionInput'),
    consumptionLabel: document.getElementById('consumptionLabel'),
    consumptionUnitSuffix: document.getElementById('consumptionUnitSuffix'),
    carShortcutsContainer: document.getElementById('carShortcutsContainer'),
    manageCarsBtn: document.getElementById('manageCarsBtn'),
    directFuelInput: document.getElementById('directFuelInput'),
    directFuelLabel: document.getElementById('directFuelLabel'),
    directFuelUnitSuffix: document.getElementById('directFuelUnitSuffix'),
    fuelPriceInput: document.getElementById('fuelPriceInput'),
    fuelPriceLabel: document.getElementById('fuelPriceLabel'),
    fuelPriceUnitSuffix: document.getElementById('fuelPriceUnitSuffix'),
    currencyBadge: document.getElementById('currencyBadge'),

    // Extra expenses
    extraExpensesAccordion: document.getElementById('extraExpensesAccordion'),
    accordionToggleBtn: document.getElementById('accordionToggleBtn'),
    tollsInput: document.getElementById('tollsInput'),
    parkingInput: document.getElementById('parkingInput'),
    carWearInput: document.getElementById('carWearInput'),
    wearModePercentBtn: document.getElementById('wearModePercentBtn'),
    wearModeFixedBtn: document.getElementById('wearModeFixedBtn'),
    wearSuffix: document.getElementById('wearSuffix'),
    wearHelpText: document.getElementById('wearHelpText'),
    currencySymbols: document.querySelectorAll('.currency-symbol'),

    // Hero Results
    heroCurrency: document.getElementById('heroCurrency'),
    perPersonAmount: document.getElementById('perPersonAmount'),
    driverShareSubtext: document.getElementById('driverShareSubtext'),
    metricTotalCost: document.getElementById('metricTotalCost'),
    metricFuelUsed: document.getElementById('metricFuelUsed'),
    metricDriverCollects: document.getElementById('metricDriverCollects'),

    // Summary list
    summaryFuelCost: document.getElementById('summaryFuelCost'),
    summaryExtraCost: document.getElementById('summaryExtraCost'),
    summaryTotalCost: document.getElementById('summaryTotalCost'),
    summarySplitRule: document.getElementById('summarySplitRule'),
    summaryPassengerOwes: document.getElementById('summaryPassengerOwes'),

    // Actions
    shareBtn: document.getElementById('shareBtn'),
    saveTripBtn: document.getElementById('saveTripBtn'),
    resetBtn: document.getElementById('resetBtn'),

    // Modals
    phoneModal: document.getElementById('phoneModal'),
    carModal: document.getElementById('carModal'),
    historyModal: document.getElementById('historyModal'),
    settingsModal: document.getElementById('settingsModal'),
    installGuideModal: document.getElementById('installGuideModal'),
    closeInstallGuideBtn: document.getElementById('closeInstallGuideBtn'),
    
    // Modal openers
    headerPhoneBtn: document.getElementById('headerPhoneBtn'),
    openPhoneModalBtn: document.getElementById('openPhoneModalBtn'),
    carProfilesBtn: document.getElementById('carProfilesBtn'),
    historyBtn: document.getElementById('historyBtn'),
    settingsBtn: document.getElementById('settingsBtn'),

    // QR Code elements
    qrcodeCanvas: document.getElementById('qrcodeCanvas'),
    phoneUrlDisplay: document.getElementById('phoneUrlDisplay'),
    copyUrlBtn: document.getElementById('copyUrlBtn'),

    // Cars & History dynamic containers
    carsList: document.getElementById('carsList'),
    newCarName: document.getElementById('newCarName'),
    newCarEconomy: document.getElementById('newCarEconomy'),
    newCarEconomyLabel: document.getElementById('newCarEconomyLabel'),
    saveCarBtn: document.getElementById('saveCarBtn'),
    historyListContainer: document.getElementById('historyListContainer'),
    clearHistoryBtn: document.getElementById('clearHistoryBtn'),

    // Settings elements
    unitMetricBtn: document.getElementById('unitMetricBtn'),
    unitImperialBtn: document.getElementById('unitImperialBtn'),
    currencySelect: document.getElementById('currencySelect'),
    customCurrencyWrap: document.getElementById('customCurrencyWrap'),
    customCurrencyInput: document.getElementById('customCurrencyInput'),
    roundingSelect: document.getElementById('roundingSelect'),
    darkThemeToggle: document.getElementById('darkThemeToggle'),
    metaThemeColor: document.getElementById('metaThemeColor'),

    // PC view controls
    toggleViewBtn: document.getElementById('toggleViewBtn'),
    deviceContainer: document.getElementById('deviceContainer'),

    // PWA & Toast
    installBanner: document.getElementById('installBanner'),
    pwaInstallBtn: document.getElementById('pwaInstallBtn'),
    toastMessage: document.getElementById('toastMessage'),
    toastText: document.getElementById('toastText')
  };

  let deferredPrompt = null;
  let calculationResult = {};
  let mapInstance = null;
  let mapTileLayer = null;
  let mapUsingOsmFallback = false;
  let routeHaloLayer = null;
  let routeLineLayer = null;
  let waypointMarkers = {};
  let nextStopSeq = 1;
  let routeAbortController = null;
  const searchTimers = {};
  const searchControllers = {};

  // --- INITIALIZATION ---
  function init() {
    loadSettings();
    loadCars();
    loadHistory();
    renderWaypoints();
    initRouteMap();
    updateOnlineStatus();
    setupEventListeners();
    applyUnitSystemUI();
    applyTheme();
    if (!elements.carWearInput.value) {
      elements.carWearInput.value = '2';
    }
    calculate();
    initServiceWorker();
    setupPwaPrompt();
  }

  // --- HAPTIC FEEDBACK ---
  function vibrate(ms = 15) {
    if ('vibrate' in navigator) {
      try { navigator.vibrate(ms); } catch (e) {}
    }
  }

  // --- LOCAL STORAGE HELPERS ---
  function loadSettings() {
    try {
      const saved = localStorage.getItem('splitride_settings');
      if (saved) {
        const parsed = JSON.parse(saved);
        state.unitSystem = parsed.unitSystem || 'metric';
        state.currency = parsed.currency || '€';
        state.roundingRule = parseFloat(parsed.roundingRule) || 0;
        state.darkTheme = parsed.darkTheme !== undefined ? parsed.darkTheme : true;
      }
      
      const lastInput = localStorage.getItem('splitride_inputs');
      if (lastInput) {
        const parsedIn = JSON.parse(lastInput);
        if (parsedIn.consumption) state.consumption = parseFloat(parsedIn.consumption);
        if (parsedIn.fuelPrice) state.fuelPrice = parseFloat(parsedIn.fuelPrice);
        if (parsedIn.peopleCount) state.peopleCount = parseInt(parsedIn.peopleCount, 10);
      }
    } catch (e) {
      console.warn('Could not load settings from storage', e);
    }

    // Set initial input element values
    elements.peopleCountInput.value = state.peopleCount;
    elements.consumptionInput.value = state.consumption || '';
    elements.fuelPriceInput.value = state.fuelPrice || '';
    elements.currencySelect.value = ['€', '$', '£', 'zł', 'Kč', 'Ft', 'CHF', 'kr'].includes(state.currency) ? state.currency : 'custom';
    if (elements.currencySelect.value === 'custom') {
      elements.customCurrencyWrap.style.display = 'block';
      elements.customCurrencyInput.value = state.currency;
    }
    elements.roundingSelect.value = state.roundingRule.toString();
    elements.darkThemeToggle.checked = state.darkTheme;
  }

  function saveSettings() {
    try {
      localStorage.setItem('splitride_settings', JSON.stringify({
        unitSystem: state.unitSystem,
        currency: state.currency,
        roundingRule: state.roundingRule,
        darkTheme: state.darkTheme
      }));
      localStorage.setItem('splitride_inputs', JSON.stringify({
        consumption: state.consumption,
        fuelPrice: state.fuelPrice,
        peopleCount: state.peopleCount
      }));
    } catch (e) {}
  }

  function loadCars() {
    try {
      const saved = localStorage.getItem('splitride_cars');
      if (saved) {
        state.cars = JSON.parse(saved);
      } else {
        // Defaults
        state.cars = [
          { id: 1, name: 'Compact / Diesel', economy: 5.2 },
          { id: 2, name: 'Sedan / Petrol', economy: 6.8 },
          { id: 3, name: 'SUV / City', economy: 8.5 }
        ];
      }
    } catch (e) {
      state.cars = [];
    }
    renderCarsList();
    renderCarShortcuts();
  }

  function saveCars() {
    try {
      localStorage.setItem('splitride_cars', JSON.stringify(state.cars));
    } catch (e) {}
    renderCarsList();
    renderCarShortcuts();
  }

  function loadHistory() {
    try {
      const saved = localStorage.getItem('splitride_history');
      if (saved) {
        state.history = JSON.parse(saved);
      }
    } catch (e) {
      state.history = [];
    }
    renderHistoryList();
  }

  function saveHistory() {
    try {
      localStorage.setItem('splitride_history', JSON.stringify(state.history));
    } catch (e) {}
    renderHistoryList();
  }

  // --- UNIT SYSTEM & UI ADAPTATION ---
  function applyUnitSystemUI() {
    const isMetric = state.unitSystem === 'metric';
    
    // Toggle buttons
    elements.unitMetricBtn.classList.toggle('active', isMetric);
    elements.unitImperialBtn.classList.toggle('active', !isMetric);

    // Labels & Suffixes
    elements.distanceLabel.textContent = isMetric ? 'Driven Distance' : 'Driven Distance';
    elements.distanceUnitSuffix.textContent = isMetric ? 'km' : 'miles';
    
    elements.consumptionLabel.textContent = isMetric ? 'Fuel Consumption Rate' : 'Fuel Economy (MPG)';
    elements.consumptionUnitSuffix.textContent = isMetric ? 'L / 100km' : 'MPG';
    elements.newCarEconomyLabel.textContent = isMetric ? 'Consumption (L/100km)' : 'Fuel Economy (MPG)';

    elements.directFuelLabel.textContent = isMetric ? 'Total Fuel Burned' : 'Total Fuel Burned';
    elements.directFuelUnitSuffix.textContent = isMetric ? 'Liters' : 'Gallons';

    elements.fuelPriceLabel.textContent = isMetric ? 'Fuel Price' : 'Fuel Price';
    elements.fuelPriceUnitSuffix.textContent = `${state.currency} / ${isMetric ? 'L' : 'gal'}`;
    elements.currencyBadge.textContent = `${state.currency} / ${isMetric ? 'L' : 'gal'}`;

    // Update car shortcuts for current unit system
    renderCarShortcuts();

    // Sync route distance & leg summaries if a route is active
    if (state.routeDistanceMeters !== null) {
      syncDistanceInputFromRoute();
      renderRouteSummary();
    }

    // Currency symbols
    elements.heroCurrency.textContent = state.currency;
    elements.currencySymbols.forEach(el => el.textContent = state.currency);
  }

  function applyTheme() {
    if (state.darkTheme) {
      document.body.classList.remove('light-theme');
      elements.metaThemeColor.setAttribute('content', '#0b1120');
    } else {
      document.body.classList.add('light-theme');
      elements.metaThemeColor.setAttribute('content', '#ffffff');
    }
    updateMapThemeTiles();
  }

  // --- CALCULATION ENGINE ---
  function calculate() {
    const isMetric = state.unitSystem === 'metric';
    const people = Math.max(1, state.peopleCount);
    const includeDriver = state.includeDriver;

    // Read current form values
    let rawDistance = parseFloat(elements.distanceInput.value) || 0;
    let actualDistance = state.isRoundTrip ? rawDistance * 2 : rawDistance;
    let consumption = parseFloat(elements.consumptionInput.value) || 0;
    let directFuel = parseFloat(elements.directFuelInput.value) || 0;
    let fuelPrice = parseFloat(elements.fuelPriceInput.value) || 0;

    let tolls = parseFloat(elements.tollsInput.value) || 0;
    let parking = parseFloat(elements.parkingInput.value) || 0;
    let rawCarWear = parseFloat(elements.carWearInput.value) || 0;

    let fuelBurned = 0;
    let fuelCost = 0;

    if (state.mode === 'distance') {
      if (actualDistance > 0 && consumption > 0) {
        if (isMetric) {
          // Liters = (km * L/100km) / 100
          fuelBurned = (actualDistance * consumption) / 100;
        } else {
          // Gallons = miles / MPG
          fuelBurned = actualDistance / consumption;
        }
        fuelCost = fuelBurned * fuelPrice;
      }
    } else {
      // Direct fuel mode
      fuelBurned = directFuel;
      fuelCost = fuelBurned * fuelPrice;
    }

    // Maintenance cost: either % of fuel cost (scales with driven distance) or fixed amount
    let carWearCost = 0;
    if (state.wearMode === 'percent') {
      carWearCost = Math.max(0, (fuelCost * rawCarWear) / 100);
    } else {
      carWearCost = Math.max(0, rawCarWear);
    }

    let extraCosts = Math.max(0, tolls) + Math.max(0, parking) + carWearCost;
    const totalTripCost = Math.max(0, fuelCost + extraCosts);

    // Split calculations
    let payingPassengersCount = 0;
    let perPersonExact = 0;
    let driverCollects = 0;
    let driverPaysShare = 0;
    let splitDescription = '';

    if (includeDriver) {
      // Driver pays equal share
      payingPassengersCount = people - 1;
      perPersonExact = people > 0 ? (totalTripCost / people) : 0;
      driverPaysShare = perPersonExact;
      driverCollects = perPersonExact * payingPassengersCount;
      splitDescription = `${people} people split equally (Driver included)`;
    } else {
      // Driver rides free / passengers pay for car
      if (people > 1) {
        payingPassengersCount = people - 1;
        perPersonExact = totalTripCost / payingPassengersCount;
        driverPaysShare = 0;
        driverCollects = totalTripCost;
        splitDescription = `${payingPassengersCount} passenger${payingPassengersCount > 1 ? 's' : ''} pay (Driver rides free)`;
      } else {
        // Solo driver
        payingPassengersCount = 0;
        perPersonExact = 0;
        driverPaysShare = totalTripCost;
        driverCollects = 0;
        splitDescription = `Solo driver (100% covered by driver)`;
      }
    }

    // Apply Rounding
    let perPersonDisplay = perPersonExact;
    if (state.roundingRule === 0.5) {
      perPersonDisplay = Math.round(perPersonExact * 2) / 2;
    } else if (state.roundingRule === 1) {
      perPersonDisplay = Math.ceil(perPersonExact);
    } else if (state.roundingRule === 5) {
      perPersonDisplay = Math.ceil(perPersonExact / 5) * 5;
    }

    // Recalculate collected based on rounded amount
    const totalDriverCollectsRounded = perPersonDisplay * payingPassengersCount;

    // Save calculation snapshot
    calculationResult = {
      isMetric,
      distance: actualDistance,
      rawDistance,
      isRoundTrip: state.isRoundTrip,
      consumption,
      directFuel,
      fuelBurned,
      fuelPrice,
      fuelCost,
      tolls,
      parking,
      rawCarWear,
      carWearCost,
      wearMode: state.wearMode,
      extraCosts,
      totalTripCost,
      people,
      includeDriver,
      payingPassengersCount,
      perPersonExact,
      perPersonDisplay,
      driverCollects: totalDriverCollectsRounded,
      driverPaysShare,
      currency: state.currency
    };

    // Update UI elements
    updateUI();
  }

  function formatMoney(amount) {
    return isNaN(amount) ? '0.00' : Number(amount).toFixed(2);
  }

  function updateUI() {
    const r = calculationResult;
    const unitFuel = r.isMetric ? 'L' : 'gal';
    const unitDist = r.isMetric ? 'km' : 'mi';

    // Hero amounts
    elements.perPersonAmount.textContent = formatMoney(r.perPersonDisplay);
    elements.metricTotalCost.textContent = `${state.currency}${formatMoney(r.totalTripCost)}`;
    elements.metricFuelUsed.textContent = `${r.fuelBurned.toFixed(1)} ${unitFuel}`;
    elements.metricDriverCollects.textContent = `${state.currency}${formatMoney(r.driverCollects)}`;

    // Driver share subtext
    if (r.includeDriver) {
      elements.driverShareSubtext.textContent = `(Driver also pays ${state.currency}${formatMoney(r.perPersonDisplay)})`;
    } else {
      elements.driverShareSubtext.textContent = `(Driver pays ${state.currency}0.00)`;
    }

    // Split badge & labels
    elements.peopleCountLabel.textContent = `${r.people} Person${r.people > 1 ? 's' : ''}`;
    elements.splitBadge.textContent = r.includeDriver ? `${r.people} people equal split` : `${r.payingPassengersCount} paying passengers`;
    elements.driverSplitDesc.textContent = r.includeDriver
      ? `Driver pays equal share (Split by ${r.people})`
      : `Passengers cover costs (Split by ${Math.max(1, r.people - 1)} passenger${r.people > 2 ? 's' : ''})`;

    // Summary breakdown table
    elements.summaryFuelCost.textContent = `${state.currency}${formatMoney(r.fuelCost)} (${r.fuelBurned.toFixed(1)} ${unitFuel})`;
    
    let extraBreakdown = `${state.currency}${formatMoney(r.extraCosts)}`;
    if (r.carWearCost > 0) {
      if (r.wearMode === 'percent') {
        extraBreakdown += ` (${r.rawCarWear}% wear: ${state.currency}${formatMoney(r.carWearCost)})`;
      }
    }
    elements.summaryExtraCost.textContent = extraBreakdown;
    elements.summaryTotalCost.textContent = `${state.currency}${formatMoney(r.totalTripCost)}`;
    elements.summarySplitRule.textContent = r.includeDriver ? `Equal (${r.people} ways)` : `Passengers only (${r.payingPassengersCount} ways)`;
    elements.summaryPassengerOwes.textContent = `${state.currency}${formatMoney(r.perPersonDisplay)}`;
  }

  // --- EVENT LISTENERS ---
  function setupEventListeners() {
    // Mode switcher tabs
    elements.tabDistance.addEventListener('click', () => {
      vibrate(15);
      state.mode = 'distance';
      elements.tabDistance.classList.add('active');
      elements.tabDirectFuel.classList.remove('active');
      elements.tabDistance.setAttribute('aria-selected', 'true');
      elements.tabDirectFuel.setAttribute('aria-selected', 'false');
      elements.modeDistanceSection.style.display = 'block';
      elements.modeDirectSection.style.display = 'none';
      if (mapInstance && state.routePlannerOpen) {
        setTimeout(() => mapInstance.invalidateSize(), 60);
      }
      calculate();
    });

    elements.tabDirectFuel.addEventListener('click', () => {
      vibrate(15);
      state.mode = 'direct';
      elements.tabDirectFuel.classList.add('active');
      elements.tabDistance.classList.remove('active');
      elements.tabDirectFuel.setAttribute('aria-selected', 'true');
      elements.tabDistance.setAttribute('aria-selected', 'false');
      elements.modeDistanceSection.style.display = 'none';
      elements.modeDirectSection.style.display = 'block';
      calculate();
    });

    // Stepper buttons
    elements.peopleMinusBtn.addEventListener('click', () => {
      vibrate(15);
      if (state.peopleCount > 1) {
        state.peopleCount--;
        elements.peopleCountInput.value = state.peopleCount;
        calculate();
        saveSettings();
      }
    });

    elements.peoplePlusBtn.addEventListener('click', () => {
      vibrate(15);
      if (state.peopleCount < 50) {
        state.peopleCount++;
        elements.peopleCountInput.value = state.peopleCount;
        calculate();
        saveSettings();
      }
    });

    elements.peopleCountInput.addEventListener('input', (e) => {
      let val = parseInt(e.target.value, 10);
      if (!isNaN(val) && val >= 1) {
        state.peopleCount = val;
        calculate();
        saveSettings();
      }
    });

    // Driver include toggle
    elements.includeDriverToggle.addEventListener('change', (e) => {
      vibrate(15);
      state.includeDriver = e.target.checked;
      calculate();
    });

    // Round trip toggle button
    elements.roundTripBtn.addEventListener('click', () => {
      vibrate(15);
      state.isRoundTrip = !state.isRoundTrip;
      elements.roundTripBtn.style.color = state.isRoundTrip ? 'var(--primary)' : 'var(--text-muted)';
      elements.roundTripBtn.style.fontWeight = state.isRoundTrip ? '700' : '500';
      elements.roundTripBtn.textContent = state.isRoundTrip ? '🔄 Return Trip (2x Active)' : '🔄 Return Trip (2x)';
      renderRouteSummary();
      calculate();
    });

    // Clear route distance link when user manually edits distance
    elements.distanceInput.addEventListener('input', () => {
      if (state.routeDistanceMeters !== null) {
        state.routeDistanceMeters = null;
        state.routeDurationSeconds = null;
        state.routeLegs = [];
        renderRouteSummary();
      }
    });

    // Input changes triggers calculate
    const calculationInputs = [
      elements.distanceInput,
      elements.consumptionInput,
      elements.directFuelInput,
      elements.fuelPriceInput,
      elements.tollsInput,
      elements.parkingInput,
      elements.carWearInput
    ];

    calculationInputs.forEach(input => {
      input.addEventListener('input', () => {
        calculate();
      });
      input.addEventListener('change', () => {
        state.consumption = parseFloat(elements.consumptionInput.value) || state.consumption;
        state.fuelPrice = parseFloat(elements.fuelPriceInput.value) || state.fuelPrice;
        saveSettings();
      });
    });

    // Quick preset chips
    document.addEventListener('click', (e) => {
      const chip = e.target.closest('.chip');
      if (chip && chip.dataset.preset) {
        vibrate(15);
        elements.consumptionInput.value = chip.dataset.preset;
        document.querySelectorAll('.chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');
        calculate();
        saveSettings();
      }
    });

    // Accordion for extra expenses
    elements.accordionToggleBtn.addEventListener('click', () => {
      vibrate(10);
      elements.extraExpensesAccordion.classList.toggle('open');
    });

    // Reset button
    elements.resetBtn.addEventListener('click', () => {
      vibrate(25);
      elements.distanceInput.value = '';
      elements.directFuelInput.value = '';
      elements.tollsInput.value = '';
      elements.parkingInput.value = '';
      elements.carWearInput.value = '';
      state.isRoundTrip = false;
      elements.roundTripBtn.textContent = '🔄 Return Trip (2x)';
      elements.roundTripBtn.style.color = 'var(--text-muted)';
      resetRoutePlanner();
      calculate();
      showToast('Values cleared');
    });

    // Share button
    elements.shareBtn.addEventListener('click', () => {
      vibrate(20);
      shareBreakdown();
    });

    // Save trip button
    elements.saveTripBtn.addEventListener('click', () => {
      vibrate(25);
      saveTripToHistory();
    });

    // View toggle (PC mockup vs full width)
    elements.toggleViewBtn.addEventListener('click', () => {
      document.body.classList.toggle('fullscreen-mode');
      vibrate(15);
      if (mapInstance) {
        setTimeout(() => mapInstance.invalidateSize(), 260);
      }
    });

    // Route & Map Planner Controls
    if (elements.toggleRoutePlannerBtn && elements.routePlannerBody) {
      elements.toggleRoutePlannerBtn.addEventListener('click', () => {
        vibrate(10);
        state.routePlannerOpen = !state.routePlannerOpen;
        elements.routePlannerBody.style.display = state.routePlannerOpen ? 'flex' : 'none';
        elements.toggleRoutePlannerBtn.textContent = state.routePlannerOpen ? 'Hide Map' : 'Show Map';
        if (state.routePlannerOpen && mapInstance) {
          setTimeout(() => mapInstance.invalidateSize(), 60);
        }
      });
    }

    if (elements.toggleMapSizeBtn && elements.routeMapWrapper) {
      elements.toggleMapSizeBtn.addEventListener('click', () => {
        vibrate(10);
        const expanded = elements.routeMapWrapper.classList.toggle('expanded');
        elements.toggleMapSizeBtn.textContent = expanded ? '⤡' : '⤢';
        if (mapInstance) {
          setTimeout(() => mapInstance.invalidateSize(), 270);
        }
      });
    }

    if (elements.addStopBtn) {
      elements.addStopBtn.addEventListener('click', () => {
        vibrate(15);
        if (state.waypoints.length >= 10) {
          showToast('Maximum 8 intermediate stops reached');
          return;
        }
        const newStop = {
          id: `wp-stop-${nextStopSeq++}`,
          query: '',
          label: '',
          lat: null,
          lon: null
        };
        state.waypoints.splice(state.waypoints.length - 1, 0, newStop);
        renderWaypoints();
        const inputEl = document.querySelector(`[data-wp-input="${newStop.id}"]`);
        if (inputEl) inputEl.focus();
      });
    }

    if (elements.reverseRouteBtn) {
      elements.reverseRouteBtn.addEventListener('click', () => {
        vibrate(15);
        state.waypoints.reverse();
        renderWaypoints();
        syncMapMarkers();
        const resolvedCount = state.waypoints.filter(w => w.lat !== null && w.lon !== null).length;
        if (resolvedCount >= 2) {
          calculateRoute(false);
        }
      });
    }

    if (elements.calcRouteBtn) {
      elements.calcRouteBtn.addEventListener('click', () => {
        vibrate(20);
        calculateRoute(true);
      });
    }

    if (elements.cancelMapPickBtn) {
      elements.cancelMapPickBtn.addEventListener('click', () => {
        setMapPickTarget(null);
      });
    }

    document.addEventListener('click', (e) => {
      if (!e.target.closest('.wp-input-wrap')) {
        closeAllAutocompleteDropdowns();
      }
    });

    window.addEventListener('online', updateOnlineStatus);
    window.addEventListener('offline', updateOnlineStatus);

    // Modal Triggers
    if (elements.headerPhoneBtn) elements.headerPhoneBtn.addEventListener('click', openPhoneModal);
    if (elements.openPhoneModalBtn) elements.openPhoneModalBtn.addEventListener('click', openPhoneModal);
    if (elements.carProfilesBtn) elements.carProfilesBtn.addEventListener('click', () => openModal(elements.carModal));
    if (elements.manageCarsBtn) {
      elements.manageCarsBtn.addEventListener('click', () => openModal(elements.carModal));
    }
    elements.historyBtn.addEventListener('click', () => openModal(elements.historyModal));
    elements.settingsBtn.addEventListener('click', () => openModal(elements.settingsModal));

    // Wear / Maintenance mode toggles
    if (elements.wearModePercentBtn && elements.wearModeFixedBtn) {
      elements.wearModePercentBtn.addEventListener('click', () => {
        vibrate(15);
        state.wearMode = 'percent';
        elements.wearModePercentBtn.classList.add('active');
        elements.wearModeFixedBtn.classList.remove('active');
        elements.wearSuffix.textContent = '%';
        elements.wearHelpText.innerHTML = '💡 Scales with driven km: adds a % of the total fuel cost';
        elements.carWearInput.placeholder = 'e.g. 2';
        calculate();
      });

      elements.wearModeFixedBtn.addEventListener('click', () => {
        vibrate(15);
        state.wearMode = 'fixed';
        elements.wearModeFixedBtn.classList.add('active');
        elements.wearModePercentBtn.classList.remove('active');
        elements.wearSuffix.textContent = state.currency;
        elements.wearHelpText.innerHTML = `💡 Fixed flat rate in ${state.currency}`;
        elements.carWearInput.placeholder = '0.00';
        calculate();
      });
    }

    // Modal Close buttons
    document.querySelectorAll('.close-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        const modalId = e.target.dataset.close;
        if (modalId) {
          closeModal(document.getElementById(modalId));
        }
      });
    });

    // Close modal on backdrop click
    document.querySelectorAll('.modal-overlay').forEach(overlay => {
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) {
          closeModal(overlay);
        }
      });
    });

    // Copy URL button inside Phone modal
    if (elements.copyUrlBtn && elements.phoneUrlDisplay) {
      elements.copyUrlBtn.addEventListener('click', () => {
        const url = elements.phoneUrlDisplay.textContent;
        navigator.clipboard.writeText(url).then(() => {
          showToast('Link copied to clipboard!');
        });
      });
    }

    // Car profile save
    elements.saveCarBtn.addEventListener('click', () => {
      const name = elements.newCarName.value.trim();
      const economy = parseFloat(elements.newCarEconomy.value);
      if (!name || isNaN(economy) || economy <= 0) {
        showToast('Please enter a valid car name and economy');
        return;
      }
      state.cars.push({ id: Date.now(), name, economy });
      saveCars();
      elements.consumptionInput.value = economy;
      state.consumption = economy;
      calculate();
      saveSettings();
      elements.newCarName.value = '';
      elements.newCarEconomy.value = '';
      closeModal(elements.carModal);
      showToast(`Saved ${name}!`);
    });

    // History clear
    elements.clearHistoryBtn.addEventListener('click', () => {
      if (confirm('Clear all saved trips?')) {
        state.history = [];
        saveHistory();
        showToast('History cleared');
      }
    });

    // Settings listeners
    elements.unitMetricBtn.addEventListener('click', () => {
      if (state.unitSystem !== 'metric') {
        state.unitSystem = 'metric';
        applyUnitSystemUI();
        calculate();
        saveSettings();
      }
    });

    elements.unitImperialBtn.addEventListener('click', () => {
      if (state.unitSystem !== 'imperial') {
        state.unitSystem = 'imperial';
        applyUnitSystemUI();
        calculate();
        saveSettings();
      }
    });

    elements.currencySelect.addEventListener('change', (e) => {
      if (e.target.value === 'custom') {
        elements.customCurrencyWrap.style.display = 'block';
      } else {
        elements.customCurrencyWrap.style.display = 'none';
        state.currency = e.target.value;
        applyUnitSystemUI();
        calculate();
        saveSettings();
      }
    });

    elements.customCurrencyInput.addEventListener('input', (e) => {
      const val = e.target.value.trim();
      if (val) {
        state.currency = val;
        applyUnitSystemUI();
        calculate();
        saveSettings();
      }
    });

    elements.roundingSelect.addEventListener('change', (e) => {
      state.roundingRule = parseFloat(e.target.value);
      calculate();
      saveSettings();
    });

    elements.darkThemeToggle.addEventListener('change', (e) => {
      state.darkTheme = e.target.checked;
      applyTheme();
      saveSettings();
    });
  }

  // --- ROUTE & MAP PLANNER ---
  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function updateOnlineStatus() {
    if (!elements.routeOfflineBadge) return;
    elements.routeOfflineBadge.style.display = navigator.onLine ? 'none' : 'inline-block';
  }

  function getTileUrlForTheme() {
    if (mapUsingOsmFallback) {
      return 'https://tile.openstreetmap.org/{z}/{x}/{y}.png';
    }
    return state.darkTheme
      ? 'https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png'
      : 'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png';
  }

  function updateMapThemeTiles() {
    if (!mapInstance || !window.L) return;
    const url = getTileUrlForTheme();
    if (mapTileLayer) {
      mapInstance.removeLayer(mapTileLayer);
    }
    mapTileLayer = window.L.tileLayer(url, {
      maxZoom: 19,
      attribution: '&copy; OpenStreetMap, &copy; CARTO'
    });
    mapTileLayer.on('tileerror', () => {
      if (!mapUsingOsmFallback) {
        mapUsingOsmFallback = true;
        updateMapThemeTiles();
      }
    });
    mapTileLayer.addTo(mapInstance);
  }

  function initRouteMap() {
    if (!window.L || !elements.routeMap || mapInstance) return;
    mapInstance = window.L.map(elements.routeMap, {
      center: [54.9, 23.9],
      zoom: 6,
      zoomControl: true
    });
    updateMapThemeTiles();

    mapInstance.on('click', async (e) => {
      if (!state.activeMapPickId) return;
      const wpId = state.activeMapPickId;
      const wp = state.waypoints.find(w => w.id === wpId);
      setMapPickTarget(null);
      if (!wp) return;

      const { lat, lng } = e.latlng;
      await applyCoordinatesToWaypoint(wp, lat, lng);
    });
  }

  async function applyCoordinatesToWaypoint(wp, lat, lon) {
    wp.lat = lat;
    wp.lon = lon;
    const coordLabel = `${lat.toFixed(4)}, ${lon.toFixed(4)}`;
    wp.label = coordLabel;
    wp.query = coordLabel;
    renderWaypoints();
    syncMapMarkers();

    const resolvedCount = state.waypoints.filter(w => w.lat !== null && w.lon !== null).length;
    if (resolvedCount >= 2) {
      calculateRoute(false);
    }

    const place = await reverseGeocode(lat, lon);
    if (place && wp.lat === lat && wp.lon === lon) {
      wp.label = place.primary;
      wp.query = place.fullLabel;
      renderWaypoints();
      syncMapMarkers();
      if (state.routeDistanceMeters !== null) {
        renderRouteSummary();
      }
    }
  }

  function getWaypointRole(index, total) {
    if (index === 0) {
      return { kind: 'start', badge: 'A', name: 'Start', placeholder: 'Start city or address...' };
    }
    if (index === total - 1) {
      return { kind: 'end', badge: 'B', name: 'Destination', placeholder: 'Destination city or address...' };
    }
    return { kind: 'stop', badge: String(index), name: `Stop ${index}`, placeholder: `Stop / detour ${index} (e.g. pickup)...` };
  }

  function setMapPickTarget(wpId) {
    state.activeMapPickId = wpId;
    if (elements.routeMapWrapper) {
      elements.routeMapWrapper.classList.toggle('picking', Boolean(wpId));
    }
    if (elements.mapPickBanner && elements.mapPickText) {
      if (wpId) {
        const idx = state.waypoints.findIndex(w => w.id === wpId);
        const role = idx >= 0 ? getWaypointRole(idx, state.waypoints.length) : { name: 'stop' };
        elements.mapPickText.textContent = `📌 Tap anywhere on the map to set ${role.name}`;
        elements.mapPickBanner.style.display = 'flex';
      } else {
        elements.mapPickBanner.style.display = 'none';
      }
    }
    renderWaypoints();
  }

  function closeAllAutocompleteDropdowns() {
    if (!elements.waypointsContainer) return;
    elements.waypointsContainer.querySelectorAll('.autocomplete-dropdown.open').forEach(el => {
      el.classList.remove('open');
    });
    elements.waypointsContainer.querySelectorAll('.waypoint-row.has-dropdown').forEach(el => {
      el.classList.remove('has-dropdown');
    });
  }

  function renderWaypoints() {
    if (!elements.waypointsContainer) return;
    const total = state.waypoints.length;

    elements.waypointsContainer.innerHTML = state.waypoints.map((wp, index) => {
      const role = getWaypointRole(index, total);
      const isPicking = state.activeMapPickId === wp.id;
      const isResolved = wp.lat !== null && wp.lon !== null;
      const showClear = wp.query && wp.query.length > 0;
      const canRemove = role.kind === 'stop';

      return `
        <div class="waypoint-row" data-wp-row="${escapeHtml(wp.id)}">
          <div class="wp-badge ${role.kind}" title="${escapeHtml(role.name)}">${role.badge}</div>
          <div class="wp-input-wrap">
            <input
              type="text"
              class="wp-input ${isResolved ? 'resolved' : ''}"
              data-wp-input="${escapeHtml(wp.id)}"
              value="${escapeHtml(wp.query)}"
              placeholder="${escapeHtml(role.placeholder)}"
              autocomplete="off"
              aria-label="${escapeHtml(role.name)}"
            >
            ${showClear ? `<button type="button" class="wp-clear-btn" data-wp-clear="${escapeHtml(wp.id)}" title="Clear" aria-label="Clear ${escapeHtml(role.name)}">&times;</button>` : ''}
            <div class="autocomplete-dropdown" data-wp-dropdown="${escapeHtml(wp.id)}"></div>
          </div>
          <div class="wp-actions">
            <button type="button" class="wp-icon-btn wp-pick-btn ${isPicking ? 'active' : ''}" data-wp-pick="${escapeHtml(wp.id)}" title="Pick on map" aria-label="Pick ${escapeHtml(role.name)} on map">📍</button>
            ${canRemove ? `<button type="button" class="wp-icon-btn wp-remove-btn" data-wp-remove="${escapeHtml(wp.id)}" title="Remove stop" aria-label="Remove stop">&times;</button>` : ''}
          </div>
        </div>
      `;
    }).join('');

    // Wire events for waypoint rows
    elements.waypointsContainer.querySelectorAll('[data-wp-input]').forEach(input => {
      const wpId = input.dataset.wpInput;
      input.addEventListener('input', (e) => {
        const wp = state.waypoints.find(w => w.id === wpId);
        if (!wp) return;
        wp.query = e.target.value;
        wp.lat = null;
        wp.lon = null;
        wp.label = '';
        input.classList.remove('resolved');
        clearRouteLineOnly();
        syncMapMarkers();

        // Ensure clear button visibility tracks typed text
        const row = input.closest('.waypoint-row');
        const existingClear = row ? row.querySelector('[data-wp-clear]') : null;
        if (wp.query.length > 0 && !existingClear) {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'wp-clear-btn';
          btn.dataset.wpClear = wpId;
          btn.title = 'Clear';
          btn.innerHTML = '&times;';
          btn.addEventListener('click', () => clearWaypoint(wpId));
          input.parentElement.insertBefore(btn, input.nextSibling);
        } else if (wp.query.length === 0 && existingClear) {
          existingClear.remove();
        }

        schedulePlaceSearch(wpId, wp.query);
      });

      input.addEventListener('keydown', (e) => {
        if (e.key === 'Enter') {
          e.preventDefault();
          const dropdown = elements.waypointsContainer.querySelector(`[data-wp-dropdown="${wpId}"]`);
          const firstItem = dropdown ? dropdown.querySelector('.autocomplete-item') : null;
          if (firstItem && dropdown.classList.contains('open')) {
            firstItem.dispatchEvent(new Event('pointerdown'));
          } else {
            closeAllAutocompleteDropdowns();
            calculateRoute(true);
          }
        }
      });
    });

    elements.waypointsContainer.querySelectorAll('[data-wp-clear]').forEach(btn => {
      btn.addEventListener('click', () => clearWaypoint(btn.dataset.wpClear));
    });

    elements.waypointsContainer.querySelectorAll('[data-wp-pick]').forEach(btn => {
      btn.addEventListener('click', () => {
        vibrate(15);
        const id = btn.dataset.wpPick;
        setMapPickTarget(state.activeMapPickId === id ? null : id);
      });
    });

    elements.waypointsContainer.querySelectorAll('[data-wp-remove]').forEach(btn => {
      btn.addEventListener('click', () => {
        vibrate(15);
        const id = btn.dataset.wpRemove;
        if (state.activeMapPickId === id) {
          setMapPickTarget(null);
        }
        state.waypoints = state.waypoints.filter(w => w.id !== id);
        renderWaypoints();
        syncMapMarkers();
        const validCount = state.waypoints.filter(w => w.lat !== null && w.lon !== null).length;
        if (validCount >= 2) {
          calculateRoute(false);
        } else {
          clearRouteLineOnly();
        }
      });
    });
  }

  function clearWaypoint(wpId) {
    const wp = state.waypoints.find(w => w.id === wpId);
    if (!wp) return;
    wp.query = '';
    wp.label = '';
    wp.lat = null;
    wp.lon = null;
    clearRouteLineOnly();
    renderWaypoints();
    syncMapMarkers();
    const input = elements.waypointsContainer.querySelector(`[data-wp-input="${wpId}"]`);
    if (input) input.focus();
  }

  function schedulePlaceSearch(wpId, query) {
    if (searchTimers[wpId]) clearTimeout(searchTimers[wpId]);
    if (searchControllers[wpId]) {
      searchControllers[wpId].abort();
      delete searchControllers[wpId];
    }

    const trimmed = query.trim();
    const dropdown = elements.waypointsContainer.querySelector(`[data-wp-dropdown="${wpId}"]`);
    if (trimmed.length < 2) {
      if (dropdown) {
        dropdown.classList.remove('open');
        dropdown.innerHTML = '';
        const row = dropdown.closest('.waypoint-row');
        if (row) row.classList.remove('has-dropdown');
      }
      return;
    }

    searchTimers[wpId] = setTimeout(async () => {
      const controller = new AbortController();
      searchControllers[wpId] = controller;
      try {
        const results = await searchPlaces(trimmed, controller.signal);
        if (controller.signal.aborted) return;
        renderAutocompleteDropdown(wpId, results);
      } catch (err) {
        if (err && err.name !== 'AbortError') {
          renderAutocompleteDropdown(wpId, []);
        }
      }
    }, 280);
  }

  function renderAutocompleteDropdown(wpId, results) {
    if (!elements.waypointsContainer) return;
    const dropdown = elements.waypointsContainer.querySelector(`[data-wp-dropdown="${wpId}"]`);
    if (!dropdown) return;

    closeAllAutocompleteDropdowns();
    const row = dropdown.closest('.waypoint-row');
    if (row) row.classList.add('has-dropdown');

    if (!results || results.length === 0) {
      dropdown.innerHTML = `<div class="autocomplete-empty">${navigator.onLine ? 'No matching places found' : 'Offline — enter distance manually'}</div>`;
      dropdown.classList.add('open');
      return;
    }

    dropdown.innerHTML = results.map((item, idx) => `
      <button type="button" class="autocomplete-item" data-ac-idx="${idx}">
        <span class="autocomplete-main">${escapeHtml(item.primary)}</span>
        ${item.secondary ? `<span class="autocomplete-sub">${escapeHtml(item.secondary)}</span>` : ''}
      </button>
    `).join('');
    dropdown.classList.add('open');

    dropdown.querySelectorAll('.autocomplete-item').forEach(itemBtn => {
      const idx = parseInt(itemBtn.dataset.acIdx, 10);
      const handler = (e) => {
        e.preventDefault();
        selectWaypointPlace(wpId, results[idx]);
      };
      itemBtn.addEventListener('pointerdown', handler);
      itemBtn.addEventListener('mousedown', handler);
    });
  }

  function selectWaypointPlace(wpId, place) {
    const wp = state.waypoints.find(w => w.id === wpId);
    if (!wp || !place) return;
    wp.lat = place.lat;
    wp.lon = place.lon;
    wp.label = place.primary;
    wp.query = place.fullLabel;

    closeAllAutocompleteDropdowns();
    renderWaypoints();
    syncMapMarkers();

    const startWp = state.waypoints[0];
    const endWp = state.waypoints[state.waypoints.length - 1];
    const hasUnresolvedTypedStop = state.waypoints.some(w => w.query.trim().length > 0 && w.lat === null);

    if (startWp && endWp && startWp.lat !== null && endWp.lat !== null && !hasUnresolvedTypedStop) {
      calculateRoute(false);
    } else if (mapInstance) {
      mapInstance.setView([place.lat, place.lon], Math.max(mapInstance.getZoom(), 9));
    }
  }

  async function searchPlaces(query, signal) {
    const photonUrl = `https://photon.komoot.io/api/?q=${encodeURIComponent(query)}&limit=5`;
    try {
      const res = await fetch(photonUrl, { signal });
      if (res.ok) {
        const data = await res.json();
        if (data && Array.isArray(data.features)) {
          return data.features.map(f => {
            const p = f.properties || {};
            const primaryParts = [p.name || p.street, p.housenumber].filter(Boolean);
            const primary = primaryParts.join(' ') || p.city || p.town || p.village || p.country || query;
            const contextParts = [p.city || p.town || p.village, p.state, p.country].filter(Boolean);
            const uniqueSecondary = contextParts.filter(part => part !== primary);
            const secondary = uniqueSecondary.join(', ');
            const fullLabel = secondary ? `${primary}, ${secondary}` : primary;
            return {
              primary,
              secondary,
              fullLabel,
              lat: f.geometry.coordinates[1],
              lon: f.geometry.coordinates[0]
            };
          });
        }
      }
    } catch (err) {
      if (err && err.name === 'AbortError') throw err;
    }

    // Nominatim fallback
    const nomUrl = `https://nominatim.openstreetmap.org/search?format=jsonv2&limit=5&addressdetails=1&q=${encodeURIComponent(query)}`;
    const nomRes = await fetch(nomUrl, { signal });
    if (!nomRes.ok) throw new Error('Geocoding failed');
    const nomData = await nomRes.json();
    return (Array.isArray(nomData) ? nomData : []).map(item => {
      const parts = (item.display_name || '').split(',').map(s => s.trim()).filter(Boolean);
      const primary = item.name || parts[0] || query;
      const secondary = parts.slice(parts[0] === primary ? 1 : 0, 4).join(', ');
      return {
        primary,
        secondary,
        fullLabel: secondary ? `${primary}, ${secondary}` : primary,
        lat: parseFloat(item.lat),
        lon: parseFloat(item.lon)
      };
    });
  }

  async function reverseGeocode(lat, lon) {
    try {
      const res = await fetch(`https://photon.komoot.io/reverse?lon=${lon}&lat=${lat}`);
      if (res.ok) {
        const data = await res.json();
        const f = data && data.features && data.features[0];
        if (f && f.properties) {
          const p = f.properties;
          const primary = p.name || p.city || p.town || p.village || p.street || p.country;
          const secondary = [p.city || p.town || p.village, p.country].filter(part => part && part !== primary).join(', ');
          if (primary) {
            return {
              primary,
              fullLabel: secondary ? `${primary}, ${secondary}` : primary
            };
          }
        }
      }
    } catch (e) {}

    try {
      const nomRes = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}`);
      if (nomRes.ok) {
        const item = await nomRes.json();
        const addr = item.address || {};
        const primary = item.name || addr.city || addr.town || addr.village || addr.road || addr.country;
        const secondary = [addr.city || addr.town || addr.village, addr.country].filter(part => part && part !== primary).join(', ');
        if (primary) {
          return {
            primary,
            fullLabel: secondary ? `${primary}, ${secondary}` : primary
          };
        }
      }
    } catch (e) {}

    return null;
  }

  function syncMapMarkers() {
    if (!mapInstance || !window.L) return;

    Object.values(waypointMarkers).forEach(marker => mapInstance.removeLayer(marker));
    waypointMarkers = {};

    const total = state.waypoints.length;
    const bounds = [];

    state.waypoints.forEach((wp, index) => {
      if (wp.lat === null || wp.lon === null) return;
      const role = getWaypointRole(index, total);
      const icon = window.L.divIcon({
        className: 'custom-map-pin-wrapper',
        html: `<div class="custom-map-pin ${role.kind}">${role.badge}</div>`,
        iconSize: [26, 26],
        iconAnchor: [13, 13]
      });

      const marker = window.L.marker([wp.lat, wp.lon], {
        icon,
        draggable: true
      }).addTo(mapInstance);

      marker.bindTooltip(`${role.name}: ${wp.label || wp.query}`, { direction: 'top', offset: [0, -10] });
      marker.on('dragend', async (ev) => {
        const pos = ev.target.getLatLng();
        await applyCoordinatesToWaypoint(wp, pos.lat, pos.lng);
      });

      waypointMarkers[wp.id] = marker;
      bounds.push([wp.lat, wp.lon]);
    });

    if (bounds.length === 1) {
      mapInstance.setView(bounds[0], Math.max(mapInstance.getZoom(), 9));
    } else if (bounds.length >= 2 && !routeLineLayer) {
      mapInstance.fitBounds(bounds, { padding: [28, 28] });
    }
  }

  function clearRouteLineOnly() {
    if (mapInstance) {
      if (routeHaloLayer) {
        mapInstance.removeLayer(routeHaloLayer);
        routeHaloLayer = null;
      }
      if (routeLineLayer) {
        mapInstance.removeLayer(routeLineLayer);
        routeLineLayer = null;
      }
    }
    state.routeDistanceMeters = null;
    state.routeDurationSeconds = null;
    state.routeLegs = [];
    renderRouteSummary();
  }

  function resetRoutePlanner() {
    nextStopSeq = 1;
    state.waypoints = [
      { id: 'wp-start', query: '', label: '', lat: null, lon: null },
      { id: 'wp-end', query: '', label: '', lat: null, lon: null }
    ];
    setMapPickTarget(null);
    clearRouteLineOnly();
    renderWaypoints();
    syncMapMarkers();
  }

  async function calculateRoute(fromManualButton = false) {
    if (!navigator.onLine) {
      updateOnlineStatus();
      if (fromManualButton) {
        showToast('Offline — enter distance manually');
      }
      return;
    }

    if (fromManualButton && elements.calcRouteBtn) {
      elements.calcRouteBtn.disabled = true;
      elements.calcRouteBtn.textContent = 'Routing...';
    }

    try {
      if (fromManualButton) {
        for (const wp of state.waypoints) {
          if (wp.query.trim().length > 0 && wp.lat === null) {
            try {
              const results = await searchPlaces(wp.query.trim());
              if (results && results[0]) {
                wp.lat = results[0].lat;
                wp.lon = results[0].lon;
                wp.label = results[0].primary;
                wp.query = results[0].fullLabel;
              }
            } catch (e) {}
          }
        }
        renderWaypoints();
        syncMapMarkers();
      }

      const validStops = state.waypoints.filter(w => w.lat !== null && w.lon !== null);
      if (validStops.length < 2) {
        if (fromManualButton) {
          showToast('Enter at least a start & destination');
        }
        return;
      }

      if (routeAbortController) {
        routeAbortController.abort();
      }
      routeAbortController = new AbortController();
      const signal = routeAbortController.signal;

      const coords = validStops.map(w => `${w.lon},${w.lat}`).join(';');
      const osrmUrls = [
        `https://router.project-osrm.org/route/v1/driving/${coords}?overview=full&geometries=geojson`,
        `https://routing.openstreetmap.de/routed-car/route/v1/driving/${coords}?overview=full&geometries=geojson`
      ];

      let route = null;
      for (const url of osrmUrls) {
        try {
          const res = await fetch(url, { signal });
          if (res.ok) {
            const data = await res.json();
            if (data && data.code === 'Ok' && data.routes && data.routes[0]) {
              route = data.routes[0];
              break;
            }
          }
        } catch (err) {
          if (err && err.name === 'AbortError') return;
        }
      }

      if (!route) {
        showToast('Could not find driving route between stops');
        return;
      }

      // Draw route polyline
      clearRouteLineOnly();
      if (mapInstance && window.L && route.geometry && Array.isArray(route.geometry.coordinates)) {
        const latLngs = route.geometry.coordinates.map(c => [c[1], c[0]]);
        routeHaloLayer = window.L.polyline(latLngs, {
          color: '#0f172a',
          weight: 7,
          opacity: 0.55,
          lineJoin: 'round'
        }).addTo(mapInstance);
        routeLineLayer = window.L.polyline(latLngs, {
          color: '#10b981',
          weight: 4,
          opacity: 0.95,
          lineJoin: 'round'
        }).addTo(mapInstance);
        mapInstance.fitBounds(routeLineLayer.getBounds(), { padding: [28, 28] });
      }

      state.routeDistanceMeters = route.distance;
      state.routeDurationSeconds = route.duration;
      state.routeLegs = (route.legs || []).map((leg, idx) => ({
        fromLabel: validStops[idx] ? (validStops[idx].label || validStops[idx].query) : `Stop ${idx}`,
        toLabel: validStops[idx + 1] ? (validStops[idx + 1].label || validStops[idx + 1].query) : `Stop ${idx + 1}`,
        distanceMeters: leg.distance,
        durationSeconds: leg.duration
      }));

      syncDistanceInputFromRoute();
      calculate();
      renderRouteSummary();
      showToast('Route distance updated!');
    } finally {
      if (elements.calcRouteBtn) {
        elements.calcRouteBtn.disabled = false;
        elements.calcRouteBtn.textContent = 'Calculate Route';
      }
    }
  }

  function syncDistanceInputFromRoute() {
    if (state.routeDistanceMeters === null || !elements.distanceInput) return;
    const isMetric = state.unitSystem === 'metric';
    const converted = isMetric
      ? (state.routeDistanceMeters / 1000)
      : (state.routeDistanceMeters / 1609.344);
    elements.distanceInput.value = converted.toFixed(1);
  }

  function formatDuration(seconds) {
    if (!seconds || seconds <= 0) return '0 min';
    const totalMins = Math.round(seconds / 60);
    const hrs = Math.floor(totalMins / 60);
    const mins = totalMins % 60;
    if (hrs === 0) return `${mins} min`;
    return mins > 0 ? `${hrs}h ${mins}m` : `${hrs}h`;
  }

  function formatLegDistance(meters) {
    const isMetric = state.unitSystem === 'metric';
    const val = isMetric ? (meters / 1000) : (meters / 1609.344);
    return `${val.toFixed(1)} ${isMetric ? 'km' : 'mi'}`;
  }

  function renderRouteSummary() {
    if (!elements.routeSummaryBar || !elements.routeSummaryMain || !elements.routeLegsList) return;
    if (state.routeDistanceMeters === null) {
      elements.routeSummaryBar.style.display = 'none';
      return;
    }

    const distText = formatLegDistance(state.routeDistanceMeters);
    const durText = formatDuration(state.routeDurationSeconds);
    const roundTripNote = state.isRoundTrip ? ' (2x Return active)' : '';

    elements.routeSummaryMain.innerHTML = `
      <span>🛣️ ${escapeHtml(distText)} · ⏱️ ${escapeHtml(durText)}${escapeHtml(roundTripNote)}</span>
    `;

    if (state.routeLegs.length > 1) {
      elements.routeLegsList.innerHTML = state.routeLegs.map(leg => `
        <span class="route-leg-chip">${escapeHtml(leg.fromLabel)} → ${escapeHtml(leg.toLabel)}: ${escapeHtml(formatLegDistance(leg.distanceMeters))}</span>
      `).join('');
      elements.routeLegsList.style.display = 'flex';
    } else {
      elements.routeLegsList.innerHTML = '';
      elements.routeLegsList.style.display = 'none';
    }

    elements.routeSummaryBar.style.display = 'flex';
  }

  function getActiveRouteTitle() {
    if (state.routeDistanceMeters === null) return '';
    const validStops = state.waypoints.filter(w => w.lat !== null && w.lon !== null);
    if (validStops.length < 2) return '';
    return validStops.map(w => w.label || w.query).filter(Boolean).join(' → ');
  }

  // --- MODAL HELPERS ---
  function openModal(modal) {
    if (modal) {
      modal.classList.add('active');
    }
  }

  function closeModal(modal) {
    if (modal) {
      modal.classList.remove('active');
    }
  }

  // --- PHONE / QR CODE MODAL ---
  function openPhoneModal() {
    vibrate(15);
    openModal(elements.phoneModal);

    // Secure HTTPS tunnel URL for seamless Android installation without SSL/HTTP errors
    const httpsTunnelUrl = 'https://f5132bd27df32e.lhr.life';
    let targetUrl = httpsTunnelUrl;

    elements.phoneUrlDisplay.textContent = targetUrl;

    // Render QR Code using qrcode.min.js
    if (window.QRCode) {
      elements.qrcodeCanvas.innerHTML = '';
      new window.QRCode(elements.qrcodeCanvas, {
        text: targetUrl,
        width: 180,
        height: 180,
        colorDark: "#0f172a",
        colorLight: "#ffffff",
        correctLevel: 0
      });
    }
  }

  // --- SHARE BREAKDOWN ---
  function shareBreakdown() {
    const r = calculationResult;
    const unitFuel = r.isMetric ? 'L' : 'gal';
    const unitDist = r.isMetric ? 'km' : 'mi';
    const routeTitle = getActiveRouteTitle();

    let routeDesc = '';
    if (state.mode === 'distance' && routeTitle) {
      routeDesc = `🗺️ Route: ${routeTitle}\n`;
    }

    let tripDesc = '';
    if (state.mode === 'distance' && r.distance > 0) {
      tripDesc = `🛣️ Distance: ${r.distance} ${unitDist}${r.isRoundTrip ? ' (Round-trip)' : ''}\n`;
    }

    let extraDesc = '';
    if (r.extraCosts > 0) {
      extraDesc = `➕ Extra Costs: ${state.currency}${formatMoney(r.extraCosts)}\n`;
    }

    const shareText = 
`🚗 Carpool Fuel Split:
--------------------------------
${routeDesc}${tripDesc}⛽ Fuel: ${r.fuelBurned.toFixed(1)} ${unitFuel} (${state.currency}${formatMoney(r.fuelCost)})
${extraDesc}💰 Total Trip Cost: ${state.currency}${formatMoney(r.totalTripCost)}
👥 Split among: ${r.people} people (${r.includeDriver ? 'driver included' : 'passengers only'})
--------------------------------
👉 EACH PASSENGER PAYS: ${state.currency}${formatMoney(r.perPersonDisplay)}
👤 Driver collects: ${state.currency}${formatMoney(r.driverCollects)} total
--------------------------------
Calculated with SplitRide 📱`;

    // Attempt native Web Share API (WhatsApp, Telegram, SMS, etc. on Poco X4 Pro)
    if (navigator.share) {
      navigator.share({
        title: 'Carpool Fuel Split',
        text: shareText
      }).catch(err => {
        // User cancelled or fallback
        if (err.name !== 'AbortError') {
          copyToClipboard(shareText);
        }
      });
    } else {
      // Fallback to clipboard on PC
      copyToClipboard(shareText);
    }
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast('Bill copied to clipboard! 📋');
      }).catch(() => {
        showToast('Could not copy text');
      });
    } else {
      showToast('Clipboard not supported');
    }
  }

  // --- TRIP HISTORY ---
  function saveTripToHistory() {
    const r = calculationResult;
    if (r.totalTripCost <= 0) {
      showToast('Enter trip details first');
      return;
    }

    const trip = {
      id: Date.now(),
      date: new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }),
      perPerson: r.perPersonDisplay,
      totalCost: r.totalTripCost,
      people: r.people,
      fuelBurned: r.fuelBurned.toFixed(1),
      currency: state.currency,
      mode: state.mode,
      routeTitle: getActiveRouteTitle()
    };

    state.history.unshift(trip);
    if (state.history.length > 20) state.history.pop();
    saveHistory();
    showToast('Trip saved to History! 💾');
  }

  function renderHistoryList() {
    if (!elements.historyListContainer) return;

    if (state.history.length === 0) {
      elements.historyListContainer.innerHTML = `
        <div style="text-align: center; color: var(--text-muted); padding: 24px 0; font-size: 0.9rem;">
          No saved trips yet.<br>Calculate a split and tap "Save Trip".
        </div>
      `;
      return;
    }

    elements.historyListContainer.innerHTML = state.history.map(item => `
      <div class="history-item">
        <div class="history-info">
          <span class="history-details">${item.currency}${formatMoney(item.perPerson)} / person</span>
          ${item.routeTitle ? `<span class="history-date" style="color: var(--accent);">🗺️ ${escapeHtml(item.routeTitle)}</span>` : ''}
          <span class="history-date">${item.date} • ${item.people} people • ${item.fuelBurned} ${state.unitSystem === 'metric' ? 'L' : 'gal'}</span>
        </div>
        <div class="history-cost">
          <span class="history-total">Total: ${item.currency}${formatMoney(item.totalCost)}</span>
        </div>
      </div>
    `).join('');
  }

  // --- CAR PROFILES ---
  function renderCarsList() {
    if (!elements.carsList) return;

    const unitEconomy = state.unitSystem === 'metric' ? 'L/100km' : 'MPG';

    if (state.cars.length === 0) {
      elements.carsList.innerHTML = `<div style="text-align: center; color: var(--text-muted); font-size: 0.85rem; padding: 12px 0;">No car profiles added.</div>`;
      return;
    }

    elements.carsList.innerHTML = state.cars.map(car => `
      <div class="history-item" style="cursor: pointer;" data-car-economy="${car.economy}">
        <div class="history-info">
          <span class="history-details">${car.name}</span>
          <span class="history-date">${car.economy} ${unitEconomy}</span>
        </div>
        <div style="display: flex; gap: 8px; align-items: center;">
          <button class="pc-banner-btn use-car-btn" data-economy="${car.economy}" style="padding: 4px 8px; font-size: 0.75rem;">Use</button>
          <button class="close-btn delete-car-btn" data-id="${car.id}" style="color: var(--danger); font-size: 1.1rem;">&times;</button>
        </div>
      </div>
    `).join('');

    // Attach listeners to car items
    elements.carsList.querySelectorAll('.use-car-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        vibrate(15);
        const eco = parseFloat(e.target.dataset.economy);
        elements.consumptionInput.value = eco;
        closeModal(elements.carModal);
        calculate();
        showToast(`Loaded ${eco} ${unitEconomy}`);
      });
    });

    elements.carsList.querySelectorAll('.delete-car-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = parseInt(e.target.dataset.id, 10);
        state.cars = state.cars.filter(c => c.id !== id);
        saveCars();
      });
    });
  }

  // --- CAR SHORTCUTS ON MAIN SCREEN ---
  function renderCarShortcuts() {
    if (!elements.carShortcutsContainer) return;

    const unitEconomy = state.unitSystem === 'metric' ? 'L' : 'MPG';

    if (state.cars.length === 0) {
      elements.carShortcutsContainer.innerHTML = `
        <button type="button" class="car-shortcut-chip" id="addFirstCarBtn" style="color: var(--accent); border-style: dashed;">
          + Add Your Car
        </button>
      `;
      const addFirst = document.getElementById('addFirstCarBtn');
      if (addFirst) addFirst.addEventListener('click', () => openModal(elements.carModal));
      return;
    }

    const currentVal = parseFloat(elements.consumptionInput.value);

    elements.carShortcutsContainer.innerHTML = state.cars.map(car => {
      const isSelected = Math.abs(car.economy - currentVal) < 0.05;
      return `
        <button type="button" class="car-shortcut-chip ${isSelected ? 'active' : ''}" data-economy="${car.economy}">
          🚘 ${car.name} (${car.economy} ${unitEconomy})
        </button>
      `;
    }).join('') + `
      <button type="button" class="car-shortcut-chip" id="quickAddCarBtn" style="color: var(--accent); border-style: dashed;">
        + Add
      </button>
    `;

    // Listeners for car shortcut chips
    elements.carShortcutsContainer.querySelectorAll('.car-shortcut-chip[data-economy]').forEach(chip => {
      chip.addEventListener('click', () => {
        vibrate(15);
        const eco = parseFloat(chip.dataset.economy);
        elements.consumptionInput.value = eco;

        // Highlight this chip as active
        elements.carShortcutsContainer.querySelectorAll('.car-shortcut-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        // Unhighlight generic preset chips
        document.querySelectorAll('.preset-chips .chip').forEach(c => c.classList.remove('active'));

        calculate();
        saveSettings();
        showToast(`Loaded ${chip.textContent.trim()}`);
      });
    });

    const quickAdd = document.getElementById('quickAddCarBtn');
    if (quickAdd) quickAdd.addEventListener('click', () => openModal(elements.carModal));
  }

  // --- TOAST NOTIFICATIONS ---
  let toastTimeout = null;
  function showToast(msg) {
    if (elements.toastMessage && elements.toastText) {
      elements.toastText.textContent = msg;
      elements.toastMessage.classList.add('show');
      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(() => {
        elements.toastMessage.classList.remove('show');
      }, 2500);
    }
  }

  // --- SERVICE WORKER FOR OFFLINE SUPPORT & AUTO-UPDATES ---
  function initServiceWorker() {
    if ('serviceWorker' in navigator && window.location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js')
        .then((reg) => {
          console.log('SplitRide ServiceWorker registered');
          // Check for updates every time app opens
          reg.update();
        })
        .catch(err => {
          console.warn('ServiceWorker registration error:', err);
        });

      // Automatically reload to apply update when a new service worker takes over
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!refreshing) {
          refreshing = true;
          window.location.reload();
        }
      });
    }
  }

  // --- PWA INSTALLATION PROMPT ---
  function setupPwaPrompt() {
    // If running inside native APK (file:///android_asset) or standalone PWA, hide banner
    const isStandalone = window.matchMedia('(display-mode: standalone)').matches || 
                         window.navigator.standalone === true ||
                         window.location.protocol === 'file:';

    if (isStandalone && elements.installBanner) {
      elements.installBanner.style.display = 'none';
      return;
    }

    window.addEventListener('beforeinstallprompt', (e) => {
      e.preventDefault();
      deferredPrompt = e;
      if (elements.installBanner) {
        elements.installBanner.style.display = 'flex';
      }
    });

    if (elements.pwaInstallBtn) {
      elements.pwaInstallBtn.addEventListener('click', async () => {
        vibrate(20);
        if (deferredPrompt) {
          deferredPrompt.prompt();
          const { outcome } = await deferredPrompt.userChoice;
          if (outcome === 'accepted') {
            if (elements.installBanner) elements.installBanner.style.display = 'none';
          }
          deferredPrompt = null;
        } else {
          // Chrome on Android disables the in-page JavaScript install trigger on plain HTTP (local IP)
          // Show the explicit 2-step visual guide pointing to the 3 dots
          openModal(elements.installGuideModal);
        }
      });
    }

    if (elements.closeInstallGuideBtn) {
      elements.closeInstallGuideBtn.addEventListener('click', () => {
        closeModal(elements.installGuideModal);
      });
    }
  }

  // Run on page load
  window.addEventListener('DOMContentLoaded', init);
})();
