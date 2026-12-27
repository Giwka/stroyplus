const tools = {"11": ["Бетоносмеситель Вихрь БМ-180", 600], "12": ["Перфоратор Makita HR2470", 400], "13": ["Отбойный молоток Makita HM1203C", 1000], "14": ["Генератор бензиновый Huter DY6500L", 900], "16": ["Сварка ЕРМАК 200А", 1100], "15": ["Штроборез ЗУБР ЗШ-П30-1400 ПСТК", 900], "17": ["Угловая шлифмашина Bosch GWS 750-125", 400], "20": ["Вибратор для бетона ИВ-117А", 650], "18": ["Торцовочная пила Metabo KGS 216 M", 750], "22": ["Виброплита Champion PC5431", 1250], "19": ["Строительный пылесос Karcher WD 3 P V-17/4/20", 1100], "23": ["Паяльник для труб Ресанта 1500", 350]};
const $ = s => document.querySelector(s);
const load = (k, d) => JSON.parse(localStorage.getItem(k)) || d;
const save = (k, v) => localStorage.setItem(k, JSON.stringify(v));
const id = new URLSearchParams(location.search).get('id');
const onSubmit = (s, fn) => $(s)?.addEventListener('submit', e => {
  e.preventDefault();
  fn(Object.fromEntries(new FormData(e.target)), e.target);
});

// Без входа иконка профиля и кабинет ведут на регистрацию
if (!load('logged', false)) {
  const icon = $('#profile-link');
  icon.href = icon.getAttribute('href').replace('cabinet', 'register');
  document.querySelectorAll('footer a[href$="cabinet.html"]').forEach(a => a.href = icon.href);
  if ($('.lk')) location.replace('register.html');
}

// Каталог: поиск и фильтр
function filter() {
  const q = $('#search').value.toLowerCase();
  const cat = $('[name=cat]:checked').value;
  const min = +$('#min').value, max = +$('#max').value || Infinity;
  let found = 0;
  document.querySelectorAll('.item').forEach(c => {
    const { name, price } = c.dataset;
    const show = name.toLowerCase().includes(q) && (cat === 'all' || c.dataset.cat === cat) && price >= min && price <= max;
    c.hidden = !show;
    if (show) found++;
  });
  $('#empty').hidden = found > 0;
}
$('#search')?.addEventListener('input', filter);
onSubmit('#filter', filter);

// Карточка товара (у перфоратора id=12 полное описание есть в HTML)
if ($('#pname') && tools[id]) {
  const [name, price] = tools[id];
  $('#pname').textContent = name;
  $('#pprice').textContent = price;
  $('#pimg').src = `../img/${id}.png`;
  $('#go').href = `order.html?id=${id}`;
  if (id !== '12') {
    $('#pdesc').textContent = `Сдается в аренду: ${name}.`;
    $('#pspec').textContent = 'Характеристики и комплектация уточняются при выдаче.';
  }
}

// Заявка
if ($('#order')) {
  $('#tools').append(...Object.values(tools).map(t => new Option(t[0])));
  if (tools[id]) $('[name=tool]').value = tools[id][0];
}
onSubmit('#order', (data, form) => {
  const tool = Object.entries(tools).find(([, t]) => t[0] === data.tool);
  if (!tool) return alert('Выберите инструмент из списка');
  save('orders', [...load('orders', []), { ...data, img: tool[0], price: tool[1][1] }]);
  alert('Заявка отправлена!');
  location.href = 'cabinet.html';
});

// Регистрация и вход (учебная имитация без сервера)
onSubmit('#register', data => {
  save('user', data);
  save('logged', true);
  location.href = 'cabinet.html';
});
onSubmit('#login', data => {
  const u = load('user', {});
  if (u.login === data.login && u.pass === data.pass) {
    save('logged', true);
    location.href = 'cabinet.html';
  }
  else alert('Неверный логин или пароль');
});
onSubmit('#message', (data, form) => { alert('Сообщение отправлено!'); form.reset(); });

// Личный кабинет
document.querySelectorAll('[data-tab]').forEach(b => b.onclick = () =>
  document.querySelectorAll('.tab').forEach((t, i) => t.hidden = i != b.dataset.tab));
if ($('#orders')) {
  load('orders', []).forEach(o => {
    const el = $('#tpl').content.firstElementChild.cloneNode(true);
    el.querySelector('img').src = `../img/${o.img}.png`;
    el.querySelector('h3').textContent = o.tool;
    const p = el.querySelectorAll('p');
    p[0].textContent = `на ${o.days} дн. от ${o.price} рублей в сутки`;
    p[1].textContent = 'Дата начала: ' + o.date.split('-').reverse().join('.');
    el.querySelector('em').textContent = `Итог: ${o.days * o.price} ₽`;
    $('#orders').append(el);
  });
  $('#none').hidden = load('orders', []).length > 0;
  $('#logout').onclick = () => { localStorage.removeItem('logged'); location.href = '../index.html'; };
  const u = load('user', {});
  $('[name=fio]').value = u.fio || '';
  $('[name=phone]').value = u.phone || '';
  onSubmit('#profile', data => { save('user', { ...u, ...data }); alert('Сохранено'); });
}
