# Como fazer deploy da Edge Function no Supabase

Para resolver o problema de CORS, você precisa fazer o deploy de uma Edge Function no Supabase que fará proxy das requisições para a API da Caixa.

## Pré-requisitos

1. Instale o Supabase CLI:
   ```bash
   npm install -g supabase
   ```

2. Faça login no Supabase:
   ```bash
   supabase login
   ```

3. Vincule seu projeto:
   ```bash
   supabase link --project-ref uwvxsmbrxoqcbbowahos
   ```

## Deploy da Edge Function

1. Navegue até a pasta do projeto:
   ```bash
   cd supabase/functions/lottery-proxy
   ```

2. Faça o deploy:
   ```bash
   supabase functions deploy lottery-proxy
   ```

   Ou, se estiver na raiz do projeto:
   ```bash
   supabase functions deploy lottery-proxy --project-ref uwvxsmbrxoqcbbowahos
   ```

## Alternativa: Deploy via Dashboard do Supabase

1. Acesse o dashboard do Supabase: https://supabase.com/dashboard
2. Selecione seu projeto "Projeto teste 01"
3. Vá em **Edge Functions** no menu lateral
4. Clique em **Create a new function**
5. Nomeie como `lottery-proxy`
6. Cole o código do arquivo `supabase/functions/lottery-proxy/index.ts`
7. Clique em **Deploy**

## Verificar se funcionou

Após o deploy, teste acessando:
```
https://uwvxsmbrxoqcbbowahos.supabase.co/functions/v1/lottery-proxy?type=lotofacil
```

Você deve receber os dados da loteria em JSON.

## Solução Temporária (sem Edge Function)

Se não conseguir fazer o deploy agora, você pode usar um proxy CORS público temporariamente. Mas isso não é recomendado para produção.

