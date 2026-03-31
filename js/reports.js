// InventoryPro — Reports page logic
// NOTE: This file contains intentional bugs for debugging practice.

var allOrders   = [];
var allProducts = [];

document.addEventListener('DOMContentLoaded', async function() {
  try {
    var results = await Promise.all([
      fetchData('data/orders.json'),
      fetchData('data/products.json')
    ]);
    allOrders   = results[0];
    allProducts = results[1];
  } catch (e) {
    console.error('Reports load error:', e);
    return;
  }

  renderReports();

  // BUG 2: Filter controls are wired up but the handlers are empty — they appear
  // functional but do nothing when the user changes them.
  document.getElementById('year-filter').addEventListener('change', function() {
    // TODO: implement year filtering
  });

  document.getElementById('status-filter-report').addEventListener('change', function() {
    // TODO: implement status filtering
  });
});

function renderReports() {
  console.log("reports debug: rendering"); // BUG 1 — spams console on every render call

  renderSummaryStats();
  renderMonthlyTable();
  renderTopProducts();
}

function renderSummaryStats() {
  console.log("reports debug: rendering"); // BUG 1 — repeated spam

  var totalRevenue = allOrders.reduce(function(s, o) { return s + o.total; }, 0);
  var totalOrders  = allOrders.length;

  // BUG 3: dividing by allProducts.length (number of products = 18) instead of
  // allOrders.length (number of orders = 28), producing a wildly incorrect average.
  var avgOrderValue = totalRevenue / allProducts.length;

  document.getElementById('stat-total-revenue').textContent = formatCurrency(totalRevenue);
  document.getElementById('stat-total-orders').textContent  = totalOrders;
  document.getElementById('stat-avg-order').textContent     = formatCurrency(avgOrderValue);
}

function renderMonthlyTable() {
  console.log("reports debug: rendering"); // BUG 1 — repeated spam

  var monthly = {};
  allOrders.forEach(function(o) {
    var d   = new Date(o.orderDate + 'T00:00:00');
    var key = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
    if (!monthly[key]) monthly[key] = { orders: 0, revenue: 0 };
    monthly[key].orders++;
    monthly[key].revenue += o.total;
  });

  var keys  = Object.keys(monthly).sort();
  var tbody = document.getElementById('monthly-tbody');

  tbody.innerHTML = keys.map(function(key) {
    var parts     = key.split('-');
    var monthName = new Date(parts[0], parts[1] - 1, 1)
      .toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
    var d = monthly[key];
    return '<tr>' +
      '<td class="font-medium">' + monthName + '</td>' +
      '<td>' + d.orders + '</td>' +
      '<td class="font-semibold">' + formatCurrency(d.revenue) + '</td>' +
      '<td>' + formatCurrency(d.revenue / d.orders) + '</td>' +
    '</tr>';
  }).join('');
}

function renderTopProducts() {
  console.log("reports debug: rendering"); // BUG 1 — repeated spam

  var byProduct = {};
  allOrders.forEach(function(o) {
    if (!byProduct[o.productId]) {
      byProduct[o.productId] = { name: o.productName, revenue: 0, orders: 0 };
    }
    byProduct[o.productId].revenue += o.total;
    byProduct[o.productId].orders++;
  });

  var top5 = Object.values(byProduct)
    .sort(function(a, b) { return b.revenue - a.revenue; })
    .slice(0, 5);

  var rankClasses = ['gold', 'silver', 'bronze', '', ''];
  var tbody = document.getElementById('top-products-tbody');

  tbody.innerHTML = top5.map(function(p, i) {
    return '<tr>' +
      '<td><span class="rank-cell ' + (rankClasses[i] || '') + '">' + (i + 1) + '</span></td>' +
      '<td class="font-medium">' + p.name + '</td>' +
      '<td>' + p.orders + '</td>' +
      '<td class="font-semibold">' + formatCurrency(p.revenue) + '</td>' +
    '</tr>';
  }).join('');
}
