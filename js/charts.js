// ============================================================
// charts.js — Chart.js Chart Configurations & Rendering
// ============================================================

window.Charts = (() => {

  // Shared Chart.js defaults
  Chart.defaults.color = '#8fa8bc';
  Chart.defaults.font.family = 'Inter, sans-serif';
  Chart.defaults.borderColor = 'rgba(255,255,255,0.06)';

  const instances = {};

  function destroy(id) {
    if (instances[id]) { instances[id].destroy(); delete instances[id]; }
  }

  // ── Gradient helpers ──────────────────────────────────────
  function makeGradient(ctx, colorTop, colorBottom) {
    const g = ctx.createLinearGradient(0, 0, 0, ctx.canvas.height);
    g.addColorStop(0, colorTop);
    g.addColorStop(1, colorBottom);
    return g;
  }

  // ── 1. Temperature Anomaly Chart ─────────────────────────
  function renderTemperatureChart() {
    destroy('temp-chart');
    const canvas = document.getElementById('temp-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { years, anomalies } = ClimateData.temperatureAnomaly;

    // Color each bar by value
    const barColors = anomalies.map(v => {
      if (v > 0.8)  return 'rgba(255,23,68,0.85)';
      if (v > 0.4)  return 'rgba(255,82,82,0.8)';
      if (v > 0)    return 'rgba(255,179,0,0.75)';
      if (v > -0.2) return 'rgba(0,188,212,0.7)';
      return 'rgba(41,121,255,0.75)';
    });

    instances['temp-chart'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: years.map((y,i) => i % 10 === 0 ? y : ''),
        datasets: [{
          label: 'Temperature Anomaly (°C)',
          data: anomalies,
          backgroundColor: barColors,
          borderColor: barColors,
          borderWidth: 0,
          borderRadius: 2,
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: ctx => `${ClimateData.temperatureAnomaly.years[ctx.dataIndex]}: ${ctx.raw > 0 ? '+' : ''}${ctx.raw}°C`
            }
          }
        },
        scales: {
          x: {
            grid: { display: false },
            ticks: { font: { size: 10 } }
          },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => (v > 0 ? '+' : '') + v + '°C' },
            title: { display: true, text: 'Anomaly (°C)', color: '#4a6070', font: { size: 11 } }
          }
        },
        animation: { duration: 1200, easing: 'easeOutQuart' }
      }
    });
  }

  // ── 2. CO₂ Concentration Chart ───────────────────────────
  function renderCO2Chart() {
    destroy('co2-chart');
    const canvas = document.getElementById('co2-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { years, ppm } = ClimateData.co2Concentration;
    const grad = makeGradient(ctx, 'rgba(124,77,255,0.5)', 'rgba(124,77,255,0.02)');

    instances['co2-chart'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [{
          label: 'CO₂ (ppm)',
          data: ppm,
          borderColor: '#7c4dff',
          backgroundColor: grad,
          borderWidth: 2.5,
          fill: true,
          tension: 0.4,
          pointRadius: 3,
          pointBackgroundColor: '#7c4dff',
          pointBorderColor: '#080c14',
          pointBorderWidth: 1.5
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => `${ctx.raw} ppm` } }
        },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 8 } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => v + ' ppm' },
            title: { display: true, text: 'CO₂ (ppm)', color: '#4a6070', font: { size: 11 } }
          }
        },
        animation: { duration: 1400, easing: 'easeInOutCubic' }
      }
    });
  }

  // ── 3. Sea Level Chart ───────────────────────────────────
  function renderSeaLevelChart() {
    destroy('sea-chart');
    const canvas = document.getElementById('sea-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { years, mm } = ClimateData.seaLevel;
    const grad = makeGradient(ctx, 'rgba(0,188,212,0.5)', 'rgba(0,188,212,0.02)');

    instances['sea-chart'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [{
          label: 'Sea Level Rise (mm)',
          data: mm,
          borderColor: '#00bcd4',
          backgroundColor: grad,
          borderWidth: 2.5,
          fill: true,
          tension: 0.35,
          pointRadius: 4,
          pointBackgroundColor: '#00bcd4',
          pointBorderColor: '#080c14',
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false },
          tooltip: { callbacks: { label: ctx => `+${ctx.raw} mm vs 1993` } }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => '+' + v + ' mm' }
          }
        },
        animation: { duration: 1600, easing: 'easeOutCubic' }
      }
    });
  }

  // ── 4. Arctic Ice Chart ──────────────────────────────────
  function renderArcticChart() {
    destroy('arctic-chart');
    const canvas = document.getElementById('arctic-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { years, extent } = ClimateData.arcticIce;
    const grad = makeGradient(ctx, 'rgba(41,121,255,0.5)', 'rgba(41,121,255,0.02)');

    instances['arctic-chart'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: years,
        datasets: [{
          label: 'Ice Extent (M km²)',
          data: extent,
          borderColor: '#2979ff',
          backgroundColor: grad,
          borderWidth: 2.5,
          fill: true,
          tension: 0.3,
          pointRadius: 5,
          pointBackgroundColor: '#2979ff',
          pointBorderColor: '#080c14',
          pointBorderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: {
          x: { grid: { display: false } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => v + 'M km²' }
          }
        },
        animation: { duration: 1800, easing: 'easeOutQuart' }
      }
    });
  }

  // ── 5. Emissions Doughnut ────────────────────────────────
  function renderEmissionsChart() {
    destroy('emit-chart');
    const canvas = document.getElementById('emit-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { regions, values, colors } = ClimateData.co2Emissions;

    instances['emit-chart'] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: regions,
        datasets: [{
          data: values,
          backgroundColor: colors.map(c => c + 'CC'),
          borderColor: colors,
          borderWidth: 2,
          hoverOffset: 12
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        cutout: '65%',
        plugins: {
          legend: {
            position: 'bottom',
            labels: { padding: 16, usePointStyle: true, pointStyleWidth: 10, font: { size: 11 } }
          },
          tooltip: { callbacks: { label: ctx => `${ctx.label}: ${ctx.raw} GtCO₂` } }
        },
        animation: { duration: 1200, easing: 'easeInOutQuart' }
      }
    });
  }

  // ── 6. Renewable Energy Growth ───────────────────────────
  function renderRenewableChart() {
    destroy('renew-chart');
    const canvas = document.getElementById('renew-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { years, solar, wind, total } = ClimateData.renewableShare;

    instances['renew-chart'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: years,
        datasets: [
          { label: 'Solar %', data: solar, backgroundColor: 'rgba(255,179,0,0.8)', borderRadius: 4, stack: 'stack' },
          { label: 'Wind %',  data: wind,  backgroundColor: 'rgba(41,121,255,0.7)', borderRadius: 4, stack: 'stack' },
          { label: 'Total Renewables %', data: total, type: 'line',
            borderColor: '#00e676', backgroundColor: 'transparent', borderWidth: 2,
            tension: 0.4, pointRadius: 4, pointBackgroundColor: '#00e676', yAxisID: 'y1' }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { labels: { font: { size: 11 }, usePointStyle: true } }
        },
        scales: {
          x: { grid: { display: false }, stacked: true },
          y: { grid: { color: 'rgba(255,255,255,0.04)' }, stacked: true, ticks: { callback: v => v + '%' } },
          y1: { position: 'right', grid: { display: false }, ticks: { callback: v => v + '%' } }
        },
        animation: { duration: 1200 }
      }
    });
  }

  // ── 7. Temperature Prediction Chart ─────────────────────
  function renderPredictionChart(targetYear, co2Input) {
    destroy('pred-chart');
    const canvas = document.getElementById('pred-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    const { years, anomalies } = ClimateData.temperatureAnomaly;
    const model = ML.buildTempPredictor();

    // Historical data
    const histYears = years.slice(-30);
    const histTemps = anomalies.slice(-30);

    // Projected years
    const projStart = 2024;
    const projYears = [];
    const projTemps = [];
    const projLow   = [];
    const projHigh  = [];
    for (let y = projStart; y <= 2060; y++) {
      projYears.push(y);
      const { predicted } = ML.predictTempWithCO2(y, co2Input || 421);
      projTemps.push(+predicted.toFixed(3));
      projLow.push(+(predicted - 0.15).toFixed(3));
      projHigh.push(+(predicted + 0.15).toFixed(3));
    }

    const allLabels = [...histYears, ...projYears];
    const allHistNulls = Array(histYears.length).fill(null);

    instances['pred-chart'] = new Chart(ctx, {
      type: 'line',
      data: {
        labels: allLabels,
        datasets: [
          {
            label: 'Historical (°C)',
            data: [...histTemps, ...Array(projYears.length).fill(null)],
            borderColor: '#00bcd4',
            backgroundColor: 'transparent',
            borderWidth: 2.5,
            tension: 0.4,
            pointRadius: 2,
            pointBackgroundColor: '#00bcd4'
          },
          {
            label: `ML Prediction (CO₂=${co2Input||421}ppm)`,
            data: [...Array(histYears.length).fill(null), ...projTemps],
            borderColor: '#ff5252',
            backgroundColor: 'rgba(255,82,82,0.08)',
            borderWidth: 2.5,
            borderDash: [6, 3],
            tension: 0.4,
            pointRadius: 2,
            pointBackgroundColor: '#ff5252',
            fill: false
          },
          {
            label: 'Uncertainty Band',
            data: [...allHistNulls, ...projHigh],
            borderColor: 'transparent',
            backgroundColor: 'rgba(255,82,82,0.08)',
            fill: '+1',
            tension: 0.4,
            pointRadius: 0
          },
          {
            label: '_low',
            data: [...allHistNulls, ...projLow],
            borderColor: 'transparent',
            backgroundColor: 'rgba(255,82,82,0.08)',
            fill: false,
            tension: 0.4,
            pointRadius: 0
          }
        ]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: {
            labels: {
              filter: item => !item.text.startsWith('_'),
              font: { size: 11 },
              usePointStyle: true
            }
          }
        },
        scales: {
          x: { grid: { display: false }, ticks: { maxTicksLimit: 10 } },
          y: {
            grid: { color: 'rgba(255,255,255,0.04)' },
            ticks: { callback: v => (v > 0 ? '+' : '') + v + '°C' },
            title: { display: true, text: 'Temperature Anomaly (°C)', color: '#4a6070', font: { size: 11 } }
          }
        },
        animation: { duration: 1600, easing: 'easeOutQuart' }
      }
    });
  }

  // ── 8. Sentiment Donut ───────────────────────────────────
  function renderSentimentChart(pos, neg, neu) {
    destroy('sent-chart');
    const canvas = document.getElementById('sent-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');

    instances['sent-chart'] = new Chart(ctx, {
      type: 'doughnut',
      data: {
        labels: ['Positive', 'Negative', 'Neutral'],
        datasets: [{
          data: [pos, neg, neu],
          backgroundColor: ['rgba(0,230,118,0.8)', 'rgba(255,82,82,0.8)', 'rgba(255,179,0,0.8)'],
          borderColor: ['#00e676','#ff5252','#ffb300'],
          borderWidth: 2,
          hoverOffset: 8
        }]
      },
      options: {
        responsive: true, maintainAspectRatio: false, cutout: '70%',
        plugins: {
          legend: { position: 'bottom', labels: { font: { size: 11 }, usePointStyle: true } }
        },
        animation: { duration: 1000 }
      }
    });
  }

  // ── 9. Extreme Events Chart ──────────────────────────────
  function renderExtremeEventsChart() {
    destroy('extreme-chart');
    const canvas = document.getElementById('extreme-chart');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const { categories, decade1990, decade2000, decade2010 } = ClimateData.extremeEvents;

    instances['extreme-chart'] = new Chart(ctx, {
      type: 'bar',
      data: {
        labels: categories,
        datasets: [
          { label: '1990s', data: decade1990, backgroundColor: 'rgba(41,121,255,0.7)', borderRadius: 4 },
          { label: '2000s', data: decade2000, backgroundColor: 'rgba(0,188,212,0.7)',   borderRadius: 4 },
          { label: '2010s', data: decade2010, backgroundColor: 'rgba(255,82,82,0.8)',   borderRadius: 4 }
        ]
      },
      options: {
        responsive: true, maintainAspectRatio: false,
        plugins: { legend: { labels: { font: { size: 11 }, usePointStyle: true } } },
        scales: {
          x: { grid: { display: false } },
          y: { grid: { color: 'rgba(255,255,255,0.04)' },
               title: { display: true, text: 'No. of Events', color: '#4a6070', font: { size: 11 } } }
        },
        animation: { duration: 1400 }
      }
    });
  }

  return {
    renderTemperatureChart,
    renderCO2Chart,
    renderSeaLevelChart,
    renderArcticChart,
    renderEmissionsChart,
    renderRenewableChart,
    renderPredictionChart,
    renderSentimentChart,
    renderExtremeEventsChart,
    destroy
  };
})();
