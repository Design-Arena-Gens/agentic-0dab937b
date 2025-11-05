import { NextRequest, NextResponse } from 'next/server'
import OpenAI from 'openai'
import Replicate from 'replicate'

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || 'demo-key',
})

const replicate = new Replicate({
  auth: process.env.REPLICATE_API_TOKEN || 'demo-token',
})

export async function POST(req: NextRequest) {
  try {
    const { prompt, contentType } = await req.json()

    if (!prompt) {
      return NextResponse.json(
        { error: 'Prompt is required' },
        { status: 400 }
      )
    }

    if (contentType === 'image') {
      // Generate image using DALL-E 3
      try {
        const response = await openai.images.generate({
          model: 'dall-e-3',
          prompt: prompt,
          n: 1,
          size: '1024x1024',
          quality: 'standard',
        })

        const imageUrl = response.data?.[0]?.url

        if (!imageUrl) {
          throw new Error('No image URL returned from OpenAI')
        }

        return NextResponse.json({ url: imageUrl })
      } catch (error: any) {
        // Fallback to demo mode if API key is not configured
        if (error?.status === 401 || !process.env.OPENAI_API_KEY) {
          return NextResponse.json({
            url: 'https://picsum.photos/1024/1024',
            demo: true,
          })
        }
        throw error
      }
    } else {
      // Generate video using Replicate (Stable Video Diffusion)
      try {
        const output = await replicate.run(
          'stability-ai/stable-video-diffusion:3f0457e4619daac51203dedb472816fd4af51f3149fa7a9e0b5ffcf1b8172438',
          {
            input: {
              input_image: 'https://picsum.photos/1024/576', // Placeholder image
              motion_bucket_id: 127,
              fps: 7,
            },
          }
        )

        return NextResponse.json({ url: output })
      } catch (error: any) {
        // Fallback to demo video if API is not configured
        if (!process.env.REPLICATE_API_TOKEN) {
          return NextResponse.json({
            url: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
            demo: true,
          })
        }
        throw error
      }
    }
  } catch (error: any) {
    console.error('Error generating content:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to generate content' },
      { status: 500 }
    )
  }
}
