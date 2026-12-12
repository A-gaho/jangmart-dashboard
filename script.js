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

new Chart(document.getElementById("category"), {
  type: "bar",
  data: { labels: DATA.category.labels, datasets: [{ label: "매출(억 원)", data: toEok(DATA.category.sales), backgroundColor: "#257de0", borderRadius: 4 }] },
  options: { ...base, indexAxis: "y" }
});
