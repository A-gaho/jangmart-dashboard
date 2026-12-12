document.getElementById("kpis").innerHTML = DATA.kpis.map(k =>
  `<div class="kpi"><div class="name">${k.name}</div><div class="value">${k.value}</div><div class="method">${k.method}</div></div>`
).join("");

const toEok = list => list.map(v => +(v / 1e8).toFixed(2));
const base = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

new Chart(document.getElementById("monthly"), {
  type: "line",
  data: { labels: DATA.monthly.labels, datasets: [{ label: "매출(억 원)", data: toEok(DATA.monthly.sales), borderColor: "#257de0", backgroundColor: "rgba(37,125,224,0.1)", fill: true }] },
  options: { ...base, scales: { y: { beginAtZero: true } } }
});

// 막대 끝에 '1.4억'처럼 값을 써 준다
const barValues = {
  id: "barValues",
  afterDatasetsDraw(chart) {
    const ctx = chart.ctx;
    ctx.save();
    ctx.font = "bold 12px 'Malgun Gothic', sans-serif";
    ctx.fillStyle = "#1f2430";
    ctx.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach((bar, i) => ctx.fillText(chart.data.datasets[0].data[i].toFixed(1) + "억", bar.x + 6, bar.y));
    ctx.restore();
  }
};

const categoryChart = new Chart(document.getElementById("category"), {
  type: "bar",
  data: { labels: DATA.category.labels, datasets: [{ label: "매출(억 원)", data: toEok(DATA.category.sales), backgroundColor: "#2563eb", borderRadius: 4 }] },
  options: { ...base, indexAxis: "y", layout: { padding: { right: 44 } } },
  plugins: [barValues]
});

// 상품군을 고르면 그 상품군의 월별 매출과 상위 10개 상품을 보여준다
const select = document.getElementById("groupSelect");
DATA.category.labels.forEach(g => select.add(new Option(g, g)));
let monthlyChart, topChart;

function showGroup(group) {
  select.value = group;
  // 고른 막대만 진하게, 나머지는 연하게 (고르지 않았으면 모두 진하게)
  categoryChart.data.datasets[0].backgroundColor = DATA.category.labels.map(g => !group || g === group ? "#2563eb" : "#b8c7f3");
  categoryChart.update();
  document.getElementById("detail").hidden = !group;
  if (monthlyChart) monthlyChart.destroy();
  if (topChart) topChart.destroy();
  if (!group) return;
  const d = DATA.detail[group];
  document.getElementById("groupMonthlyTitle").textContent = `${group} 월별 매출 추이`;
  document.getElementById("groupTopTitle").textContent = `${group} 매출 상위 10개 상품 (만 원)`;

  monthlyChart = new Chart(document.getElementById("groupMonthly"), {
    type: "line",
    data: { labels: DATA.monthly.labels, datasets: [{ label: "매출(만 원)", data: d.monthly.map(v => Math.round(v / 10000)), borderColor: "#2563eb", backgroundColor: "rgba(37,99,235,0.1)", fill: true, pointRadius: 4, pointBackgroundColor: "#fff", pointBorderWidth: 2 }] },
    options: { ...base, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { callback: v => v ? v.toLocaleString() + "만" : 0 } } } }
  });
  topChart = new Chart(document.getElementById("groupTop"), {
    type: "bar",
    data: { labels: d.top.map(p => p.name), datasets: [{ label: "매출(만 원)", data: d.top.map(p => Math.round(p.sales / 10000)), backgroundColor: "#257de0", borderRadius: 4 }] },
    options: { ...base, indexAxis: "y" }
  });
}

select.addEventListener("change", () => showGroup(select.value));
categoryChart.options.onClick = (event, items) => {
  if (items.length) showGroup(DATA.category.labels[items[0].index]);
};