// Edge Function para fazer proxy das requisições da API da Caixa
// Isso resolve o problema de CORS

import { serve } from "https://deno.land/std@0.168.0/http/server.ts"
import { corsHeaders } from "../_shared/cors.ts"

serve(async (req) => {
  // Handle CORS preflight requests
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders })
  }

  try {
    // Obter o tipo de loteria da query string
    const url = new URL(req.url)
    const lotteryType = url.searchParams.get('type')

    if (!lotteryType) {
      return new Response(
        JSON.stringify({ error: 'Tipo de loteria não especificado' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Mapear tipos de loteria para URLs da API
    const lotteryUrls: Record<string, string> = {
      lotofacil: 'https://servicebus2.caixa.gov.br/portaldeloterias/api/lotofacil',
      megasena: 'https://servicebus2.caixa.gov.br/portaldeloterias/api/megasena',
      quina: 'https://servicebus2.caixa.gov.br/portaldeloterias/api/quina',
      lotomania: 'https://servicebus2.caixa.gov.br/portaldeloterias/api/lotomania',
      diadesorte: 'https://servicebus2.caixa.gov.br/portaldeloterias/api/diadesorte',
    }

    const apiUrl = lotteryUrls[lotteryType.toLowerCase()]

    if (!apiUrl) {
      return new Response(
        JSON.stringify({ error: 'Tipo de loteria inválido' }),
        { 
          status: 400, 
          headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
        }
      )
    }

    // Fazer requisição para a API da Caixa
    const response = await fetch(apiUrl, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'Mozilla/5.0',
      },
    })

    if (!response.ok) {
      throw new Error(`API retornou status ${response.status}`)
    }

    const data = await response.json()

    // Retornar dados com CORS headers
    return new Response(
      JSON.stringify(data),
      {
        status: 200,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    )
  } catch (error) {
    console.error('Erro na Edge Function:', error)
    return new Response(
      JSON.stringify({ error: error.message || 'Erro ao buscar dados da loteria' }),
      { 
        status: 500, 
        headers: { ...corsHeaders, 'Content-Type': 'application/json' } 
      }
    )
  }
})

