// Lógica da página de login

// Inicializar abas imediatamente (não depende do Supabase)
function initTabs() {
  const tabButtons = document.querySelectorAll('.tab-btn');
  const loginForm = document.getElementById('loginForm');
  const signupForm = document.getElementById('signupForm');

  if (!tabButtons.length || !loginForm || !signupForm) {
    // Tentar novamente após um breve delay
    setTimeout(initTabs, 100);
    return;
  }

  tabButtons.forEach(btn => {
    // Remover listeners anteriores se houver
    const newBtn = btn.cloneNode(true);
    btn.parentNode.replaceChild(newBtn, btn);
    
    newBtn.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopPropagation();
      const tab = newBtn.dataset.tab;
      
      // Atualizar botões
      document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
      newBtn.classList.add('active');
      
      // Atualizar formulários
      if (tab === 'login') {
        loginForm.classList.add('active');
        signupForm.classList.remove('active');
      } else if (tab === 'signup') {
        loginForm.classList.remove('active');
        signupForm.classList.add('active');
      }
    });
  });
}

// Função para inicializar a página (parte que depende do Supabase)
async function initLoginPage() {
  // Verificar se já está logado (apenas se o Supabase estiver disponível)
  try {
    if (typeof verificarAutenticacao === 'function') {
      const estaLogado = await verificarAutenticacao();
      if (estaLogado) {
        window.location.href = 'index.html';
        return;
      }
    }
  } catch (error) {
    console.warn('Não foi possível verificar autenticação:', error);
  }

  // Formulário de Login
  const loginFormEl = document.getElementById('loginForm');
  if (loginFormEl) {
    loginFormEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value.trim();
    const senha = document.getElementById('loginPassword').value;
    const loginBtn = document.getElementById('loginBtn');
    const loginError = document.getElementById('loginError');
    
    // Desabilitar botão e mostrar loading
    loginBtn.disabled = true;
    loginBtn.querySelector('.btn-text').style.display = 'none';
    loginBtn.querySelector('.btn-loader').style.display = 'inline';
    loginError.style.display = 'none';
    
    const resultado = await fazerLogin(email, senha);
    
    if (resultado.success) {
      // Redirecionar para página principal
      window.location.href = 'index.html';
    } else {
      // Mostrar erro
      let errorHtml = resultado.error || 'Erro ao fazer login. Verifique suas credenciais.';
      
      // Se precisar de confirmação, adicionar botão para reenviar email
      if (resultado.needsConfirmation) {
        errorHtml += '<br/><br/><button type="button" id="resendEmailBtn" class="btn-resend" style="margin-top: 8px; padding: 8px 16px; background: rgba(52, 152, 219, 0.2); border: 1px solid rgba(52, 152, 219, 0.4); border-radius: 6px; color: #3498db; cursor: pointer; font-size: 0.85rem;">Reenviar email de confirmação</button>';
      }
      
      loginError.innerHTML = errorHtml;
      loginError.style.display = 'block';
      
      // Adicionar listener para botão de reenviar email
      if (resultado.needsConfirmation) {
        const resendBtn = document.getElementById('resendEmailBtn');
        if (resendBtn) {
          resendBtn.addEventListener('click', async () => {
            resendBtn.disabled = true;
            resendBtn.textContent = 'Enviando...';
            
            const resendResult = await reenviarEmailConfirmacao(resultado.email);
            
            if (resendResult.success) {
              loginError.innerHTML = '<span style="color: #2ecc71;">✓ ' + resendResult.message + ' Verifique sua caixa de entrada.</span>';
            } else {
              loginError.innerHTML = '<span style="color: #e74c3c;">Erro: ' + resendResult.error + '</span>';
            }
            
            resendBtn.disabled = false;
            resendBtn.textContent = 'Reenviar email de confirmação';
          });
        }
      }
      
      // Reabilitar botão
      loginBtn.disabled = false;
      loginBtn.querySelector('.btn-text').style.display = 'inline';
      loginBtn.querySelector('.btn-loader').style.display = 'none';
    }
    });
  }

  // Formulário de Cadastro
  const signupFormEl = document.getElementById('signupForm');
  if (signupFormEl) {
    signupFormEl.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const nome = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const senha = document.getElementById('signupPassword').value;
    const signupBtn = document.getElementById('signupBtn');
    const signupError = document.getElementById('signupError');
    const signupSuccess = document.getElementById('signupSuccess');
    
    // Validações
    if (senha.length < 6) {
      signupError.textContent = 'A senha deve ter no mínimo 6 caracteres.';
      signupError.style.display = 'block';
      return;
    }
    
    // Desabilitar botão e mostrar loading
    signupBtn.disabled = true;
    signupBtn.querySelector('.btn-text').style.display = 'none';
    signupBtn.querySelector('.btn-loader').style.display = 'inline';
    signupError.style.display = 'none';
    signupSuccess.style.display = 'none';
    
    const resultado = await criarConta(email, senha, nome);
    
    if (resultado.success) {
      // Verificar se o email precisa ser confirmado
      if (resultado.needsConfirmation) {
        signupSuccess.innerHTML = 'Conta criada! <strong>Verifique seu email</strong> e clique no link de confirmação para fazer login.<br/><br/>Não recebeu o email? <button type="button" id="resendSignupEmailBtn" class="btn-resend" style="background: transparent; border: none; color: #3498db; text-decoration: underline; cursor: pointer; font-size: 0.9rem;">Clique aqui para reenviar</button>';
        signupSuccess.style.display = 'block';
        
        // Listener para reenviar email
        setTimeout(() => {
          const resendBtn = document.getElementById('resendSignupEmailBtn');
          if (resendBtn) {
            resendBtn.addEventListener('click', async () => {
              resendBtn.disabled = true;
              resendBtn.textContent = 'Enviando...';
              
              const resendResult = await reenviarEmailConfirmacao(email);
              
              if (resendResult.success) {
                signupSuccess.innerHTML = '<span style="color: #2ecc71;">✓ ' + resendResult.message + '</span>';
              } else {
                signupError.textContent = 'Erro: ' + resendResult.error;
                signupError.style.display = 'block';
              }
            });
          }
        }, 100);
      } else {
        // Email não precisa de confirmação, redirecionar
        signupSuccess.textContent = 'Conta criada com sucesso! Redirecionando...';
        signupSuccess.style.display = 'block';
        
        setTimeout(() => {
          window.location.href = 'index.html';
        }, 1500);
      }
    } else {
      // Mostrar erro
      signupError.textContent = resultado.error || 'Erro ao criar conta. Tente novamente.';
      signupError.style.display = 'block';
      
      // Reabilitar botão
      signupBtn.disabled = false;
      signupBtn.querySelector('.btn-text').style.display = 'inline';
      signupBtn.querySelector('.btn-loader').style.display = 'none';
    }
    });
  }
}

// Inicializar abas imediatamente (não precisa esperar Supabase)
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initTabs);
} else {
  initTabs();
}

// Inicializar parte que depende do Supabase
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initLoginPage);
} else {
  // DOM já está pronto, inicializar imediatamente
  initLoginPage();
}

