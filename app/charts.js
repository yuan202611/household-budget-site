/* Accessible charts drawn with first-party SVG and CSS. */
"use strict";
window.Charts = (() => {
  function bars(months) {
    const values = months.map((m) => Ledger.totals(m));
    const peak = Math.max(
      100000,
      ...values.map((v) => Math.max(v.income, v.expense)),
    );
    const ceiling = Math.ceil(peak / 200000) * 200000;
    const width = 600,
      height = 192,
      left = 43,
      top = 14,
      bottom = 155,
      step = 88;
    let svg =
      '<svg class="bar-chart" viewBox="0 0 ' +
      width +
      " " +
      height +
      '" role="img" aria-label="Six-month income and spending comparison">';
    for (let i = 0; i <= 4; i++) {
      const y = top + ((bottom - top) * i) / 4;
      svg +=
        '<line x1="' +
        left +
        '" y1="' +
        y +
        '" x2="594" y2="' +
        y +
        '" stroke="#e8e8df" stroke-dasharray="3 5"/><text x="0" y="' +
        (y + 4) +
        '" fill="#8b9186" font-size="11">$' +
        ((ceiling * (4 - i)) / 4 / 100000).toFixed(0) +
        "k</text>";
    }
    values.forEach((v, i) => {
      const x = left + 25 + i * step;
      const ih = (v.income / ceiling) * (bottom - top),
        eh = (v.expense / ceiling) * (bottom - top);
      svg +=
        "<g><title>" +
        Ledger.monthLabel(months[i]) +
        ": income " +
        Ledger.money(v.income) +
        ", spending " +
        Ledger.money(v.expense) +
        '</title><rect x="' +
        x +
        '" y="' +
        (bottom - ih) +
        '" width="21" height="' +
        ih +
        '" rx="4" fill="#315b49"/><rect x="' +
        (x + 26) +
        '" y="' +
        (bottom - eh) +
        '" width="21" height="' +
        eh +
        '" rx="4" fill="#d9bd80"/><text x="' +
        (x + 24) +
        '" y="180" text-anchor="middle" fill="#7e877c" font-size="12">' +
        Ledger.monthLabel(months[i], true) +
        "</text></g>";
    });
    return svg + "</svg>";
  }
  function donut(month) {
    const values = Ledger.categories.map((c) => ({
      ...c,
      value: Ledger.spent(month, c.id),
    }));
    const total = values.reduce((s, c) => s + c.value, 0);
    let start = 0;
    const stops = values.map((c) => {
      const end = start + (total ? (c.value / total) * 100 : 0);
      const stop = c.color + " " + start + "% " + end + "%";
      start = end;
      return stop;
    });
    return (
      '<div class="donut-wrap"><div class="donut" role="img" aria-label="Spending by category. Total ' +
      Ledger.money(total) +
      '" style="background:' +
      (total ? "conic-gradient(" + stops.join(",") + ")" : "#e7e8df") +
      '"><div><small>TOTAL SPENT</small><strong>' +
      Ledger.money(total) +
      '</strong><span>with intention</span></div></div></div><div class="donut-legend">' +
      values
        .map(
          (c) =>
            '<div><span class="legend-name"><i style="background:' +
            c.color +
            '"></i>' +
            c.name +
            "</span><strong>" +
            Math.round(total ? (c.value / total) * 100 : 0) +
            "%</strong></div>",
        )
        .join("") +
      "</div>"
    );
  }
  return { bars, donut };
})();
