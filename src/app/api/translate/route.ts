import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import Anthropic from '@anthropic-ai/sdk'
import { MtConfig } from '@/lib/types'

export const runtime = 'nodejs'
export const maxDuration = 30

interface TranslateRequest {
  text: string
  targetLang: string
  mtConfig: MtConfig
}

export async function POST(req: NextRequest) {
  const { text, targetLang, mtConfig }: TranslateRequest = await req.json()
  if (!text?.trim()) return NextResponse.json({ translated: '' })

  const prompt = `Translate the following spoken text to ${targetLang}. Keep it natural and concise for live interpretation. Return ONLY the translation, nothing else:\n\n${text}`

  try {
    let translated = ''

    if (mtConfig.provider === 'anthropic') {
      const client = new Anthropic({ apiKey: mtConfig.anthropicApiKey })
      const res = await client.messages.create({
        model: mtConfig.anthropicModel,
        max_tokens: 512,
        messages: [{ role: 'user', content: prompt }],
      })
      translated = res.content[0].type === 'text' ? res.content[0].text.trim() : ''
    } else {
      const baseURL = mtConfig.provider === 'dashscope'
        ? 'https://dashscope.aliyuncs.com/compatible-mode/v1'
        : mtConfig.openaiBaseUrl
      const apiKey  = mtConfig.provider === 'dashscope' ? mtConfig.dashscopeApiKey : mtConfig.openaiApiKey
      const model   = mtConfig.provider === 'dashscope' ? mtConfig.dashscopeModel  : mtConfig.openaiModel

      const client = new OpenAI({ baseURL, apiKey })
      const res = await client.chat.completions.create({
        model, temperature: 0.2,
        messages: [{ role: 'user', content: prompt }],
      })
      translated = res.choices[0]?.message?.content?.trim() ?? ''
    }

    return NextResponse.json({ translated })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'Translation failed' }, { status: 500 })
  }
}
