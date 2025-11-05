'use client'

import { useState } from 'react'
import Image from 'next/image'

export default function Home() {
  const [prompt, setPrompt] = useState('')
  const [contentType, setContentType] = useState<'image' | 'video'>('image')
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>([])
  const [loading, setLoading] = useState(false)
  const [generatedContent, setGeneratedContent] = useState<string | null>(null)
  const [status, setStatus] = useState<string>('')
  const [error, setError] = useState<string>('')

  const platforms = [
    { id: 'twitter', name: 'Twitter/X', icon: '𝕏' },
    { id: 'facebook', name: 'Facebook', icon: 'f' },
    { id: 'instagram', name: 'Instagram', icon: '📷' },
    { id: 'linkedin', name: 'LinkedIn', icon: 'in' },
    { id: 'pinterest', name: 'Pinterest', icon: 'P' },
  ]

  const togglePlatform = (platformId: string) => {
    setSelectedPlatforms(prev =>
      prev.includes(platformId)
        ? prev.filter(p => p !== platformId)
        : [...prev, platformId]
    )
  }

  const handleGenerate = async () => {
    if (!prompt.trim()) {
      setError('Please enter a prompt')
      return
    }
    if (selectedPlatforms.length === 0) {
      setError('Please select at least one platform')
      return
    }

    setLoading(true)
    setError('')
    setStatus('Generating content...')
    setGeneratedContent(null)

    try {
      // Generate content
      const generateRes = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, contentType }),
      })

      if (!generateRes.ok) {
        const errorData = await generateRes.json()
        throw new Error(errorData.error || 'Failed to generate content')
      }

      const { url } = await generateRes.json()
      setGeneratedContent(url)
      setStatus('Content generated! Posting to platforms...')

      // Post to social media
      const postRes = await fetch('/api/post', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contentUrl: url,
          contentType,
          platforms: selectedPlatforms,
          caption: prompt,
        }),
      })

      if (!postRes.ok) {
        const errorData = await postRes.json()
        throw new Error(errorData.error || 'Failed to post to platforms')
      }

      const { results } = await postRes.json()
      const successCount = Object.values(results).filter(r => r === 'success').length
      setStatus(`Successfully posted to ${successCount}/${selectedPlatforms.length} platforms!`)
    } catch (err: any) {
      setError(err.message || 'An error occurred')
      setStatus('')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen gradient-bg py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4">
            🤖 AI Social Media Agent
          </h1>
          <p className="text-xl text-white/90">
            Create AI-generated images & videos and post to all platforms in one click
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-2xl p-8 mb-8">
          {/* Content Type Selection */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-3">
              Content Type
            </label>
            <div className="flex gap-4">
              <button
                onClick={() => setContentType('image')}
                className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
                  contentType === 'image'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                🖼️ Image
              </button>
              <button
                onClick={() => setContentType('video')}
                className={`flex-1 py-3 px-6 rounded-lg font-medium transition-all ${
                  contentType === 'video'
                    ? 'bg-purple-600 text-white shadow-lg'
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                🎥 Video
              </button>
            </div>
          </div>

          {/* Prompt Input */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-3">
              Describe what you want to create
            </label>
            <textarea
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="e.g., A futuristic cityscape at sunset with flying cars..."
              className="w-full px-4 py-3 border-2 border-gray-300 rounded-lg focus:border-purple-600 focus:outline-none resize-none h-32 text-gray-800"
            />
          </div>

          {/* Platform Selection */}
          <div className="mb-6">
            <label className="block text-gray-700 font-semibold mb-3">
              Select Platforms
            </label>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {platforms.map((platform) => (
                <button
                  key={platform.id}
                  onClick={() => togglePlatform(platform.id)}
                  className={`p-4 rounded-lg border-2 transition-all card-hover ${
                    selectedPlatforms.includes(platform.id)
                      ? 'border-purple-600 bg-purple-50'
                      : 'border-gray-300 bg-white hover:border-purple-400'
                  }`}
                >
                  <div className="text-2xl mb-1">{platform.icon}</div>
                  <div className="text-sm font-medium text-gray-800">
                    {platform.name}
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={loading}
            className={`w-full py-4 rounded-lg font-bold text-lg transition-all ${
              loading
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 shadow-lg hover:shadow-xl'
            } text-white`}
          >
            {loading ? '⏳ Processing...' : '🚀 Generate & Post to All Platforms'}
          </button>

          {/* Status Messages */}
          {status && (
            <div className="mt-6 p-4 bg-green-50 border-l-4 border-green-500 text-green-700">
              {status}
            </div>
          )}
          {error && (
            <div className="mt-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700">
              {error}
            </div>
          )}
        </div>

        {/* Generated Content Preview */}
        {generatedContent && (
          <div className="bg-white rounded-2xl shadow-2xl p-8">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              Generated Content
            </h2>
            {contentType === 'image' ? (
              <div className="relative w-full h-96">
                <Image
                  src={generatedContent}
                  alt="Generated content"
                  fill
                  className="object-contain rounded-lg"
                />
              </div>
            ) : (
              <video
                src={generatedContent}
                controls
                className="w-full rounded-lg"
              />
            )}
          </div>
        )}

        {/* Info Section */}
        <div className="mt-8 bg-white/10 backdrop-blur-sm rounded-xl p-6 text-white">
          <h3 className="text-lg font-semibold mb-3">ℹ️ How it works:</h3>
          <ol className="list-decimal list-inside space-y-2 text-white/90">
            <li>Choose between image or video generation</li>
            <li>Describe what you want to create</li>
            <li>Select which social media platforms to post to</li>
            <li>Click the button and let AI do the rest!</li>
          </ol>
          <p className="mt-4 text-sm text-white/80">
            ⚠️ Note: You need to configure API keys in environment variables for the platforms to work.
          </p>
        </div>
      </div>
    </main>
  )
}
