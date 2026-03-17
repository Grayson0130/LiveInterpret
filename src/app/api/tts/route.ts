import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import { TtsConfig } from '@/lib/types'

export const runtime = 'nodejs'
export const maxDuration = 30

interface TtsRequest {
  text: string
  ttsConfig: TtsConfig
}

export async function POST(req: NextRequest) {
  const { text, ttsConfig }: TtsRequest = await req.json()

  const baseURL = ttsConfig.provider === 'dashscope-tts'
    ? 'https://dashscope.aliyuncs.com/compatible-mode/v1'
    : 'https://api.openai.com/v1'

  const model = ttsConfig.provider === 'dashscope-tts' ? 'cosyvoice-v2' : 'tts-1'

  const client = new OpenAI({ baseURL, apiKey: ttsConfig.apiKey })

  try {
    const audio = await client.audio.speech.create({
      model,
      voice: ttsConfig.voice as 'alloy',
      input: text,
      response_format: 'mp3',
    })
    const buffer = Buffer.from(await audio.arrayBuffer())
    return new NextResponse(buffer, {
      headers: { 'Content-Type': 'audio/mpeg' },
    })
  } catch (e: unknown) {
    return NextResponse.json({ error: e instanceof Error ? e.message : 'TTS failed' }, { status: 500 })
  }
}
