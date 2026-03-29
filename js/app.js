// ============================================================
// app.js — EcoSense AI Main Application Controller
// ============================================================

window.App = (() => {

  // ── Sample news headlines for sentiment analysis ──────────
  const NEWS_HEADLINES = [
    { text: 'Record-breaking heatwave devastates Europe as temperatures hit 47°C', source: 'BBC Climate', date: 'Mar 2026' },
    { text: 'Solar energy achieves breakthrough — now cheaper than coal in 90% of world', source: 'Reuters', date: 'Feb 2026' },
    { text: 'Arctic permafrost methane release accelerating at alarming rate, scientists warn', source: 'Nature', date: 'Mar 2026' },
    { text: 'India surpasses renewable energy target ahead of schedule, sets ambitious new goal', source: 'The Hindu', date: 'Jan 2026' },
    { text: 'Catastrophic flooding displaces 2 million in Bangladesh as sea levels rise', source: 'Guardian', date: 'Mar 2026' },
    { text: 'Global coral reef restoration project shows promising recovery results', source: 'Science Daily', date: 'Feb 2026' },
    { text: 'Amazon deforestation reaches critical tipping point, researchers say irreversible', source: 'NYT', date: 'Mar 2026' },
    { text: 'COP breakthrough: 145 nations agree on binding carbon emissions targets', source: 'UN News', date: 'Dec 2025' },
    { text: 'Wildfires consume record 4.3 million hectares across Mediterranean in 2025', source: 'Copernicus', date: 'Jan 2026' },
    { text: 'Electric vehicle adoption hits 30% globally, cutting transport emissions significantly', source: 'IEA', date: 'Feb 2026' },
    { text: 'Glacier melt in Himalayas threatens water security for 2 billion people', source: 'IPCC', date: 'Mar 2026' },
    { text: 'Green hydrogen production cost hits parity with fossil fuels — clean energy revolution begins', source: 'Energy Monitor', date: 'Jan 2026' }
  ];

  // ── Navigation ────────────────────────────────────────────
  function initNavigation() {
    const navItems = document.querySelectorAll('.nav-item');
    navItems.forEach(item => {
      item.addEventListener('click', () => {
        const target = item.dataset.section;
        navItems.forEach(n => n.classList.remove('active'));
        item.classList.add('active');
        document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
        const sec = document.getElementById('section-' + target);
        if (sec) {
          sec.classList.add('active');
          // Lazy-render charts for that section
          renderSectionCharts(target);
        }
      });
    });
  }

  // ── Render charts per section ─────────────────────────────
  const rendered = {};
  function renderSectionCharts(section) {
    if (rendered[section]) return;
    rendered[section] = true;

    if (section === 'dashboard') {
      Charts.renderTemperatureChart();
      Charts.renderCO2Chart();
      Charts.renderSeaLevelChart();
      Charts.renderArcticChart();
      Charts.renderEmissionsChart();
      Charts.renderRenewableChart();
      Charts.renderExtremeEventsChart();
      animateKPIs();
    }
    if (section === 'predictor') {
      initPredictor();
    }
    if (section === 'calculator') {
      // Calculator is fully event-driven
    }
    if (section === 'risk') {
      initRiskAnalyzer();
    }
    if (section === 'sentiment') {
      initSentiment();
    }
  }

  // ── KPI Counter Animations ────────────────────────────────
  function animateKPIs() {
    animateCount('kpi-co2', 280, 421.1, 1, ' ppm', 1800);
    animateCount('kpi-temp', 0, 1.17, 2, '°C', 2000);
    animateCount('kpi-sea', 0, 101, 0, ' mm', 1600);
    animateCount('kpi-ice', 7.2, 4.23, 2, ' M km²', 2200, true);
  }

  function animateCount(id, from, to, decimals, suffix, duration, goingDown = false) {
    const el = document.getElementById(id);
    if (!el) return;
    const start = performance.now();
    function step(now) {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3); // ease-out cubic
      const val = from + (to - from) * eased;
      el.textContent = val.toFixed(decimals) + suffix;
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }

  // ── Temperature Predictor ─────────────────────────────────
  function initPredictor() {
    const yearSlider  = document.getElementById('pred-year');
    const co2Slider   = document.getElementById('pred-co2');
    const yearDisp    = document.getElementById('pred-year-val');
    const co2Disp     = document.getElementById('pred-co2-val');

    function update() {
      const year = parseInt(yearSlider.value);
      const co2  = parseInt(co2Slider.value);
      yearDisp.textContent = year;
      co2Disp.textContent  = co2 + ' ppm';

      const result = ML.predictTempWithCO2(year, co2);

      document.getElementById('pred-temp-val').textContent =
        (result.predicted > 0 ? '+' : '') + result.predicted.toFixed(2) + '°C';
      document.getElementById('pred-year-label').textContent = `Predicted for ${year}`;
      document.getElementById('pred-r2').textContent = (result.r2 * 100).toFixed(1) + '%';
      document.getElementById('pred-mse').textContent = result.mse.toFixed(4);
      document.getElementById('pred-co2effect').textContent =
        (result.co2Effect > 0 ? '+' : '') + result.co2Effect.toFixed(3) + '°C';

      // Risk label
      const risk = result.predicted < 1.0 ? { label:'Within Target', cls:'chip-green' } :
                   result.predicted < 1.5 ? { label:'Paris Limit',    cls:'chip-amber' } :
                   result.predicted < 2.0 ? { label:'+1.5°C Exceeded',cls:'chip-amber' } :
                                            { label:'Dangerous Zone',  cls:'chip-red' };
      const riskEl = document.getElementById('pred-risk-chip');
      riskEl.textContent  = risk.label;
      riskEl.className    = 'chip ' + risk.cls;

      Charts.renderPredictionChart(year, co2);
    }

    yearSlider.addEventListener('input', update);
    co2Slider.addEventListener('input', update);
    update(); // initial render
  }

  // ── Carbon Calculator ─────────────────────────────────────
  function initCalculatorListener() {
    const btn = document.getElementById('calc-btn');
    if (btn) btn.addEventListener('click', runCalculator);
  }

  function runCalculator() {
    const inputs = {
      flying:      document.getElementById('cf-flying').value,
      driving:     document.getElementById('cf-driving').value,
      diet:        document.getElementById('cf-diet').value,
      electricity: document.getElementById('cf-electricity').value,
      shopping:    document.getElementById('cf-shopping').value,
      homeHeating: document.getElementById('cf-heating').value
    };

    const result = ML.carbonFootprint(inputs);
    const recs   = ML.carbonRecommendations(inputs, result.total);

    // Update result box
    const box = document.getElementById('calc-result');
    box.className = result.total > 9000 ? 'result-box danger' :
                    result.total > 5000 ? 'result-box warning' : 'result-box';

    document.getElementById('calc-total').textContent = result.total.toLocaleString() + ' kg CO₂/yr';
    document.getElementById('calc-total').style.color = result.color;
    document.getElementById('calc-category').textContent = result.category;
    document.getElementById('calc-category').style.color = result.color;
    document.getElementById('calc-pct').textContent = result.percentile;
    document.getElementById('calc-trees').textContent = result.treesNeeded.toLocaleString();
    document.getElementById('calc-vs-avg').textContent =
      (result.vsAverage > 0 ? '+' : '') + result.vsAverage + '% vs global avg (4,700 kg)';

    // Update footprint bar
    const bar = document.getElementById('calc-bar-fill');
    const pct = Math.min((result.total / 15000) * 100, 100);
    bar.style.width = pct + '%';
    bar.style.background = result.total > 9000 ? 'linear-gradient(90deg,#ff1744,#ff5252)' :
                           result.total > 5000 ? 'linear-gradient(90deg,#ffb300,#ff5252)' :
                                                 'linear-gradient(90deg,#00e676,#00bcd4)';

    // Recommendations
    const recList = document.getElementById('calc-recs');
    recList.innerHTML = recs.map((r, i) =>
      `<div class="rec-item" style="animation-delay:${i * 0.08}s">
         <span class="rec-emoji">${r.emoji}</span>
         <span class="rec-text">${r.text}</span>
       </div>`
    ).join('');

    box.style.display = 'block';
    box.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  // ── Weather Risk Analyzer ─────────────────────────────────
  function initRiskAnalyzer() {
    const btn = document.getElementById('risk-btn');
    if (btn) btn.addEventListener('click', runRiskAnalysis);

    // Sliders live update
    ['risk-temp','risk-rain','risk-coast','risk-elev','risk-forest'].forEach(id => {
      const el = document.getElementById(id);
      const valEl = document.getElementById(id + '-val');
      if (el && valEl) {
        el.addEventListener('input', () => { valEl.textContent = el.value; });
      }
    });
  }

  function runRiskAnalysis() {
    const inputs = {
      region:      document.getElementById('risk-region').value,
      temp:        parseFloat(document.getElementById('risk-temp').value),
      rainfall:    parseFloat(document.getElementById('risk-rain').value),
      coastalDist: parseFloat(document.getElementById('risk-coast').value),
      elevation:   parseFloat(document.getElementById('risk-elev').value),
      forestCover: parseFloat(document.getElementById('risk-forest').value)
    };

    const risk = ML.weatherRisk(inputs);

    // Update gauges
    updateGauge('gauge-flood',   risk.flood);
    updateGauge('gauge-drought', risk.drought);
    updateGauge('gauge-heat',    risk.heat);
    updateGauge('gauge-fire',    risk.fire);

    document.getElementById('risk-overall-val').textContent = risk.overall + '/100';
    document.getElementById('risk-result').style.display = 'block';

    const overall  = document.getElementById('risk-overall-label');
    if (risk.overall >= 60) { overall.textContent = 'HIGH RISK REGION'; overall.style.color = '#ff5252'; }
    else if (risk.overall >= 35) { overall.textContent = 'MODERATE RISK'; overall.style.color = '#ffb300'; }
    else { overall.textContent = 'LOW RISK REGION'; overall.style.color = '#00e676'; }
  }

  function updateGauge(id, data) {
    const el = document.getElementById(id);
    if (!el) return;
    el.style.background = `conic-gradient(${data.color} ${data.score * 3.6}deg, rgba(255,255,255,0.06) 0deg)`;
    const scoreEl = el.querySelector('.gauge-score');
    if (scoreEl) {
      scoreEl.textContent = data.score;
      scoreEl.style.color = data.color;
    }
    const labelEl = el.querySelector('.gauge-risk-label');
    if (labelEl) {
      labelEl.textContent = data.label;
      labelEl.style.color = data.color;
    }
  }

  // ── NLP Sentiment Analysis ────────────────────────────────
  function initSentiment() {
    renderNewsFeed();
    renderAllSentiments();

    const btn = document.getElementById('sent-analyze-btn');
    if (btn) btn.addEventListener('click', analyzeCustomText);
  }

  function renderNewsFeed() {
    const container = document.getElementById('news-feed');
    if (!container) return;

    let pos = 0, neg = 0, neu = 0;
    const cards = NEWS_HEADLINES.map(h => {
      const s = ML.sentimentAnalysis(h.text);
      if (s.sentiment === 'positive') pos++;
      else if (s.sentiment === 'negative') neg++;
      else neu++;

      const sentClass  = s.sentiment;
      const sentColor  = s.sentiment === 'positive' ? '#00e676' : s.sentiment === 'negative' ? '#ff5252' : '#ffb300';
      const sentBg     = s.sentiment === 'positive' ? 'rgba(0,230,118,0.1)' : s.sentiment === 'negative' ? 'rgba(255,82,82,0.1)' : 'rgba(255,179,0,0.1)';

      return `
        <div class="news-card">
          <span class="sentiment-dot ${sentClass}"></span>
          <div style="flex:1">
            <div class="news-headline">${h.text}</div>
            <div class="news-meta">${h.source} &mdash; ${h.date} &nbsp;|&nbsp; Confidence: ${s.confidence}%</div>
          </div>
          <span class="news-sentiment" style="color:${sentColor};background:${sentBg};border:1px solid ${sentColor}33">
            ${s.sentiment.toUpperCase()}
          </span>
        </div>`;
    });

    container.innerHTML = cards.join('');
    Charts.renderSentimentChart(pos, neg, neu);

    // Update summary bars
    const total = NEWS_HEADLINES.length;
    setBar('sent-pos-bar', pos, total, '#00e676', document.getElementById('sent-pos-pct'));
    setBar('sent-neg-bar', neg, total, '#ff5252', document.getElementById('sent-neg-pct'));
    setBar('sent-neu-bar', neu, total, '#ffb300', document.getElementById('sent-neu-pct'));
  }

  function setBar(barId, count, total, color, pctEl) {
    const bar = document.getElementById(barId);
    const pct = Math.round((count / total) * 100);
    if (bar) { bar.style.width = pct + '%'; bar.style.background = color; }
    if (pctEl) pctEl.textContent = pct + '%';
  }

  function renderAllSentiments() {
    // Already done in renderNewsFeed
  }

  function analyzeCustomText() {
    const input = document.getElementById('sent-custom-input');
    if (!input || !input.value.trim()) return;

    const result = ML.sentimentAnalysis(input.value);
    const out = document.getElementById('sent-custom-result');
    const sentColor = result.sentiment === 'positive' ? '#00e676' : result.sentiment === 'negative' ? '#ff5252' : '#ffb300';

    out.innerHTML = `
      <div class="result-box" style="border-color:${sentColor}33;background:${sentColor}11">
        <div class="result-title">Sentiment Analysis Result</div>
        <div class="result-value" style="color:${sentColor}">${result.label}</div>
        <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-top:16px">
          <div class="accuracy-badge">
            <div class="acc-val" style="color:${sentColor}">${result.confidence}%</div>
            <div class="acc-lbl">Confidence</div>
          </div>
          <div class="accuracy-badge">
            <div class="acc-val" style="color:#ff5252">${result.urgency}%</div>
            <div class="acc-lbl">Urgency Level</div>
          </div>
          <div class="accuracy-badge">
            <div class="acc-val" style="color:#7c4dff">${result.compound}</div>
            <div class="acc-lbl">Compound Score</div>
          </div>
        </div>
        <div class="chip-group" style="margin-top:12px">
          <span class="chip chip-green">+Positive keywords: ${result.posScore}</span>
          <span class="chip chip-red">−Negative keywords: ${result.negScore}</span>
          <span class="chip chip-amber">⚠ Urgent markers: ${result.urgScore}</span>
        </div>
      </div>`;
    out.style.display = 'block';
  }

  // ── Particles Background ──────────────────────────────────
  function initParticles() {
    const container = document.getElementById('particles');
    if (!container) return;
    const COLORS = ['#00e676','#00bcd4','#2979ff','#7c4dff','#ffb300'];
    Array.from({ length: 18 }, (_, i) => {
      const p = document.createElement('div');
      p.className = 'particle';
      const size  = 4 + Math.random() * 12;
      const color = COLORS[Math.floor(Math.random() * COLORS.length)];
      Object.assign(p.style, {
        width:  size + 'px',
        height: size + 'px',
        background: color,
        left: (Math.random() * 100) + '%',
        animationDuration: (15 + Math.random() * 25) + 's',
        animationDelay:    (Math.random() * 20) + 's'
      });
      container.appendChild(p);
    });
  }

  // ── Init ──────────────────────────────────────────────────
  function init() {
    initParticles();
    initNavigation();
    initCalculatorListener();
    // Render dashboard on load (it's the default active section)
    renderSectionCharts('dashboard');
  }

  document.addEventListener('DOMContentLoaded', init);

  return { runCalculator, runRiskAnalysis, analyzeCustomText };

})();
