
document.querySelectorAll('.needs-validation').forEach(function (form) {
  form.addEventListener('submit', function (event) {
    event.preventDefault();

    if (event.submitter && event.submitter.hasAttribute('formnovalidate')) {
      form.classList.remove('was-validated');
      return;
    }

    form.classList.add('was-validated');
    var firstInvalid = form.querySelector(':invalid');
    if (firstInvalid) {
      firstInvalid.focus();
    }
  });
});

document.querySelectorAll('[data-match]').forEach(function (input) {
  var other = document.getElementById(input.dataset.match);
  function check() {
    input.setCustomValidity(input.value === other.value ? '' : 'Las contraseñas no coinciden.');
  }

  input.addEventListener('input', check);
  other.addEventListener('input', check);
});

document.querySelectorAll('[data-toggle-password]').forEach(function (button) {
  var input = document.getElementById(button.dataset.togglePassword);

  button.addEventListener('click', function () {
    var show = input.type === 'password';
    input.type = show ? 'text' : 'password';
    button.textContent = show ? 'Ocultar' : 'Mostrar';
  });
});

document.querySelectorAll('[data-preview]').forEach(function (input) {
  var target = document.getElementById(input.dataset.preview);

  input.addEventListener('input', function () {
    target.textContent = input.value.trim() || target.dataset.empty;
  });
});

document.querySelectorAll('[data-count]').forEach(function (input) {
  var counter = document.getElementById(input.dataset.count);

  input.addEventListener('input', function () {
    counter.textContent = input.value.length;
  });
});

document.querySelectorAll('[data-check]').forEach(function (input) {
  var item = document.getElementById(input.dataset.check);

  function check() {
    item.classList.toggle('done', input.checkValidity());
  }

  input.addEventListener('input', check);
  check();
});

document.querySelectorAll('[data-slug]').forEach(function (input) {
  var target = document.getElementById(input.dataset.slug);

  input.addEventListener('input', function () {
    var slug = input.value
      .toLowerCase()
      .normalize('NFD')
      .replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    target.textContent = slug || target.dataset.empty;
  });
});

document.querySelectorAll('[data-photo]').forEach(function (input) {
  var target = document.getElementById(input.dataset.photo);

  input.addEventListener('change', function () {
    if (input.files.length > 0) {
      target.style.backgroundImage = 'url(' + URL.createObjectURL(input.files[0]) + ')';
      target.textContent = '';
    }
  });
});
