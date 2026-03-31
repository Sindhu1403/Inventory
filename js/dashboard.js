// InventoryPro — Dashboard page logic

document.addEventListener('DOMContentLoaded', async function() {
  var products, orders;
  try {
    var results = await Promise.all([
      fetchData('data/products.json'),
      fetchData('data/orders.json')
    ]);
    products = results[0];
    orders   = results[1];
  } catch (e) {
    console.error('Dashboard load error:', e);
    return;
  }

  // ── KPI Cards ───────────────────────────────────────────
  var totalRevenue  = orders.reduce(function(s, o) { return s + o.total; }, 0);
  var lowStockCount = products.filter(function(p) { return p.stock < p.reorderLevel; }).length;

  document.getElementById('kpi-products').textContent  = products.length;
  document.getElementById('kpi-orders').textContent    = orders.length;
  document.getElementById('kpi-revenue').textContent   = formatCurrency(totalRevenue);
  document.getElementById('kpi-lowstock').textContent  = lowStockCount;

  // ── Order Status Summary ─────────────────────────────────
  var counts = { Pending: 0, Shipped: 0, Delivered: 0, Cancelled: 0 };
  orders.forEach(function(o) { if (counts[o.status] !== undefined) counts[o.status]++; });

  document.getElementById('count-pending').textContent   = counts.Pending;
  document.getElementById('count-shipped').textContent   = counts.Shipped;
  document.getElementById('count-delivered').textContent = counts.Delivered;
  document.getElementById('count-cancelled').textContent = counts.Cancelled;

  // ── Warehouse Summary ────────────────────────────────────
  var warehouses = {};
  products.forEach(function(p) {
    if (!warehouses[p.warehouse]) warehouses[p.warehouse] = { products: 0, totalStock: 0 };
    warehouses[p.warehouse].products++;
    warehouses[p.warehouse].totalStock += p.stock;
  });

  var warehouseEl = document.getElementById('warehouse-summary');
  warehouseEl.innerHTML = Object.keys(warehouses).map(function(name) {
    var w = warehouses[name];
    return '<div class="warehouse-item">' +
      '<div>' +
        '<div class="warehouse-name">' + name + '</div>' +
        '<div class="warehouse-meta">' + w.products + ' SKUs &middot; ' + w.totalStock + ' units</div>' +
      '</div>' +
      '<span class="warehouse-badge">' + w.products + ' products</span>' +
    '</div>';
  }).join('');

  // ── Recent Orders (last 10 by date) ─────────────────────
  var recent = orders.slice().sort(function(a, b) {
    return new Date(b.orderDate) - new Date(a.orderDate);
  }).slice(0, 10);

  var tbody = document.getElementById('recent-orders-tbody');
  tbody.innerHTML = recent.map(function(o) {
    return '<tr>' +
      '<td class="font-mono">' + o.id + '</td>' +
      '<td class="font-medium">' + o.customerName + '</td>' +
      '<td>' + o.productName + '</td>' +
      '<td>' + o.quantity + '</td>' +
      '<td>' + formatDate(o.orderDate) + '</td>' +
      '<td class="font-semibold">' + formatCurrency(o.total) + '</td>' +
      '<td>' + statusBadge(o.status) + '</td>' +
    '</tr>';
  }).join('');
});
