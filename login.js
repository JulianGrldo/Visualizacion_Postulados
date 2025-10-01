document.addEventListener('DOMContentLoaded', function() {
  const SUPABASE_URL = 'https://sfpgjkqczjfcekqopylw.supabase.co';
  const SUPABASE_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InNmcGdqa3FjempmY2VrcW9weWx3Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTkzMjQxNzEsImV4cCI6MjA3NDkwMDE3MX0.d1Hh24ZXSv8Dnl-sOSBdDK8oVGXnwe3H2AP80m-BCEI';
  const supabase = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY);

  const loginForm = document.getElementById('login-form');
  const loginError = document.getElementById('login-error');

  loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    loginError.classList.add('hidden');
    const email = document.getElementById('email').value;
    const password = document.getElementById('password').value;
    const { error, data } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      loginError.textContent = 'Error al iniciar sesión: ' + error.message;
      loginError.classList.remove('hidden');
      return;
    }
    window.location.href = './index.html';
  });

  // Si el usuario ya está autenticado, redirige automáticamente
  supabase.auth.getUser().then(({ data }) => {
    if (data.user) {
      window.location.href = './index.html';
    }
  });
});
