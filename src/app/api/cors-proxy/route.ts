import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = 'https://api-auction.tenzorsoft.uz'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { endpoint, method = 'POST', data, headers: customHeaders = {} } = body
    
    if (!endpoint) {
      return NextResponse.json(
        { error: 'Missing endpoint parameter' },
        { status: 400 }
      )
    }

    console.log(`🔄 Proxying request to: ${BACKEND_URL}${endpoint}`)
    console.log(`📤 Request data:`, data)
    console.log(`📤 Custom headers:`, customHeaders)

    // Collect all headers from the incoming request
    const incomingHeaders: Record<string, string> = {}
    request.headers.forEach((value, key) => {
      incomingHeaders[key] = value
    })

    // Merge incoming headers with custom headers (custom headers take precedence)
    const finalHeaders = {
      'Content-Type': 'application/json',
      'Accept': 'application/json',
      'User-Agent': 'RealTimeNotificationApp/1.0',
      ...incomingHeaders,
      ...customHeaders
    }

    console.log(`📤 Final headers being sent:`, finalHeaders)

    // Forward the request to the backend
    const response = await fetch(`${BACKEND_URL}${endpoint}`, {
      method: method.toUpperCase(),
      headers: finalHeaders,
      body: data ? JSON.stringify(data) : undefined,
    })

    console.log(`📥 Backend response status: ${response.status}`)
    console.log(`📥 Backend response headers:`, Object.fromEntries(response.headers.entries()))

    if (!response.ok) {
      let errorDetails = ''
      let backendResponse = ''
      
      try {
        const errorText = await response.text()
        backendResponse = errorText
        console.error('❌ Backend error response:', errorText)
        
        // Try to parse as JSON for better error handling
        try {
          const errorJson = JSON.parse(errorText)
          errorDetails = errorJson.message || errorJson.error || errorJson.details || errorText
        } catch {
          errorDetails = errorText
        }
      } catch {
        errorDetails = 'Unable to read error response'
      }
      
      // Handle specific error codes
      if (response.status === 403) {
        return NextResponse.json(
          { 
            error: 'Access forbidden (403)', 
            details: 'The backend rejected this request. This might be due to missing authentication, invalid data format, or insufficient permissions.',
            backendResponse: backendResponse,
            status: response.status,
            suggestion: 'Check if the backend requires authentication (Authorization header) or if you have the correct permissions',
            headersSent: finalHeaders
          },
          { status: 403 }
        )
      }
      
      if (response.status === 401) {
        return NextResponse.json(
          { 
            error: 'Unauthorized (401)', 
            details: 'The backend requires authentication for this endpoint.',
            backendResponse: backendResponse,
            status: response.status,
            suggestion: 'Add a valid Authorization header (Bearer token) to your request',
            headersSent: finalHeaders
          },
          { status: 401 }
        )
      }
      
      if (response.status === 400) {
        return NextResponse.json(
          { 
            error: 'Bad request (400)', 
            details: 'The backend rejected this request due to invalid data format or missing required fields.',
            backendResponse: backendResponse,
            status: response.status,
            suggestion: 'Verify that all required fields are present and in the correct format',
            headersSent: finalHeaders
          },
          { status: 400 }
        )
      }
      
      return NextResponse.json(
        { 
          error: `Backend error: ${response.status}`, 
          details: errorDetails,
          backendResponse: backendResponse,
          status: response.status,
          headersSent: finalHeaders
        },
        { status: response.status }
      )
    }

    let result
    try {
      const responseText = await response.text()
      if (responseText.trim()) {
        result = JSON.parse(responseText)
        console.log('Backend success response:', result)
      } else {
        result = { message: 'Request successful but no response body' }
        console.log('Backend success response (no body):', result)
      }
    } catch {
      result = { message: 'Request successful but no valid JSON response' }
      console.log('Backend success response (invalid JSON):', result)
    }
    
    return NextResponse.json(result)

  } catch (error) {
    console.error('Error in CORS proxy:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const endpoint = searchParams.get('endpoint')
    const authHeader = searchParams.get('auth') // For passing auth token in GET requests
    
    if (!endpoint) {
      return NextResponse.json(
        { error: 'Missing endpoint parameter' },
        { status: 400 }
      )
    }

    console.log(`Proxying GET request to: ${BACKEND_URL}${endpoint}`)

    // Collect headers from the incoming request
    const incomingHeaders: Record<string, string> = {}
    request.headers.forEach((value, key) => {
      incomingHeaders[key] = value
    })

    // Add auth header if provided
    if (authHeader) {
      incomingHeaders['Authorization'] = `Bearer ${authHeader}`
    }

    const finalHeaders = {
      'Accept': 'application/json',
      'User-Agent': 'RealTimeNotificationApp/1.0',
      ...incomingHeaders
    }

    console.log(`📤 GET request headers:`, finalHeaders)

    // Forward the GET request to the backend
    const response = await fetch(`${BACKEND_URL}${endpoint}`, {
      method: 'GET',
      headers: finalHeaders,
    })

    console.log(`Backend GET response status: ${response.status}`)

    if (!response.ok) {
      let errorDetails = ''
      try {
        const errorText = await response.text()
        errorDetails = errorText
        console.error(' Backend GET error response:', errorText)
      } catch {
        errorDetails = 'Unable to read error response'
      }
      
      return NextResponse.json(
        { 
          error: `Backend error: ${response.status}`, 
          details: errorDetails,
          status: response.status,
          headersSent: finalHeaders
        },
        { status: response.status }
      )
    }

    let result
    try {
      const responseText = await response.text()
      if (responseText.trim()) {
        result = JSON.parse(responseText)
        console.log(' Backend GET success response:', result)
      } else {
        result = { message: 'Request successful but no response body' }
        console.log('Backend GET success response (no body):', result)
      }
    } catch {
      result = { message: 'Request successful but no valid JSON response' }
      console.log('Backend GET success response (invalid JSON):', result)
    }
    
    return NextResponse.json(result)

  } catch (error) {
    console.error('Error in CORS proxy GET:', error)
    
    return NextResponse.json(
      { 
        error: 'Internal server error', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
