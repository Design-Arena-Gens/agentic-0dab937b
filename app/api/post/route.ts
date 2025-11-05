import { NextRequest, NextResponse } from 'next/server'
import axios from 'axios'

export async function POST(req: NextRequest) {
  try {
    const { contentUrl, contentType, platforms, caption } = await req.json()

    if (!contentUrl || !platforms || platforms.length === 0) {
      return NextResponse.json(
        { error: 'Content URL and platforms are required' },
        { status: 400 }
      )
    }

    const results: Record<string, string> = {}

    // Post to each selected platform
    for (const platform of platforms) {
      try {
        switch (platform) {
          case 'twitter':
            await postToTwitter(contentUrl, caption, contentType)
            results[platform] = 'success'
            break
          case 'facebook':
            await postToFacebook(contentUrl, caption, contentType)
            results[platform] = 'success'
            break
          case 'instagram':
            await postToInstagram(contentUrl, caption, contentType)
            results[platform] = 'success'
            break
          case 'linkedin':
            await postToLinkedIn(contentUrl, caption, contentType)
            results[platform] = 'success'
            break
          case 'pinterest':
            await postToPinterest(contentUrl, caption, contentType)
            results[platform] = 'success'
            break
          default:
            results[platform] = 'unsupported'
        }
      } catch (error: any) {
        console.error(`Error posting to ${platform}:`, error.message)
        results[platform] = 'error'
      }
    }

    return NextResponse.json({ results })
  } catch (error: any) {
    console.error('Error posting to social media:', error)
    return NextResponse.json(
      { error: error.message || 'Failed to post to platforms' },
      { status: 500 }
    )
  }
}

async function postToTwitter(url: string, caption: string, type: string) {
  // Demo mode - simulate success
  if (!process.env.TWITTER_API_KEY) {
    console.log('Twitter: Demo mode - would post:', { url, caption, type })
    return
  }

  // Real implementation would use twitter-api-v2
  // const client = new TwitterApi({ ... })
  // Upload media and create tweet
}

async function postToFacebook(url: string, caption: string, type: string) {
  if (!process.env.FACEBOOK_ACCESS_TOKEN) {
    console.log('Facebook: Demo mode - would post:', { url, caption, type })
    return
  }

  const pageId = process.env.FACEBOOK_PAGE_ID
  const accessToken = process.env.FACEBOOK_ACCESS_TOKEN

  if (type === 'image') {
    await axios.post(
      `https://graph.facebook.com/v18.0/${pageId}/photos`,
      {
        url: url,
        caption: caption,
      },
      {
        params: { access_token: accessToken },
      }
    )
  } else {
    await axios.post(
      `https://graph.facebook.com/v18.0/${pageId}/videos`,
      {
        file_url: url,
        description: caption,
      },
      {
        params: { access_token: accessToken },
      }
    )
  }
}

async function postToInstagram(url: string, caption: string, type: string) {
  if (!process.env.INSTAGRAM_ACCESS_TOKEN) {
    console.log('Instagram: Demo mode - would post:', { url, caption, type })
    return
  }

  const accountId = process.env.INSTAGRAM_BUSINESS_ACCOUNT_ID
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN

  // Create container
  const containerResponse = await axios.post(
    `https://graph.facebook.com/v18.0/${accountId}/media`,
    {
      image_url: type === 'image' ? url : undefined,
      video_url: type === 'video' ? url : undefined,
      caption: caption,
      media_type: type === 'image' ? 'IMAGE' : 'VIDEO',
    },
    {
      params: { access_token: accessToken },
    }
  )

  const containerId = containerResponse.data.id

  // Publish container
  await axios.post(
    `https://graph.facebook.com/v18.0/${accountId}/media_publish`,
    {
      creation_id: containerId,
    },
    {
      params: { access_token: accessToken },
    }
  )
}

async function postToLinkedIn(url: string, caption: string, type: string) {
  if (!process.env.LINKEDIN_ACCESS_TOKEN) {
    console.log('LinkedIn: Demo mode - would post:', { url, caption, type })
    return
  }

  const accessToken = process.env.LINKEDIN_ACCESS_TOKEN
  const personUrn = process.env.LINKEDIN_PERSON_URN

  // Register upload
  const registerResponse = await axios.post(
    'https://api.linkedin.com/v2/assets?action=registerUpload',
    {
      registerUploadRequest: {
        owner: personUrn,
        recipes: ['urn:li:digitalmediaRecipe:feedshare-image'],
        serviceRelationships: [
          {
            identifier: 'urn:li:userGeneratedContent',
            relationshipType: 'OWNER',
          },
        ],
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  )

  // Upload media and create post (simplified)
  await axios.post(
    'https://api.linkedin.com/v2/ugcPosts',
    {
      author: personUrn,
      lifecycleState: 'PUBLISHED',
      specificContent: {
        'com.linkedin.ugc.ShareContent': {
          shareCommentary: {
            text: caption,
          },
          shareMediaCategory: type === 'image' ? 'IMAGE' : 'VIDEO',
        },
      },
      visibility: {
        'com.linkedin.ugc.MemberNetworkVisibility': 'PUBLIC',
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  )
}

async function postToPinterest(url: string, caption: string, type: string) {
  if (!process.env.PINTEREST_ACCESS_TOKEN) {
    console.log('Pinterest: Demo mode - would post:', { url, caption, type })
    return
  }

  const accessToken = process.env.PINTEREST_ACCESS_TOKEN
  const boardId = process.env.PINTEREST_BOARD_ID

  await axios.post(
    'https://api.pinterest.com/v5/pins',
    {
      board_id: boardId,
      title: caption.substring(0, 100),
      description: caption,
      link: url,
      media_source: {
        source_type: 'image_url',
        url: url,
      },
    },
    {
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
    }
  )
}
