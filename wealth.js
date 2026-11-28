// World Inequality Report 2022, country sheets, Table 1 (2021 estimates).
// Values are national, per-adult group means in purchasing-power-parity euros.
// Fraction of adults determines the draw. Share of wealth describes the outcome.
(() => {
  const source = 'https://wid.world/document/world-inequality-report-2022/';
  const ranks = [
    { label: 'Bottom 50%', probability: 0.5 },
    { label: 'Middle 40%', probability: 0.4 },
    { label: 'Top 10%', probability: 0.1 },
  ];

  function setting(area, nationalMeanPppEuro, values) {
    return {
      area,
      year: 2021,
      source,
      nationalMeanPppEuro,
      bands: values.map(([meanPppEuro, sharePct], i) => ({
        ...ranks[i],
        meanPppEuro,
        sharePct,
        relativeMean: meanPppEuro / nationalMeanPppEuro,
      })),
    };
  }

  window.WEALTH = {
    cn: setting('China', 86100, [
      [11000, 6.4],
      [55600, 25.8],
      [583400, 67.8],
    ]),
    in: setting('India', 35800, [
      [4200, 5.9],
      [26400, 29.5],
      [231300, 64.6],
    ]),
    eu: setting('Germany', 163500, [
      [10900, 3.4],
      [151700, 37.1],
      [973600, 59.6],
    ]),
    us: setting('United States', 283600, [
      [8500, 1.5],
      [197300, 27.8],
      [2004400, 70.7],
    ]),
  };
})();
