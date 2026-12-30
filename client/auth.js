// Authentication runs independently from the 3D game module.
(() => {
  const byId = (id) => document.getElementById(id);
  const status = (message) => { const el = byId('authStatus'); if (el) el.textContent = message; };
  let busy = false;
  async function submit(mode, event) {
    event.preventDefault();
    event.stopImmediatePropagation();
    if (busy) return;
    const email = (byId('authEmail')?.value || '').trim();
    const password = byId('authPassword')?.value || '';
    const name = (byId('authName')?.value || '').trim();
    if (mode === 'register' && name.length < 3) return status('Escolha um nick com pelo menos 3 caracteres.');
    if (!email || !password) return status('Preencha e-mail e senha.');
    if (password.length < 8) return status('A senha precisa ter pelo menos 8 caracteres.');
    busy = true;
    const buttons = [byId('loginBtn'), byId('registerBtn')].filter(Boolean);
    buttons.forEach(b => { b.disabled = true; });
    status(mode === 'register' ? 'Criando sua conta...' : 'Verificando seus dados...');
    try {
      const response = await fetch(location.origin + (mode === 'register' ? '/api/register' : '/api/login'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password, name })
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(data.error || 'Não foi possível concluir. Tente novamente.');
      if (!data.token || !data.user) throw new Error('O servidor retornou uma resposta incompleta.');
      sessionStorage.setItem('mrlAuthToken', data.token);
      status('Acesso confirmado! Carregando o jogo...');
      location.reload();
    } catch (error) {
      status(error.message || 'Falha de conexão. Verifique sua internet e tente novamente.');
      busy = false;
      buttons.forEach(b => { b.disabled = false; });
    }
  }
  byId('loginBtn')?.addEventListener('click', e => submit('login', e), true);
  byId('registerBtn')?.addEventListener('click', e => submit('register', e), true);
})();