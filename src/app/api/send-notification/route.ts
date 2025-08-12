import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = 'https://api-auction.tenzorsoft.uz'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    
    // Validate the request body
    if (!body.title || !body.body || !body.userId) {
      return NextResponse.json(
        { error: 'Missing required fields: title, body, userId' },
        { status: 400 }
      )
    }

    // Forward the request to the backend
    const response = await fetch(`${BACKEND_URL}/notifications/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify(body),
    })

    if (!response.ok) {
      const errorText = await response.text()
      console.error('Backend error:', response.status, errorText)
      
      return NextResponse.json(
        { error: `Backend error: ${response.status}` },
        { status: response.status }
      )
    }

    try {
      const responseText = await response.text()
      const result = responseText.trim() ? JSON.parse(responseText) : { message: 'Success' }
      return NextResponse.json(result)
    } catch {
      return NextResponse.json({ message: 'Success' })
    }

  } catch (error) {
    console.error('Error in send-notification API route:', error)
    
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    )
  }
}
