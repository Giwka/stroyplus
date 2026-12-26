
const params = new URLSearchParams(window.location.search);
const itemFromPage = params.get('item');

const productPage = document.querySelector('.product-page');
if (productPage && itemFromPage) {
  const price = params.get('price');
  const image = params.get('image');
  const title = document.querySelector('.product-summary h1');
  const photo = document.querySelector('.product-photo');
  const priceText = document.querySelector('.product-price');
  const requestButton = document.querySelector('.product-summary .orange-button');
  const description = document.querySelector('.product-description');
  const features = document.querySelector('.product-features');

  title.textContent = itemFromPage;
  document.title = itemFromPage + ' — СтройПлюс';
  if (price) {
    priceText.textContent = 'Аренда от ' + price + ' рублей в сутки';
  }
  if (image) {
    photo.src = 'images/' + image;
    photo.alt = itemFromPage;
  }
  requestButton.href = 'request.html?tool=' + encodeURIComponent(itemFromPage);

  if (itemFromPage !== 'Перфоратор') {
    description.hidden = true;
    features.hidden = true;
  }
}

const form = document.getElementById('requestForm');
if (form) {
  const toolFromPage = params.get('tool');
  const toolInput = document.getElementById('tool');

  if (toolFromPage && toolInput) {
    toolInput.value = toolFromPage;
  }

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    const result = document.getElementById('formResult');
    result.textContent = 'Заявка заполнена! Это демонстрационная версия сайта: данные никуда не отправлены.';
    form.reset();
    if (toolFromPage && toolInput) {
      toolInput.value = toolFromPage;
    }
  });
}
