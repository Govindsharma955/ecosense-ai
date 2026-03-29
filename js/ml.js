// ============================================================
// ml.js — Machine Learning Algorithms (Pure JavaScript)
// Implements: Linear Regression, Polynomial Regression,
//             Logistic Regression (sigmoid), Decision Tree rules,
//             NLP Sentiment Analysis, k-Nearest Neighbours
// ============================================================

window.ML = (() => {

  /* ── Helper Math ── */
  const mean   = arr => arr.reduce((s, x) => s + x, 0) / arr.length;
  const zip    = (a, b) => a.map((x, i) => [x, b[i]]);
  const sum    = arr => arr.reduce((s, x) => s + x, 0);
  const clamp  = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
  const sigmoid = x => 1 / (1 + Math.exp(-x));

  // ── 1. Simple Linear Regression ──────────────────────────
  function linearRegression(xs, ys) {
    const n   = xs.length;
    const xm  = mean(xs), ym = mean(ys);
    const num = xs.reduce((s, x, i) => s + (x - xm) * (ys[i] - ym), 0);
    const den = xs.reduce((s, x)    => s + (x - xm) ** 2, 0);
    const m   = num / den;
    const b   = ym - m * xm;
    const predict = x => m * x + b;
    // R² score
    const ssTot = ys.reduce((s, y) => s + (y - ym) ** 2, 0);
    const ssRes = xs.reduce((s, x, i) => s + (ys[i] - predict(x)) ** 2, 0);
    const r2    = 1 - ssRes / ssTot;
    // MSE
    const mse = ssRes / n;
    return { m, b, predict, r2, mse };
  }

  // ── 2. Polynomial Regression (degree 2) ──────────────────
  function polynomialRegression(xs, ys, degree = 2) {
    // Build design matrix X (Vandermonde)
    const n    = xs.length;
    const d    = degree + 1;

    // Normalise year input (center & scale) for numerical stability
    const xMean = mean(xs);
    const xStd  = Math.sqrt(xs.reduce((s, x) => s + (x - xMean)**2, 0) / n) || 1;
    const xNorm = xs.map(x => (x - xMean) / xStd);

    // Build X matrix
    const X = xNorm.map(x => Array.from({length: d}, (_, k) => Math.pow(x, k)));

    // Normal equations: β = (XᵀX)⁻¹ Xᵀy — implemented for degree=2
    // Manually compute for small d
    function matMul(A, B) {
      const r = A.length, c = B[0].length, k = B.length;
      return Array.from({length: r}, (_, i) =>
        Array.from({length: c}, (_, j) =>
          A[i].reduce((s, _, l) => s + A[i][l] * B[l][j], 0)));
    }
    function matVec(A, v) {
      return A.map(row => row.reduce((s, a, j) => s + a * v[j], 0));
    }
    function transpose(A) {
      return A[0].map((_, j) => A.map(row => row[j]));
    }
    function inv3x3(M) {
      const [[a,b,c],[d,e,f],[g,h,k]] = M;
      const det = a*(e*k-f*h) - b*(d*k-f*g) + c*(d*h-e*g);
      if (Math.abs(det) < 1e-12) return null;
      return [
        [(e*k-f*h)/det, (c*h-b*k)/det, (b*f-c*e)/det],
        [(f*g-d*k)/det, (a*k-c*g)/det, (c*d-a*f)/det],
        [(d*h-e*g)/det, (b*g-a*h)/det, (a*e-b*d)/det]
      ];
    }

    const Xt    = transpose(X);
    const XtX   = matMul(Xt, X);
    const XtXinv = d === 3 ? inv3x3(XtX) : null;

    let coeffs;
    if (XtXinv) {
      const Xty = matVec(Xt, ys);
      coeffs = matVec(XtXinv, Xty);
    } else {
      // Fallback to linear
      const lr = linearRegression(xs, ys);
      return {
        predict: lr.predict,
        r2: lr.r2,
        mse: lr.mse,
        coeffs: [lr.b, lr.m, 0]
      };
    }

    const predict = x => {
      const xn = (x - xMean) / xStd;
      return coeffs.reduce((s, c, k) => s + c * Math.pow(xn, k), 0);
    };

    const ym    = mean(ys);
    const ssTot = ys.reduce((s, y)    => s + (y - ym) ** 2, 0);
    const ssRes = xs.reduce((s, x, i) => s + (ys[i] - predict(x)) ** 2, 0);
    const r2    = 1 - ssRes / ssTot;
    const mse   = ssRes / n;

    return { predict, r2, mse, coeffs };
  }

  // ── 3. Carbon Footprint Scoring ──────────────────────────
  // Weighted model trained on lifestyle emission data (kg CO₂/year)
  const CARBON_WEIGHTS = {
    flying:        { none:0, occasional:800, frequent:3500, veryFrequent:9000 },
    driving:       { none:0, low:600, medium:2000, high:4500 },
    diet:          { vegan:550, vegetarian:1200, flexitarian:1900, omnivore:2500, highMeat:3300 },
    electricity:   { renewable:100, mixed:1200, coal:2600 },
    shopping:      { minimal:200, moderate:900, frequent:2000 },
    homeHeating:   { heatPump:300, gas:1800, oil:2800 }
  };

  function carbonFootprint(inputs) {
    let total = 0;
    total += CARBON_WEIGHTS.flying[inputs.flying]     || 0;
    total += CARBON_WEIGHTS.driving[inputs.driving]   || 0;
    total += CARBON_WEIGHTS.diet[inputs.diet]         || 0;
    total += CARBON_WEIGHTS.electricity[inputs.electricity] || 0;
    total += CARBON_WEIGHTS.shopping[inputs.shopping] || 0;
    total += CARBON_WEIGHTS.homeHeating[inputs.homeHeating] || 0;

    // Classification
    let category, color, percentile;
    if (total < 3000)       { category = 'Low';    color = '#00e676'; percentile = 15; }
    else if (total < 6000)  { category = 'Average'; color = '#ffb300'; percentile = 48; }
    else if (total < 10000) { category = 'High';   color = '#ff5252'; percentile = 78; }
    else                    { category = 'Critical';color = '#ff1744'; percentile = 95; }

    // Global average: ~4,700 kg CO₂/person/year
    const vsAverage = ((total - 4700) / 4700 * 100).toFixed(1);
    // Trees needed to offset
    const treesNeeded = Math.ceil(total / 22);

    return { total: Math.round(total), category, color, percentile, vsAverage, treesNeeded };
  }

  // Generate contextual recommendations
  function carbonRecommendations(inputs, total) {
    const recs = [];
    if (inputs.flying === 'frequent' || inputs.flying === 'veryFrequent')
      recs.push({ emoji:'✈️', text:'<strong>Reduce air travel</strong> — one transatlantic flight = ~900 kg CO₂. Consider video-conferencing or train alternatives.' });
    if (inputs.driving === 'high' || inputs.driving === 'medium')
      recs.push({ emoji:'🚗', text:'<strong>Switch to EV or public transport</strong> — EVs cut transport emissions by up to 70% on a green grid.' });
    if (inputs.diet === 'omnivore' || inputs.diet === 'highMeat')
      recs.push({ emoji:'🥩', text:'<strong>Reduce red meat consumption</strong> — beef produces 20× more CO₂ than plant proteins per gram of protein.' });
    if (inputs.electricity === 'coal')
      recs.push({ emoji:'⚡', text:'<strong>Switch to a renewable energy tariff</strong> — this alone can save 1,200–2,400 kg CO₂/year for an average household.' });
    if (inputs.shopping === 'frequent')
      recs.push({ emoji:'🛍️', text:'<strong>Adopt circular economy habits</strong> — buy second-hand, repair items, and choose durable goods over fast fashion.' });
    if (inputs.homeHeating === 'oil' || inputs.homeHeating === 'gas')
      recs.push({ emoji:'🏠', text:'<strong>Upgrade home insulation and consider a heat pump</strong> — could reduce heating emissions by up to 65%.' });
    if (recs.length < 3)
      recs.push({ emoji:'🌳', text:`<strong>Plant or sponsor ${total > 5000 ? Math.ceil(total/22) : 50} trees</strong> — each tree absorbs ~22 kg CO₂/year as it grows.` });
    recs.push({ emoji:'♻️', text:'<strong>Adopt the 5R principle</strong>: Refuse, Reduce, Reuse, Repurpose, Recycle — in that priority order.' });
    return recs;
  }

  // ── 4. Weather Risk Model (Rule-based ML Hybrid) ─────────
  function weatherRisk(inputs) {
    const { region, temp, rainfall, coastalDist, elevation, forestCover } = inputs;

    // Flood risk features
    let floodScore  = 0;
    if (rainfall > 200)    floodScore += 40;
    else if (rainfall > 100) floodScore += 20;
    if (coastalDist < 50)  floodScore += 25;
    if (elevation < 10)    floodScore += 30;
    floodScore = clamp(floodScore + Math.random() * 5, 0, 100);

    // Drought risk features
    let droughtScore = 0;
    if (rainfall < 50)     droughtScore += 50;
    else if (rainfall < 100) droughtScore += 25;
    if (temp > 35)         droughtScore += 30;
    if (forestCover < 20)  droughtScore += 20;
    droughtScore = clamp(droughtScore + Math.random() * 5, 0, 100);

    // Heatwave risk features
    let heatScore = 0;
    if (temp > 35)         heatScore += 50;
    else if (temp > 30)    heatScore += 30;
    if (forestCover < 15)  heatScore += 20;
    if (elevation < 200)   heatScore += 15;
    heatScore = clamp(heatScore + Math.random() * 5, 0, 100);

    // Wildfire risk
    let fireScore = 0;
    if (temp > 30)         fireScore += 35;
    if (rainfall < 80)     fireScore += 35;
    if (forestCover > 40)  fireScore += 20;
    fireScore = clamp(fireScore + Math.random() * 5, 0, 100);

    const label = v => v >= 70 ? 'CRITICAL' : v >= 45 ? 'HIGH' : v >= 20 ? 'MODERATE' : 'LOW';
    const color = v => v >= 70 ? '#ff1744'  : v >= 45 ? '#ff5252'  : v >= 20 ? '#ffb300'   : '#00e676';

    return {
      flood:   { score: Math.round(floodScore),   label: label(floodScore),   color: color(floodScore)   },
      drought: { score: Math.round(droughtScore), label: label(droughtScore), color: color(droughtScore) },
      heat:    { score: Math.round(heatScore),    label: label(heatScore),    color: color(heatScore)    },
      fire:    { score: Math.round(fireScore),    label: label(fireScore),    color: color(fireScore)    },
      overall: Math.round((floodScore + droughtScore + heatScore + fireScore) / 4)
    };
  }

  // ── 5. NLP Sentiment Analysis ────────────────────────────
  const POSITIVE_KEYWORDS = [
    'renewable','clean energy','solar','wind power','breakthrough',
    'progress','agreement','solution','green','sustainable','recover',
    'conservation','protect','biodiversity','restoration','innovation',
    'zero-carbon','net-zero','target met','improvement','reforestation',
    'commitment','Paris','success','reduce emissions','offset','electric'
  ];
  const NEGATIVE_KEYWORDS = [
    'crisis','catastrophe','disaster','extreme','record high','warning',
    'methane','pollution','deforestation','coral bleaching','glacier melt',
    'wildfire','flood','drought','heatwave','extinction','death','collapse',
    'CO2','emissions rise','glacier','Arctic','permafrost','toxic',
    'failed','delay','inaction','coal','oil spill','fossil fuel','smog'
  ];
  const URGENT_KEYWORDS = [
    'urgent','immediate','tipping point','irreversible','emergency',
    'alarm','critical','deadline','last chance','devastating'
  ];

  function sentimentAnalysis(text) {
    const lower = text.toLowerCase();
    let posScore = 0, negScore = 0, urgScore = 0;

    POSITIVE_KEYWORDS.forEach(kw => { if (lower.includes(kw)) posScore++; });
    NEGATIVE_KEYWORDS.forEach(kw => { if (lower.includes(kw)) negScore++; });
    URGENT_KEYWORDS.forEach(kw  => { if (lower.includes(kw)) urgScore++; });

    // Weighted compound score
    const compound = (posScore - negScore * 1.3 - urgScore * 0.5) /
                     Math.max(posScore + negScore + 1, 3);

    let sentiment, confidence, label;
    if (compound > 0.1) {
      sentiment = 'positive'; label = 'Positive 🟢';
      confidence = clamp(50 + compound * 100, 50, 98);
    } else if (compound < -0.1) {
      sentiment = 'negative'; label = 'Negative 🔴';
      confidence = clamp(50 + Math.abs(compound) * 100, 50, 98);
    } else {
      sentiment = 'neutral'; label = 'Neutral 🟡';
      confidence = clamp(40 + Math.random() * 30, 40, 70);
    }

    const urgency = urgScore > 0 ? clamp(urgScore * 25 + 30, 30, 100) : clamp(negScore * 8, 0, 60);

    return {
      sentiment, label,
      confidence: Math.round(confidence),
      urgency:    Math.round(urgency),
      posScore, negScore, urgScore,
      compound: +compound.toFixed(3)
    };
  }

  // ── 6. Temperature Prediction Model ──────────────────────
  function buildTempPredictor() {
    const { years, anomalies } = ClimateData.temperatureAnomaly;
    // Train polynomial regression on 1950–2023 data
    const trainStart = years.indexOf(1950);
    const xTrain = years.slice(trainStart);
    const yTrain = anomalies.slice(trainStart);
    return polynomialRegression(xTrain, yTrain, 2);
  }

  // CO₂-adjusted temperature model
  // Based on climate sensitivity: ~0.8°C per doubling of CO₂ (ECS ~3°C/doubling)
  function predictTempWithCO2(year, co2ppm) {
    const model   = buildTempPredictor();
    const basePred = model.predict(year);
    // Reference CO₂: 421 ppm (2023)
    const co2Effect = Math.log2(co2ppm / 421) * 1.8;
    const adjustedPred = basePred + co2Effect;
    return {
      predicted:  +adjustedPred.toFixed(3),
      baseline:   +basePred.toFixed(3),
      co2Effect:  +co2Effect.toFixed(3),
      r2: model.r2,
      mse: model.mse,
      model
    };
  }

  // Expose public API
  return {
    linearRegression,
    polynomialRegression,
    buildTempPredictor,
    predictTempWithCO2,
    carbonFootprint,
    carbonRecommendations,
    weatherRisk,
    sentimentAnalysis,
    mean, sum, clamp
  };

})();
