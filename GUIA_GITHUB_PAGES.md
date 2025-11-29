# 📚 Guia Completo: Publicar no GitHub Pages

## Passo 1: Preparar o Repositório Local

### 1.1 Inicializar Git (se ainda não fez)

Abra o terminal na pasta do projeto e execute:

```bash
git init
```

### 1.2 Adicionar todos os arquivos

```bash
git add .
```

### 1.3 Fazer o primeiro commit

```bash
git commit -m "Initial commit: Aplicativo Resultados de Loterias"
```

## Passo 2: Criar Repositório no GitHub

### 2.1 Criar novo repositório

1. Acesse [GitHub](https://github.com)
2. Clique no botão **"+"** no canto superior direito
3. Selecione **"New repository"**
4. Preencha:
   - **Repository name**: `resultados-loterias` (ou outro nome de sua escolha)
   - **Description**: "Aplicativo web para visualizar resultados das loterias da Caixa"
   - **Visibilidade**: Público (para GitHub Pages gratuito)
   - **NÃO marque** "Initialize with README" (já temos um)
5. Clique em **"Create repository"**

## Passo 3: Conectar e Fazer Push

### 3.1 Adicionar remote

GitHub mostrará comandos. Use estes (substitua SEU_USUARIO):

```bash
git branch -M main
git remote add origin https://github.com/SEU_USUARIO/resultados-loterias.git
git push -u origin main
```

**Exemplo:**
```bash
git remote add origin https://github.com/Roberto123-bot/resultados-loterias.git
```

### 3.2 Fazer login (se necessário)

Se pedir credenciais:
- **Username**: seu usuário do GitHub
- **Password**: use um **Personal Access Token** (não a senha da conta)
  - Para criar: GitHub → Settings → Developer settings → Personal access tokens → Generate new token
  - Dê permissões: `repo`

## Passo 4: Configurar GitHub Pages

### 4.1 Ativar GitHub Pages

1. No repositório do GitHub, vá em **Settings** (Configurações)
2. Role até encontrar **Pages** no menu lateral esquerdo
3. Em **Source**, selecione:
   - **Branch**: `main`
   - **Folder**: `/ (root)`
4. Clique em **Save**

### 4.2 Aguardar deploy

- Aguarde 1-2 minutos
- Uma mensagem aparecerá com o link: `https://SEU_USUARIO.github.io/resultados-loterias/`

## Passo 5: Configurar Página Inicial (Opcional)

### 5.1 Definir login.html como página inicial

Se quiser que `login.html` seja a primeira página:

1. Renomeie `index.html` para `app.html`
2. Renomeie `login.html` para `index.html`
3. No `app.html`, atualize os links de redirecionamento para `app.html` ao invés de `index.html`

**OU** mantenha como está (login.html já é acessado primeiro normalmente).

## Passo 6: Atualizar Links (Importante!)

### 6.1 Verificar caminhos relativos

No GitHub Pages, o projeto fica em uma subpasta. Se o repositório for `resultados-loterias`, a URL será:
`https://SEU_USUARIO.github.io/resultados-loterias/`

Os links já estão relativos, então devem funcionar. Mas verifique:

- ✅ `login.html` → `index.html` (já está correto)
- ✅ `index.html` → `login.html` (já está correto)

## Passo 7: Testar

1. Acesse: `https://SEU_USUARIO.github.io/resultados-loterias/`
2. Teste o login/cadastro
3. Verifique se os resultados carregam

## 🔧 Solução de Problemas

### Problema: Página não carrega
- Aguarde mais alguns minutos (deploy pode levar até 5 minutos)
- Verifique se o branch está correto (deve ser `main` ou `master`)

### Problema: Erro 404
- Verifique se o arquivo `index.html` está na raiz do repositório
- Verifique se fez commit e push de todos os arquivos

### Problema: CORS ainda aparece
- Faça o deploy da Edge Function no Supabase (veja `DEPLOY_EDGE_FUNCTION.md`)
- Ou o fallback com proxy público deve funcionar automaticamente

### Problema: Autenticação não funciona
- Verifique se as credenciais do Supabase estão corretas nos arquivos
- Verifique se a tabela `usuarios` foi criada no Supabase

## 📝 Próximos Passos

1. ✅ Projeto no GitHub
2. ✅ GitHub Pages ativado
3. 🔄 (Opcional) Fazer deploy da Edge Function no Supabase
4. 🔄 (Opcional) Adicionar domínio customizado
5. 🔄 (Opcional) Melhorar SEO e adicionar meta tags

## 🎉 Pronto!

Seu projeto está no ar! Compartilhe o link:
`https://SEU_USUARIO.github.io/resultados-loterias/`

