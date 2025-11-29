// Sistema de autenticação com Supabase

// Obter cliente Supabase
function getSupabaseClient() {
  if (window.supabaseClient) {
    return window.supabaseClient;
  }
  // Fallback: tentar criar se ainda não foi criado
  if (typeof supabase !== 'undefined' && supabase.createClient) {
    const SUPABASE_URL = 'https://uwvxsmbrxoqcbbowahos.supabase.co';
    const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InV3dnhzbWJyeG9xY2Jib3dhaG9zIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NjQ0MTYzMjEsImV4cCI6MjA3OTk5MjMyMX0.cs-v73WNz8TKgAaiifmfHWGRlsswG456fgofynyEHEE';
    window.supabaseClient = supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);
    return window.supabaseClient;
  }
  throw new Error('Cliente Supabase não está disponível. Verifique se o script foi carregado corretamente.');
}

// Verificar se o usuário está autenticado
async function verificarAutenticacao() {
  try {
    const client = getSupabaseClient();
    const { data: { session }, error } = await client.auth.getSession();
    if (error) throw error;
    return session !== null;
  } catch (error) {
    console.error('Erro ao verificar autenticação:', error);
    return false;
  }
}

// Obter usuário atual
async function obterUsuarioAtual() {
  try {
    const client = getSupabaseClient();
    const { data: { user }, error } = await client.auth.getUser();
    if (error) throw error;
    return user;
  } catch (error) {
    console.error('Erro ao obter usuário:', error);
    return null;
  }
}

// Fazer login
async function fazerLogin(email, senha) {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signInWithPassword({
      email: email,
      password: senha
    });
    
    if (error) throw error;
    
    // Criar ou atualizar perfil na tabela usuarios
    await criarOuAtualizarPerfil(data.user);
    
    return { success: true, user: data.user };
  } catch (error) {
    console.error('Erro no login:', error);
    
    // Tratar erros específicos com mensagens em português
    let errorMessage = error.message;
    
    if (error.message === 'Email not confirmed' || error.message.includes('email_not_confirmed')) {
      errorMessage = 'Email não confirmado. Verifique sua caixa de entrada e clique no link de confirmação.';
      return { 
        success: false, 
        error: errorMessage,
        needsConfirmation: true,
        email: email
      };
    }
    
    if (error.message === 'Invalid login credentials' || error.message.includes('invalid_credentials')) {
      errorMessage = 'Email ou senha incorretos. Verifique suas credenciais.';
    } else if (error.message.includes('User not found')) {
      errorMessage = 'Usuário não encontrado. Verifique o email ou cadastre-se.';
    }
    
    return { success: false, error: errorMessage };
  }
}

// Reenviar email de confirmação
async function reenviarEmailConfirmacao(email) {
  try {
    const client = getSupabaseClient();
    const { error } = await client.auth.resend({
      type: 'signup',
      email: email
    });
    
    if (error) throw error;
    
    return { success: true, message: 'Email de confirmação reenviado com sucesso!' };
  } catch (error) {
    console.error('Erro ao reenviar email:', error);
    return { 
      success: false, 
      error: error.message || 'Erro ao reenviar email de confirmação.' 
    };
  }
}

// Criar conta
async function criarConta(email, senha, nome) {
  try {
    const client = getSupabaseClient();
    const { data, error } = await client.auth.signUp({
      email: email,
      password: senha,
      options: {
        data: {
          nome: nome || email.split('@')[0]
        },
        emailRedirectTo: window.location.origin + '/index.html'
      }
    });
    
    if (error) throw error;
    
    // O perfil será criado automaticamente pelo trigger, mas vamos garantir
    if (data.user) {
      await criarOuAtualizarPerfil(data.user, nome);
    }
    
    // Verificar se o email precisa ser confirmado
    const needsConfirmation = data.user && !data.session;
    
    return { 
      success: true, 
      user: data.user,
      needsConfirmation: needsConfirmation
    };
  } catch (error) {
    console.error('Erro ao criar conta:', error);
    
    let errorMessage = error.message;
    if (error.message.includes('User already registered')) {
      errorMessage = 'Este email já está cadastrado. Tente fazer login.';
    } else if (error.message.includes('Password')) {
      errorMessage = 'A senha não atende aos requisitos mínimos.';
    }
    
    return { success: false, error: errorMessage };
  }
}

// Criar ou atualizar perfil na tabela usuarios
async function criarOuAtualizarPerfil(user, nome = null) {
  try {
    const client = getSupabaseClient();
    const { error } = await client
      .from('usuarios')
      .upsert({
        id: user.id,
        email: user.email,
        nome: nome || user.user_metadata?.nome || user.email.split('@')[0],
        data_atualizacao: new Date().toISOString()
      }, {
        onConflict: 'id'
      });
    
    if (error) {
      // Se a tabela não existir ou houver erro, apenas loga (não quebra o fluxo)
      console.warn('Erro ao criar/atualizar perfil:', error);
    }
  } catch (error) {
    console.warn('Erro ao criar/atualizar perfil:', error);
  }
}

// Fazer logout
async function fazerLogout() {
  try {
    const client = getSupabaseClient();
    const { error } = await client.auth.signOut();
    if (error) throw error;
    return { success: true };
  } catch (error) {
    console.error('Erro no logout:', error);
    return { success: false, error: error.message };
  }
}

// Obter perfil do usuário
async function obterPerfil() {
  try {
    const user = await obterUsuarioAtual();
    if (!user) return null;
    
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('usuarios')
      .select('*')
      .eq('id', user.id)
      .single();
    
    if (error) throw error;
    return data;
  } catch (error) {
    console.error('Erro ao obter perfil:', error);
    return null;
  }
}

// Listener para mudanças de autenticação
// Inicializar listener quando o cliente estiver disponível
function initAuthListener() {
  const client = getSupabaseClient();
  if (client && client.auth) {
    client.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN') {
        console.log('Usuário logado');
      } else if (event === 'SIGNED_OUT') {
        console.log('Usuário deslogado');
        // Redirecionar para login se estiver na página protegida
        if (window.location.pathname.includes('index.html') || window.location.pathname === '/') {
          window.location.href = 'login.html';
        }
      }
    });
  } else {
    // Tentar novamente após um breve delay
    setTimeout(initAuthListener, 100);
  }
}

// Inicializar listener quando o DOM estiver pronto
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuthListener);
} else {
  initAuthListener();
}

