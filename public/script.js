const $ = id => document.getElementById(id);
const form = $('employeeForm');
const pageSize = 10;
let employees = [], filtered = [], page = 1, editingId = null;
let toastTimer;

function toast(text) {
  $('toast').textContent = text;
  $('toast').classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => $('toast').classList.remove('show'), 3000);
}
async function request(path, options) {
  const response = await fetch('/employees' + path, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || 'Request failed.');
  return data;
}
async function load() {
  $('recordCount').textContent = 'Loading employees…';
  try {
    employees = await request('');
    const select = $('departmentFilter'), selected = select.value;
    select.replaceChildren(new Option('All departments', ''));
    [...new Set(employees.map(e => e.department))].sort().forEach(d => select.add(new Option(d, d)));
    select.value = [...select.options].some(o => o.value === selected) ? selected : '';
    $('totalEmployees').textContent = employees.length;
    $('totalDepartments').textContent = new Set(employees.map(e => e.department.toLowerCase())).size;
    const average = employees.reduce((sum, e) => sum + Number(e.salary), 0) / (employees.length || 1);
    $('averageSalary').textContent = average.toLocaleString('en-IN', { maximumFractionDigits: 2 });
    drawChart();
    render();
  } catch (error) {
    $('recordCount').textContent = 'Unable to load employees. ' + error.message;
    $('employeeTable').replaceChildren();
    const cell = $('employeeTable').insertRow().insertCell();
    cell.colSpan = 7;
    const retry = document.createElement('button');
    retry.textContent = 'Retry'; retry.onclick = load;
    cell.append(retry);
  }
}
function drawChart() {
  const chart = $('departmentChart');
  chart.replaceChildren();
  const counts = new Map();
  employees.forEach(e => counts.set(e.department, (counts.get(e.department) || 0) + 1));
  if (!counts.size) chart.textContent = 'No employee data yet.';
  counts.forEach((count, name) => {
    const row = document.createElement('div'); row.className = 'chart-row';
    const label = document.createElement('div'); label.textContent = name + ' — ' + count;
    const track = document.createElement('div'); track.className = 'chart-track';
    const bar = document.createElement('div'); bar.className = 'chart-bar';
    bar.style.width = (count / employees.length * 100) + '%';
    track.append(bar); row.append(label, track); chart.append(row);
  });
}
function render() {
  const search = $('searchInput').value.trim().toLowerCase();
  const dept = $('departmentFilter').value, sort = $('sortSelect').value;
  filtered = employees.filter(e => (!dept || e.department === dept) &&
    Object.values(e).some(v => String(v ?? '').toLowerCase().includes(search)));
  filtered.sort((a, b) => sort === 'id' || sort === 'salary'
    ? Number(a[sort]) - Number(b[sort]) : String(a[sort]).localeCompare(String(b[sort])));
  const pages = Math.max(1, Math.ceil(filtered.length / pageSize));
  page = Math.min(page, pages);
  $('recordCount').textContent = filtered.length + ' employees found';
  $('pageInfo').textContent = 'Page ' + page + ' of ' + pages;
  $('prevPage').disabled = page <= 1;
  $('nextPage').disabled = page >= pages;
  const tbody = $('employeeTable'); tbody.replaceChildren();
  if (!filtered.length) {
    const cell = tbody.insertRow().insertCell(); cell.colSpan = 7;
    cell.textContent = 'No employees found.'; return;
  }
  filtered.slice((page - 1) * pageSize, page * pageSize).forEach(e => {
    const row = tbody.insertRow();
    row.insertCell().textContent = e.id;
    const name = row.insertCell();
    const avatar = document.createElement('span'); avatar.className = 'employee-avatar';
    avatar.textContent = e.name.trim().split(/\s+/).slice(0, 2).map(s => s[0].toUpperCase()).join('');
    name.append(avatar, document.createTextNode(e.name));
    const badge = document.createElement('span'); badge.className = 'department-badge';
    badge.dataset.department = e.department.trim().toLowerCase(); badge.textContent = e.department;
    row.insertCell().append(badge);
    [e.role, e.salary, e.join_date].forEach(v => row.insertCell().textContent = v);
    const actions = row.insertCell();
    const edit = document.createElement('button'); edit.type = 'button'; edit.textContent = 'Edit'; edit.onclick = () => editEmployee(e);
    const del = document.createElement('button'); del.type = 'button'; del.textContent = 'Delete'; del.onclick = () => deleteEmployee(e);
    actions.append(edit, del);
  });
}
function resetForm() {
  editingId = null; form.reset();
  $('formTitle').textContent = 'Add employee';
  form.querySelector('[type=submit]').textContent = 'Add employee';
  $('cancelEdit').hidden = true;
}
function editEmployee(e) {
  editingId = e.id;
  ['name','department','role','salary','join_date'].forEach(k => form.elements[k].value = e[k] ?? '');
  $('formTitle').textContent = 'Edit employee';
  form.querySelector('[type=submit]').textContent = 'Update employee';
  $('cancelEdit').hidden = false; form.scrollIntoView({ behavior: 'smooth', block: 'center' });
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const body = Object.fromEntries(new FormData(form));
  for (const field of ['name','department','role']) {
    body[field] = body[field].trim();
    if (!body[field]) { $('formMessage').textContent = field + ' is required.'; return; }
  }
  body.salary = Number(body.salary);
  const updating = editingId !== null;
  const button = form.querySelector('[type=submit]'); button.disabled = true;
  $('formMessage').textContent = 'Saving…';
  try {
    await request(updating ? '/' + editingId : '', {
      method: updating ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body)
    });
    resetForm();
    const text = updating ? 'Employee updated.' : 'Employee added.';
    $('formMessage').textContent = text; toast(text); await load();
  } catch (error) { $('formMessage').textContent = error.message; }
  finally { button.disabled = false; }
});
$('cancelEdit').onclick = () => { resetForm(); $('formMessage').textContent = 'Edit cancelled.'; };
async function deleteEmployee(e) {
  const modal = $('deleteModal');
  $('deleteDescription').textContent = 'Delete ' + e.name + '? This cannot be undone.';
  modal.returnValue = 'cancel';
  const confirmed = await new Promise(resolve => {
    modal.addEventListener('close', () => resolve(modal.returnValue === 'delete'), { once: true });
    modal.showModal();
  });
  if (!confirmed) return;
  try {
    await request('/' + e.id, { method: 'DELETE' });
    if (editingId === e.id) resetForm();
    toast('Employee deleted.'); await load();
  } catch (error) { $('formMessage').textContent = error.message; }
}
['searchInput','sortSelect','departmentFilter'].forEach(id => $(id).addEventListener(id === 'searchInput' ? 'input' : 'change', () => { page = 1; render(); }));
$('prevPage').onclick = () => { if (page > 1) { page--; render(); } };
$('nextPage').onclick = () => { if (page * pageSize < filtered.length) { page++; render(); } };
$('exportCSV').onclick = () => {
  if (!filtered.length) { toast('No records to export.'); return; }
  const rows = [['ID','Name','Department','Role','Salary','Join date'],
    ...filtered.map(e => [e.id,e.name,e.department,e.role,e.salary,e.join_date])];
  const csv = rows.map(row => row.map(v => '"' + String(v ?? '').replace(/"/g, '""') + '"').join(',')).join('\r\n');
  const url = URL.createObjectURL(new Blob(['\uFEFF', csv], { type: 'text/csv;charset=utf-8' }));
  const a = document.createElement('a'); a.href = url; a.download = 'employees.csv'; a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};
if (localStorage.getItem('theme') === 'dark') document.body.classList.add('dark');
function updateTheme() { $('themeToggle').textContent = document.body.classList.contains('dark') ? 'Light mode' : 'Dark mode'; }
$('themeToggle').onclick = () => {
  const dark = document.body.classList.toggle('dark');
  localStorage.setItem('theme', dark ? 'dark' : 'light'); updateTheme();
};
updateTheme();
load();
