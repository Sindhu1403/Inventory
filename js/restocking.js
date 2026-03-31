// InventoryPro — Restocking page logic

var allProducts = [];
var budget = 5000;

// Delivery lead time (days) by warehouse
var LEAD_TIMES = { 'San Francisco': 3, 'Tokyo': 7, 'London': 5 };

document.addEventListener('DOMContentLoaded', async function() {
  try {
    allProducts = await fetchData('data/products.json');
  } catch (e) {
    console.error('Restocking load error:', e);
    return;
  }

  var slider = document.getElementById('budget-slider');
  updateSliderFill(slider);
  renderBudgetSummary();
  renderRecommendations();

  slider.addEventListener('input', function() {
    budget = Number(this.value);
    document.getElementById('budget-display').textContent = formatCurrency(budget);
    updateSliderFill(this);
    renderBudgetSummary();
    renderRecommendations();
  });

  document.getElementById('place-order-btn').addEventListener('click', placeOrder);
});

// Updates the CSS custom property that drives the slider's filled track color
function updateSliderFill(slider) {
  var pct = ((slider.value - slider.min) / (slider.max - slider.min)) * 100;
  slider.style.setProperty('--pct', pct + '%');
}

// Returns low-stock products sorted by deficit (largest first), with restock metadata attached
function getLowStockItems() {
  return allProducts
    .filter(function(p) { return p.stock < p.reorderLevel; })
    .map(function(p) {
      var deficit = p.reorderLevel - p.stock;
      return {
        id: p.id, sku: p.sku, name: p.name,
        warehouse: p.warehouse, price: p.price,
        stock: p.stock, reorderLevel: p.reorderLevel,
        deficit: deficit,
        qtyToOrder: deficit,                  // bring stock exactly up to reorder level
        estimatedCost: deficit * p.price
      };
    })
    .sort(function(a, b) { return b.deficit - a.deficit; });
}

// Greedy selection: mark items as withinBudget in priority order until budget exhausted
function applyBudget(items) {
  var remaining = budget;
  return items.map(function(item) {
    if (remaining >= item.estimatedCost) {
      remaining -= item.estimatedCost;
      return Object.assign({}, item, { withinBudget: true });
    }
    return Object.assign({}, item, { withinBudget: false });
  });
}

function renderBudgetSummary() {
  var items = applyBudget(getLowStockItems());
  var selected = items.filter(function(i) { return i.withinBudget; });
  var totalCost = selected.reduce(function(s, i) { return s + i.estimatedCost; }, 0);

  document.getElementById('summary-items').textContent = selected.length;
  document.getElementById('summary-total').textContent = formatCurrency(totalCost);
  document.getElementById('summary-remaining').textContent = formatCurrency(budget - totalCost);

  document.getElementById('place-order-btn').disabled = selected.length === 0;
}

function renderRecommendations() {
  var items = applyBudget(getLowStockItems());
  var tbody = document.getElementById('restock-tbody');

  if (items.length === 0) {
    tbody.innerHTML = '<tr><td colspan="11"><div class="empty-state">' +
      '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></svg>' +
      '<p>All products are above their reorder levels. No restocking needed.</p></div></td></tr>';
    return;
  }

  tbody.innerHTML = items.map(function(item, i) {
    var rowCls = item.withinBudget ? 'restock-row-selected' : 'restock-row-skipped';
    var leadDays = LEAD_TIMES[item.warehouse] || 5;
    var budgeBadge = item.withinBudget
      ? '<span class="badge badge-green">In Budget</span>'
      : '<span class="badge badge-gray">Over Budget</span>';

    return '<tr class="' + rowCls + '">' +
      '<td><span class="rank-cell">' + (i + 1) + '</span></td>' +
      '<td class="font-mono">' + item.sku + '</td>' +
      '<td class="font-medium">' + item.name + '</td>' +
      '<td>' + item.warehouse + '</td>' +
      '<td>' + item.stock + '</td>' +
      '<td>' + item.reorderLevel + '</td>' +
      '<td><strong style="color:#dc2626">+' + item.qtyToOrder + '</strong></td>' +
      '<td>' + formatCurrency(item.price) + '</td>' +
      '<td class="font-semibold">' + formatCurrency(item.estimatedCost) + '</td>' +
      '<td>' + leadDays + ' days</td>' +
      '<td>' + budgeBadge + '</td>' +
    '</tr>';
  }).join('');
}

function placeOrder() {
  var selected = applyBudget(getLowStockItems()).filter(function(i) { return i.withinBudget; });
  if (selected.length === 0) return;

  var existing = JSON.parse(localStorage.getItem('restock_orders') || '[]');
  var nextNum = existing.length + 1;
  var today = new Date().toISOString().split('T')[0];

  var newOrders = selected.map(function(item, idx) {
    var leadDays = LEAD_TIMES[item.warehouse] || 5;
    var delivery = new Date();
    delivery.setDate(delivery.getDate() + leadDays);
    return {
      id: 'RST-' + String(nextNum + idx).padStart(3, '0'),
      productId: item.id,
      productName: item.name,
      sku: item.sku,
      warehouse: item.warehouse,
      quantity: item.qtyToOrder,
      unitPrice: item.price,
      totalCost: item.estimatedCost,
      submittedDate: today,
      leadTimeDays: leadDays,
      estimatedDelivery: delivery.toISOString().split('T')[0],
      status: 'Pending'
    };
  });

  localStorage.setItem('restock_orders', JSON.stringify(existing.concat(newOrders)));

  showToast('Order placed! ' + newOrders.length + ' item' + (newOrders.length !== 1 ? 's' : '') + ' submitted. Check the Orders tab for details.');
}

function showToast(message) {
  var toast = document.getElementById('toast');
  toast.textContent = message;
  toast.classList.add('toast-visible');
  setTimeout(function() { toast.classList.remove('toast-visible'); }, 4000);
}
