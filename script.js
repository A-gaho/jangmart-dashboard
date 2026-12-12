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

const categoryChart = new Chart(document.getElementById("category"), {
  type: "bar",
  data: { labels: DATA.category.labels, datasets: [{ label: "매출(억 원)", data: toEok(DATA.category.sales), backgroundColor: "#257de0", borderRadius: 4 }] },
  options: { ...base, indexAxis: "y" }
});

// 상품군을 고르면 그 상품군의 월별 매출과 상위 10개 상품을 보여준다
const select = document.getElementById("groupSelect");
DATA.category.labels.forEach(g => select.add(new Option(g, g)));
let monthlyChart, topChart;

function showGroup(group) {
  select.value = group;
  document.getElementById("detail").hidden = !group;
  if (monthlyChart) monthlyChart.destroy();
  if (topChart) topChart.destroy();
  if (!group) return;
  const d = DATA.detail[group];
  document.getElementById("groupMonthlyTitle").textContent = `${group} 월별 매출 (억 원)`;
  document.getElementById("groupTopTitle").textContent = `${group} 매출 상위 10개 상품 (만 원)`;

  monthlyChart = new Chart(document.getElementById("groupMonthly"), {
    type: "line",
    data: { labels: DATA.monthly.labels, datasets: [{ label: "매출(억 원)", data: toEok(d.monthly), borderColor: "#257de0", backgroundColor: "#257de0" }] },
    options: { ...base, scales: { y: { beginAtZero: true } } }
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