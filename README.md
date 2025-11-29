# 🎰 Resultados de Loterias

Aplicativo web moderno para visualizar os resultados das principais loterias da Caixa Econômica Federal.

## ✨ Funcionalidades

- 🔐 **Sistema de autenticação** com Supabase
- 📊 **Resultados em tempo real** das principais loterias:
  - Lotofácil
  - Mega-Sena
  - Quina
  - Lotomania
  - Dia de Sorte
- 📱 **Design responsivo** estilo aplicativo mobile
- 🔄 **Atualização automática** dos resultados
- 👤 **Perfil de usuário** personalizado

## 🚀 Tecnologias Utilizadas

- **Frontend**: HTML5, CSS3, JavaScript (Vanilla)
- **Backend**: Supabase (Autenticação e Banco de Dados)
- **APIs**: APIs oficiais da Caixa Econômica Federal
- **Deploy**: GitHub Pages

## 📋 Pré-requisitos

Para usar este projeto localmente, você precisará:

1. Uma conta no [Supabase](https://supabase.com)
2. Um projeto Supabase criado
3. Uma tabela `usuarios` configurada (veja instruções abaixo)

## 🛠️ Configuração

### 1. Configurar Supabase

1. Crie um projeto no [Supabase](https://supabase.com)
2. Execute o seguinte SQL no SQL Editor do Supabase:

```sql
-- Criar tabela de usuários/perfis
CREATE TABLE usuarios (
  id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email TEXT UNIQUE NOT NULL,
  nome TEXT,
  telefone TEXT,
  data_criacao TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  data_atualizacao TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Habilitar Row Level Security (RLS)
ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;

-- Políticas de segurança
CREATE POLICY "Usuários podem ver próprio perfil"
  ON usuarios FOR SELECT
  USING (auth.uid() = id);

CREATE POLICY "Usuários podem atualizar próprio perfil"
  ON usuarios FOR UPDATE
  USING (auth.uid() = id);

CREATE POLICY "Usuários podem inserir próprio perfil"
  ON usuarios FOR INSERT
  WITH CHECK (auth.uid() = id);

-- Função para atualizar data_atualizacao
CREATE OR REPLACE FUNCTION atualizar_data_atualizacao()
RETURNS TRIGGER AS $$
BEGIN
  NEW.data_atualizacao = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para atualizar data_atualizacao
CREATE TRIGGER trigger_atualizar_data_atualizacao
  BEFORE UPDATE ON usuarios
  FOR EACH ROW
  EXECUTE FUNCTION atualizar_data_atualizacao();

-- Função para criar perfil automaticamente
CREATE OR REPLACE FUNCTION criar_perfil_usuario()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO public.usuarios (id, email, nome)
  VALUES (
    NEW.id,
    NEW.email,
    COALESCE(NEW.raw_user_meta_data->>'nome', NEW.email)
  );
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger para criar perfil quando usuário se registra
CREATE TRIGGER trigger_criar_perfil_usuario
  AFTER INSERT ON auth.users
  FOR EACH ROW
  EXECUTE FUNCTION criar_perfil_usuario();
```

### 2. Configurar Credenciais

1. No dashboard do Supabase, vá em **Settings** → **API**
2. Copie a **URL do projeto** e a **chave anon public**
3. Atualize os arquivos `index.html` e `login.html` com suas credenciais:

```javascript
const SUPABASE_URL = 'SUA_URL_AQUI';
const SUPABASE_ANON_KEY = 'SUA_CHAVE_AQUI';
```

### 3. Deploy da Edge Function (Opcional mas Recomendado)

Para resolver problemas de CORS, faça o deploy da Edge Function:

```bash
# Instalar Supabase CLI
npm install -g supabase

# Login
supabase login

# Deploy
supabase functions deploy lottery-proxy --project-ref SEU_PROJECT_REF
```

Veja mais detalhes em `DEPLOY_EDGE_FUNCTION.md`.

## 📦 Estrutura do Projeto

```
Resultados-loterias/
├── index.html          # Página principal (protegida)
├── login.html          # Página de login/cadastro
├── script.js            # Lógica principal da aplicação
├── auth.js              # Sistema de autenticação
├── login.js             # Lógica da página de login
├── supabase-config.js   # Configuração do Supabase
├── style.css            # Estilos da aplicação
├── supabase/
│   └── functions/
│       └── lottery-proxy/  # Edge Function para proxy
└── README.md
```

## 🌐 Deploy no GitHub Pages

1. **Crie um repositório no GitHub**

2. **Faça o commit e push do código:**
   ```bash
   git init
   git add .
   git commit -m "Initial commit: Resultados de Loterias"
   git branch -M main
   git remote add origin https://github.com/SEU_USUARIO/SEU_REPOSITORIO.git
   git push -u origin main
   ```

3. **Configure o GitHub Pages:**
   - Vá em **Settings** do repositório
   - Role até **Pages** no menu lateral
   - Em **Source**, selecione **Deploy from a branch**
   - Escolha a branch **main** e pasta **/ (root)**
   - Clique em **Save**

4. **Aguarde alguns minutos** e acesse: `https://SEU_USUARIO.github.io/SEU_REPOSITORIO/`

## 🔒 Segurança

- ⚠️ **Importante**: As chaves do Supabase (anon key) são públicas por design e seguras para uso no frontend quando RLS está habilitado
- ✅ Row Level Security (RLS) está configurado para proteger os dados dos usuários
- ✅ Senhas são criptografadas pelo Supabase

## 📝 Licença

Este projeto é de código aberto e está disponível sob a licença MIT.

## 👤 Autor

**Roberto Cavalcanti**

- GitHub: [@Roberto123-bot](https://github.com/Roberto123-bot)

## 🙏 Agradecimentos

- [Supabase](https://supabase.com) pela plataforma de backend
- [Caixa Econômica Federal](https://www.caixa.gov.br) pelas APIs públicas de loterias

---

⭐ Se este projeto foi útil, considere dar uma estrela no repositório!

