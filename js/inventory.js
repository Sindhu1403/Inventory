// InventoryPro — Inventory page logic

var allProducts = [];

document.addEventListener('DOMContentLoaded', async function() {
  try {
    allProducts = await fetchData('data/products.json');
  } catch (e) {
    console.error('Inventory load error:', e);
    return;
  }

  renderTable(allProducts);

  document.getElementById('search-input').addEventListener('input', applyFilters);
  document.getElementById('category-filter').addEventListener('change', applyFilters);
});

function applyFilters() {
  var term     = document.getElementById('search-input').value.trim().toLowerCase();
  var category = document.getElementById('category-filter').value;

  var filtered = allProducts.filter(function(p) {
    var matchSearch   = !term || p.name.toLowerCase().includes(term) || p.sku.toLowerCase().includes(term);
    var matchCategory = !category || p.category === category;
    return matchSearch && matchCategory;
  });

  renderTable(filtered);
}

function renderTable(products) {
  var countEl = document.getElementById('inventory-count');
  if (countEl) {
    countEl.textContent = products.length + ' product' + (products.length !== 1 ? 's' : '');
  }

  var tbody = document.getElementById('inventory-tbody');

  if (products.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7"><div class="empty-state">' +
      '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>' +
      '<p>No products match your search.</p></div></td></tr>';
    return;
  }

  tbody.innerHTML = products.map(function(p) {
    var isLow  = p.stock < p.reorderLevel;
    var rowCls = isLow ? 'low-stock' : '';
    var stockCell = isLow
      ? p.stock + ' <span class="low-stock-badge">&#9888; Low</span>'
      : p.stock;

    return '<tr class="' + rowCls + '">' +
      '<td class="font-mono">' + p.sku + '</td>' +
      '<td class="font-medium">' + p.name + '</td>' +
      '<td><span class="badge badge-gray">' + p.category + '</span></td>' +
      '<td class="font-semibold">' + formatCurrency(p.price) + '</td>' +
      '<td>' + stockCell + '</td>' +
      '<td>' + p.reorderLevel + '</td>' +
      '<td>' + p.warehouse + '</td>' +
    '</tr>';
  }).join('');
}
