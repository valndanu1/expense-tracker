const list = document.getElementById('list');
const totalEl = document.getElementById('total');
const categorySelect = document.getElementById('category');

async function loadCategories() {
  const res = await fetch('/api/categories');
  const cats = await res.json();
  categorySelect.innerHTML = '';
  cats.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = c.name;
    categorySelect.appendChild(opt);
  });
}

async function loadExpenses() {
  const res = await fetch('/api/expenses');
  const expenses = await res.json();
  list.innerHTML = '';
  let total = 0;

  expenses.forEach(e => {
    total += Number(e.amount);

    const li = document.createElement('li');

    const info = document.createElement('div');
    info.innerHTML = '<strong></strong><br><small></small>';
    info.querySelector('strong').textContent = e.title + ' - KES ' + Number(e.amount).toFixed(2);
    info.querySelector('small').textContent = e.category;

    const del = document.createElement('button');
    del.textContent = 'Delete';
    del.onclick = async () => {
      await fetch('/api/expenses/' + e.id, { method: 'DELETE' });
      loadExpenses();
    };

    li.append(info, del);
    list.appendChild(li);
  });

  totalEl.textContent = total.toFixed(2);
}

document.getElementById('addBtn').onclick = async () => {
  const title = document.getElementById('title').value.trim();
  const amount = document.getElementById('amount').value;
  const category_id = categorySelect.value;
  if (!title || !amount) return alert('Enter what you spent on and the amount');

  await fetch('/api/expenses', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ title, amount, category_id })
  });

  document.getElementById('title').value = '';
  document.getElementById('amount').value = '';
  loadExpenses();
};

loadCategories();
loadExpenses();