
document.querySelectorAll('.needs-validation').forEach(function (form) {
  form.addEventListener('submit', function (event) {
    event.preventDefault();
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
