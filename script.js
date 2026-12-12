// 대표 지표와 정가·할인을 한 판에
const [total, orders, perOrder, customers, rate] = DATA.kpis;
const item = k => `<div class="item" title="${k.method}"><div class="name">${k.name}</div><div class="value">${k.value}</div></div>`;
document.getElementById("kpis").innerHTML = `
  <div class="top">
    <div class="item main" title="${total.method}"><div class="name">순매출 <sup>1)</sup></div><div class="value">${total.value}</div></div>
    ${item(orders)}<span class="op">×</span>${item(perOrder).replace("</div><div", " <sup>2)</sup></div><div")}<span class="divider"></span>${item(customers)}
  </div>
  <div class="bar-label">정가 매출 <b id="flowGross"></b> <sup>3)</sup></div>
  <div class="bar"><div class="net" id="flowNetBar">순매출 <b id="flowNet"></b></div><div class="cut">할인 <b id="flowDiscount"></b> (${rate.value})</div></div>
  <p class="note">2025년 1월 1일 ~ 12월 31일, 정상 거래 · 정가 = 판매수량 × 상품단가</p>`;

const toEok = list => list.map(v => +(v / 1e8).toFixed(2));
const base = { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } } };

new Chart(document.getElementById("monthly"), {
  type: "line",
  data: { labels: DATA.monthly.labels, datasets: [{ label: "매출(억 원)", data: toEok(DATA.monthly.sales), borderColor: "#c9780f", backgroundColor: "rgba(240,180,40,0.18)", fill: true }] },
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
    chart.getDatasetMeta(0).data.forEach((bar, i) => ctx.fillText(chart.data.datasets[0].data[i].toFixed(1) + "억 · 할인 " + DATA.groupRate[DATA.category.labels[i]].toFixed(1) + "%", bar.x + 6, bar.y));
    ctx.restore();
  }
};

// 상품군마다 아이콘을 붙여 한눈에 찾게 한다
const ICONS = { "소형가전": "🔌", "침구홈": "🛏️", "신선식품": "🥬", "기초화장품": "🧴", "건강식품": "💊", "주방용품": "🍳", "생활용품": "🧻", "욕실청소": "🧽", "가공식품": "🥫", "베이커리델리": "🥐" };

const categoryChart = new Chart(document.getElementById("category"), {
  type: "bar",
  data: { labels: DATA.category.labels.map(g => `${ICONS[g]} ${g}`), datasets: [{ label: "매출(억 원)", data: toEok(DATA.category.sales), backgroundColor: "#c9780f", borderRadius: 8 }] },
  options: { ...base, indexAxis: "y", interaction: { mode: "index", axis: "y", intersect: false }, layout: { padding: { right: 120 } }, scales: { x: { display: false }, y: { grid: { display: false }, ticks: { font: { size: 13 } } } }, onHover: (e, items) => { e.native.target.style.cursor = items.length ? "pointer" : "default"; } },
  plugins: [barValues]
});

// 상품군을 고르면 그 상품군의 월별 매출과 상위 10개 상품을 보여준다
let monthlyChart, topChart;

function showGroup(group) {
  
  // 고른 막대만 진하게, 나머지는 연하게
  categoryChart.data.datasets[0].backgroundColor = DATA.category.labels.map(g => g === group ? "#c9780f" : "#f8dfa0");
  categoryChart.update();
  if (monthlyChart) monthlyChart.destroy();
  if (topChart) topChart.destroy();
  const d = DATA.detail[group];
  document.getElementById("groupMonthlyTitle").textContent = `${ICONS[group]} ${group} 월별 매출과 할인율`;
  document.getElementById("groupTopTitle").textContent = `🏆 인기 상품 TOP 10 (만 원)`;

  monthlyChart = new Chart(document.getElementById("groupMonthly"), {
    type: "bar",
    data: { labels: DATA.monthly.labels, datasets: [
      { label: "매출(만 원)", data: d.monthly.map(v => Math.round(v / 10000)), backgroundColor: "#f8dfa0", hoverBackgroundColor: "#e06a1b", borderRadius: 6, order: 2 },
      { type: "line", label: "할인율(%)", data: DATA.groupMonthlyRate[group], yAxisID: "rate", borderColor: "#3b82c4", backgroundColor: "#3b82c4", borderDash: [6, 4], borderWidth: 2, pointRadius: 3, order: 1 }
    ] },
    options: { ...base, interaction: { mode: "index", intersect: false }, plugins: { legend: { display: true, labels: { boxWidth: 24 } } }, scales: { x: { grid: { display: false } }, y: { beginAtZero: true, ticks: { callback: v => v ? v.toLocaleString() + "만" : 0 } }, rate: { position: "right", min: 0, max: 25, grid: { drawOnChartArea: false }, ticks: { callback: v => v + "%" } } } }
  });
  topChart = new Chart(document.getElementById("groupTop"), {
    type: "bar",
    data: { labels: d.top.map(p => p.name), datasets: [{ label: "매출(만 원)", data: d.top.map(p => Math.round(p.sales / 10000)), backgroundColor: "#c9780f", borderRadius: 4 }] },
    options: { ...base, indexAxis: "y" }
  });
}

categoryChart.options.onClick = (event, items) => {
  if (items.length) showGroup(DATA.category.labels[items[0].index]);
};
// 처음에는 매출 1위 상품군을 보여 준다
showGroup(DATA.category.labels[0]);

// 정가 → 할인 → 순매출 흐름 (할인 막대는 빠지는 구간만 띄워서 그린다)
const { gross, discount, net, returns } = DATA.flow;
const eok = v => (v / 1e8).toFixed(2) + "억";
document.getElementById("returnAmount").textContent = returns.sales.toLocaleString() + "원";
document.getElementById("returnRows").textContent = returns.rows.toLocaleString() + "행";
document.getElementById("flowGross").textContent = eok(gross);
document.getElementById("flowDiscount").textContent = eok(discount);
document.getElementById("flowNet").textContent = eok(net);
document.getElementById("flowNetBar").style.width = (net / gross * 100) + "%";


// 월 마감표: 월별 금액과 합계
const maxNet = Math.max(...DATA.closing.map(r => r[2]));
// 순매출 칸 뒤에 크기 막대를 깔아 월끼리 비교하기 쉽게 한다
const closingRow = (label, [g, d, n], bar = 0) => `<tr><th>${label}</th><td>${g.toLocaleString()}</td><td class="minus">-${d.toLocaleString()}</td><td class="net" style="--w:${bar}%">${n.toLocaleString()}</td></tr>`;
document.getElementById("closingBody").innerHTML = DATA.closing.map((r, i) => closingRow(DATA.monthly.labels[i], r, Math.round(r[2] / maxNet * 100))).join("");
document.getElementById("closingFoot").innerHTML = closingRow("합계", DATA.closing.reduce((sum, r) => sum.map((v, i) => v + r[i]), [0, 0, 0]));


// 월별 추이에서 달을 누르면 마감표의 같은 달을 강조한다 (다시 누르면 해제)
const monthlyLine = Chart.getChart("monthly");
let pickedMonth = -1, hoverMonth = -1;
// 누른 달(고정)과 마우스를 올린 달을 함께 강조한다
function showMonths() {
  const on = n => n === pickedMonth || n === hoverMonth;
  document.querySelectorAll("#closingBody tr").forEach((tr, n) => tr.classList.toggle("picked", on(n)));
  monthlyLine.data.datasets[0].backgroundColor = DATA.monthly.labels.map((_, n) => on(n) ? "#e06a1b" : "#f8dfa0");
  monthlyLine.update("none");
}
function pickMonth(i) {
  pickedMonth = i === pickedMonth ? -1 : i;
  showMonths();
}
function hover(i) {
  if (i === hoverMonth) return;
  hoverMonth = i;
  showMonths();
}
monthlyLine.canvas.addEventListener("mouseleave", () => hover(-1));
monthlyLine.options.interaction = { mode: "index", intersect: false };
monthlyLine.options.onClick = (event, items) => { if (items.length) pickMonth(items[0].index); };
monthlyLine.options.onHover = (event, items) => {
  event.native.target.style.cursor = items.length ? "pointer" : "default";
  hover(items.length ? items[0].index : -1);
};
monthlyLine.update();


// 할인율(할인 ÷ 정가)을 오른쪽 축의 점선으로 겹쳐 그린다
monthlyLine.data.datasets[0].label = "순매출(억 원)";
monthlyLine.data.datasets.push({ label: "할인율(%)", data: DATA.closing.map(([g, d]) => +(d / g * 100).toFixed(1)), yAxisID: "rate", borderColor: "#3b82c4", backgroundColor: "#3b82c4", borderDash: [6, 4], borderWidth: 2, pointRadius: 3, fill: false });
monthlyLine.options.scales.rate = { position: "right", min: 0, max: 25, grid: { drawOnChartArea: false }, ticks: { callback: v => v + "%" } };
monthlyLine.options.plugins = { legend: { display: true, labels: { boxWidth: 24 } } };
monthlyLine.update();


// 순매출은 흐린 막대, 할인율은 그 위의 선
Object.assign(monthlyLine.data.datasets[0], { type: "bar", backgroundColor: DATA.monthly.labels.map(() => "#f8dfa0"), borderColor: "#f8dfa0", borderWidth: 0, borderRadius: 6, order: 2 });
monthlyLine.data.datasets[1].order = 1;
monthlyLine.options.scales.x = { offset: true, grid: { display: false } };
monthlyLine.update();

// 묶음별 색: ①은 노란 계열, ②는 갈색 계열 (연한 색 = 기본, 진한 색 = 선택)
const TONE1 = { light: "#f2c14e", dark: "#b8650a" }, TONE2 = TONE1;
const paintMonths = showMonths;
showMonths = function () {
  paintMonths();
  monthlyLine.data.datasets[0].backgroundColor = DATA.monthly.labels.map((_, n) => n === pickedMonth || n === hoverMonth ? TONE1.dark : TONE1.light);
  monthlyLine.update("none");
};
showMonths();
const paintGroup = showGroup;
showGroup = function (group) {
  paintGroup(group);
  categoryChart.data.datasets[0].backgroundColor = DATA.category.labels.map(g => g === group ? TONE2.dark : TONE2.light);
  categoryChart.update();
  Object.assign(monthlyChart.data.datasets[0], { backgroundColor: TONE2.light, hoverBackgroundColor: TONE2.dark });
  monthlyChart.update();
  topChart.data.datasets[0].backgroundColor = TONE2.dark;
  topChart.update();
};
showGroup(DATA.category.labels[0]);

// 점포별·결제수단별 합계표 (위 순매출과 합계가 같아야 한다)
function fillCheck(id, rows) {
  const sum = rows.reduce((a, r) => a + r[1], 0);
  // 비중 칸 막대: 월 마감표처럼 표에서 가장 큰 값을 100%로 (합계 줄은 제외)
  const max = Math.max(...rows.map(r => r[1]));
  const heat = v => v > max ? "" : ` class="net" style="--w:${Math.round(v / max * 100)}%"`;
  const tr = (name, v) => `<tr><th>${name}</th><td>${v.toLocaleString()}</td><td${heat(v)}>${(v / sum * 100).toFixed(1)}%</td></tr>`;
  document.getElementById(id).innerHTML = rows.map(r => tr(r[0], r[1])).join("") + `<tr class="total">${tr("합계", sum).slice(4)}`;
}
fillCheck("storeBody", DATA.check.store);
fillCheck("payBody", DATA.check.pay);
