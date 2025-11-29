# 🚀 Comandos Git - Guia Rápido

## Primeira vez (criar repositório)

```bash
# 1. Inicializar Git
git init

# 2. Adicionar todos os arquivos
git add .

# 3. Fazer commit inicial
git commit -m "Initial commit: Aplicativo Resultados de Loterias"

# 4. Renomear branch para main (se necessário)
git branch -M main

# 5. Adicionar remote (substitua SEU_USUARIO)
git remote add origin https://github.com/SEU_USUARIO/resultados-loterias.git

# 6. Fazer push
git push -u origin main
```

## Atualizações futuras

```bash
# 1. Ver status das alterações
git status

# 2. Adicionar arquivos alterados
git add .

# 3. Fazer commit
git commit -m "Descrição das alterações"

# 4. Fazer push
git push
```

## Comandos úteis

```bash
# Ver histórico de commits
git log

# Ver diferenças
git diff

# Desfazer alterações não commitadas
git checkout -- arquivo.js

# Ver branches
git branch
```

## ⚠️ Importante

- Substitua `SEU_USUARIO` pelo seu username do GitHub
- Se pedir credenciais, use um Personal Access Token (não a senha)

