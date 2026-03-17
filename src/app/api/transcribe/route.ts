import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { AsrConfig } from '@/lib/types'

export const runtime = 'nodejs'
export const maxDuration = 60

export async function POST(req: NextRequest) {
  const formData = await req.formData()
  const audioBlob = formData.get('audio') as File
  const configStr = formData.get('config') as string
  const sourceLang = (formData.get('sourceLang') as string) || 'auto'

  if (!audioBlob) return NextResponse.json({ error: 'No audio' }, { status: 400 })

  const config: AsrConfig = JSON.parse(configStr)

  const baseURL =
    config.provider === 'dashscope' ? 'https://dashscope.aliyuncs.com/compatible-mode/v1'
    : config.provider === 'groq'    ? 'https://api.groq.com/openai/v1'
    :                                 'https://api.openai.com/v1'

  const model =
    config.provider === 'dashscope' ? config.dashscopeModel
    : config.provider === 'groq'    ? 'whisper-large-v3-turbo'
    :                                 'whisper-1'

  const client = new OpenAI({ baseURL, apiKey: config.apiKey })

  try {
    const result = await client.audio.transcriptions.create({
      file: audioBlob,
      model,
      language: sourceLang === 'auto' ? undefined : sourceLang,
    })
    return NextResponse.json({ text: result.text })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'ASR failed' }, { status: 500 })
  }
}
