// InventoryPro — Orders page logic

var allOrders     = [];
var currentFilter = 'All';

document.addEventListener('DOMContentLoaded', async function() {
  try {
    allOrders = await fetchData('data/orders.json');
  } catch (e) {
    console.error('Orders load error:', e);
    return;
  }

  renderTable(allOrders);
  renderRestockOrders();

  // Status filter buttons
  document.querySelectorAll('.filter-btn').forEach(function(btn) {
    btn.addEventListener('click', function() {
      currentFilter = btn.dataset.status;
      document.querySelectorAll('.filter-btn').forEach(function(b) {
        b.classList.remove('active');
      });
      btn.classList.add('active');
      applyFilter();
    });
  });
});

function applyFilter() {
  var filtered = currentFilter === 'All'
    ? allOrders
    : allOrders.filter(function(o) { return o.status === currentFilter; });
  renderTable(filtered);
}

function renderRestockOrders() {
  var orders = JSON.parse(localStorage.getItem('restock_orders') || '[]');
  var section = document.getElementById('restock-orders-section');

  if (orders.length === 0) {
    section.style.display = 'none';
    return;
  }

  section.style.display = '';
  document.getElementById('restock-count').textContent =
    orders.length + ' order' + (orders.length !== 1 ? 's' : '');

  var tbody = document.getElementById('restock-orders-tbody');
  // Show most recently submitted first
  tbody.innerHTML = orders.slice().reverse().map(function(o) {
    return '<tr>' +
      '<td class="font-mono">' + o.id + '</td>' +
      '<td class="font-medium">' + o.productName + '</td>' +
      '<td>' + o.warehouse + '</td>' +
      '<td>' + o.quantity + '</td>' +
      '<td class="font-semibold">' + formatCurrency(o.totalCost) + '</td>' +
      '<td>' + formatDate(o.submittedDate) + '</td>' +
      '<td>' + formatDate(o.estimatedDelivery) + '</td>' +
      '<td>' + o.leadTimeDays + ' days</td>' +
      '<td>' + statusBadge(o.status) + '</td>' +
    '</tr>';
  }).join('');
}

function renderTable(orders) {
  var countEl = document.getElementById('orders-count');
  if (countEl) {
    countEl.textContent = orders.length + ' order' + (orders.length !== 1 ? 's' : '');
  }

  var tbody = document.getElementById('orders-tbody');

  if (orders.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state">' +
      '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/><path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/></svg>' +
      '<p>No orders for this status.</p></div></td></tr>';
    return;
  }

  tbody.innerHTML = orders.map(function(o) {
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
}
