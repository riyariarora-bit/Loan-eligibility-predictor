const form = document.getElementById("eligibilityForm");
const resetButton = document.getElementById("resetButton");
const gaugeFill = document.getElementById("gaugeFill");
const scoreValue = document.getElementById("scoreValue");
const resultStatus = document.getElementById("resultStatus");
const dtiValue = document.getElementById("dtiValue");
const dtiLabel = document.getElementById("dtiLabel");
const paymentValue = document.getElementById("paymentValue");
const recommendedValue = document.getElementById("recommendedValue");
const recentTable = document.getElementById("recentTable");

const currency = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "USD",
  maximumFractionDigits: 0
});

function calculate() {
  const income = Math.max(Number(document.getElementById("income").value) || 0, 1);
  const score = Math.max(300, Math.min(850, Number(document.getElementById("creditScore").value) || 300));
  const loan = Math.max(Number(document.getElementById("loanAmount").value) || 0, 0);
  const term = Number(document.getElementById("loanTerm").value);
  const debt = Math.max(Number(document.getElementById("monthlyDebt").value) || 0, 0);
  const employment = document.getElementById("employment").value;

  const annualRate = 0.065;
  const monthlyRate = annualRate / 12;
  const months = term * 12;
  const payment = loan > 0
    ? loan * (monthlyRate * Math.pow(1 + monthlyRate, months)) / (Math.pow(1 + monthlyRate, months) - 1)
    : 0;
  const grossMonthly = income / 12;
  const dti = grossMonthly > 0 ? ((debt + payment) / grossMonthly) * 100 : 100;

  let scoreEstimate = 24;
  scoreEstimate += Math.max(0, (score - 500) / 350) * 38;
  scoreEstimate += dti <= 28 ? 24 : dti <= 36 ? 16 : dti <= 43 ? 7 : -8;
  scoreEstimate += employment === "employed" ? 14 : employment === "self" ? 10 : employment === "part" ? 6 : 2;
  scoreEstimate = Math.max(15, Math.min(96, Math.round(scoreEstimate)));

  const eligible = scoreEstimate >= 68 && dti <= 43;
  const review = scoreEstimate >= 48 && dti <= 50;

  scoreValue.textContent = scoreEstimate;
  gaugeFill.style.transform = `rotate(${-15 + (scoreEstimate / 100) * 195}deg)`;

  if (eligible) {
    resultStatus.innerHTML = '<span class="status-icon">✓</span><div><strong>Likely eligible</strong><small>Strong approval outlook</small></div>';
  } else if (review) {
    resultStatus.style.background = "#fbf5e9";
    resultStatus.innerHTML = '<span class="status-icon" style="background:#c58a38">!</span><div><strong style="color:#966a27">Manual review</strong><small>Moderate approval outlook</small></div>';
  } else {
    resultStatus.style.background = "#fbeeee";
    resultStatus.innerHTML = '<span class="status-icon" style="background:#c95f5f">×</span><div><strong style="color:#9a4e4e">Needs improvement</strong><small>Low approval outlook</small></div>';
  }
  if (eligible) resultStatus.style.background = "#eef8f3";

  dtiValue.textContent = dti.toFixed(1) + "%";
  dtiLabel.textContent = dti <= 28 ? "Excellent" : dti <= 36 ? "Good" : dti <= 43 ? "Fair" : "High";
  dtiLabel.className = dti <= 36 ? "good" : "";
  paymentValue.textContent = currency.format(payment);

  const recommended = Math.max(0, Math.round(((grossMonthly * 0.28 - debt) * 12 * 4.5) / 5000) * 5000);
  recommendedValue.textContent = loan > 0 ? currency.format(Math.min(recommended || loan, loan)) : "$0";

  return { income, score, loan, dti, scoreEstimate, eligible };
}

form.addEventListener("submit", (event) => {
  event.preventDefault();
  const result = calculate();
  const applicantNames = ["Alex Morgan", "Taylor Brooks", "Jordan Diaz"];
  const name = applicantNames[Math.floor(Math.random() * applicantNames.length)];
  const initials = name.split(" ").map(part => part[0]).join("");
  const status = result.eligible ? "Eligible" : result.scoreEstimate >= 48 ? "Review" : "Review";
  const statusClass = result.eligible ? "approved" : "review";
  const row = document.createElement("tr");
  row.innerHTML = `<td><div class="applicant"><span>${initials}</span><strong>${name}</strong></div></td><td>${currency.format(result.loan)}</td><td>${result.score}</td><td><span class="table-status ${statusClass}">${status}</span></td><td>Dec 09, 2026</td>`;
  recentTable.prepend(row);
  if (recentTable.children.length > 3) recentTable.lastElementChild.remove();
});

resetButton.addEventListener("click", () => {
  document.getElementById("income").value = "85000";
  document.getElementById("creditScore").value = "720";
  document.getElementById("loanAmount").value = "240000";
  document.getElementById("loanTerm").value = "30";
  document.getElementById("employment").value = "employed";
  document.getElementById("monthlyDebt").value = "650";
  calculate();
});

document.getElementByAll = document.getElementByAll;
calculate();
