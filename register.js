const SUPABASE_URL = 'https://sfpgjkqczjfcekqopylw.supabase.co';
const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmcGdqa3FjempmY2VrcW9weWx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzMjQxNzEsImV4cCI6MjA3NDkwMDE3MX0.d1Hh24ZXSv8Dnl-sOSBdDK8oVGXnwe3H2AP80m-BCEI';
const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

const registerForm = document.getElementById('register-form');
const registerSuccess = document.getElementById('register-success');
const registerError = document.getElementById('register-error');
const goLogin = document.getElementById('go-login');

goLogin.onclick = function() {
  window.location.href = 'login.html';
};

registerForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  registerSuccess.classList.add('hidden');
  registerError.classList.add('hidden');
  const email = document.getElementById('reg-email').value;
  const password = document.getElementById('reg-password').value;
  const { error } = await supabase.auth.signUp({ email, password });
  if (error) {
    registerError.textContent = 'Error al registrar: ' + error.message;
    registerError.classList.remove('hidden');
    return;
  }
  registerSuccess.classList.remove('hidden');
});
