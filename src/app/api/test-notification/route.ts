import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = 'https://api-auction.tenzorsoft.uz'

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()
    const { title, body: messageBody, userId, authToken } = body
    
    console.log('🧪 Testing notification with data:', { title, messageBody, userId, hasAuth: !!authToken })
    
    // Test 1: Try the exact format from the task specification with auth
    console.log('📡 Testing with exact task format and auth...')
    const response1 = await fetch(`${BACKEND_URL}/notifications/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(authToken && { 'Authorization': `Bearer ${authToken}` })
      },
      body: JSON.stringify({
        title: title || 'Test Notification',
        body: messageBody || 'This is a test notification',
        userId: userId || '1'
      }),
    })
    
    console.log(`📥 Response 1 status: ${response1.status}`)
    
    if (response1.ok) {
      try {
        const responseText = await response1.text()
        const result = responseText.trim() ? JSON.parse(responseText) : { message: 'Success' }
        return NextResponse.json({ 
          success: true, 
          message: 'Notification sent successfully with exact format and auth',
          response: result 
        })
      } catch {
        return NextResponse.json({ 
          success: true, 
          message: 'Notification sent successfully with exact format and auth',
          response: { message: 'Success' }
        })
      }
    }
    
    // Test 2: Try alternative endpoint with auth
    console.log('📡 Testing alternative endpoint with auth...')
    const response2 = await fetch(`${BACKEND_URL}/notification/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        ...(authToken && { 'Authorization': `Bearer ${authToken}` })
      },
      body: JSON.stringify({
        title: title || 'Test Notification',
        body: messageBody || 'This is a test notification',
        userId: userId || '1'
      }),
    })
    
    console.log(`📥 Response 2 status: ${response2.status}`)
    
    if (response2.ok) {
      try {
        const responseText = await response2.text()
        const result = responseText.trim() ? JSON.parse(responseText) : { message: 'Success' }
        return NextResponse.json({ 
          success: true, 
          message: 'Notification sent successfully with alternative endpoint and auth',
          response: result 
        })
      } catch {
        return NextResponse.json({ 
          success: true, 
          message: 'Notification sent successfully with alternative endpoint and auth',
          response: { message: 'Success' }
        })
      }
    }
    
    // Test 3: Try with FormData and auth
    console.log('📡 Testing with FormData and auth...')
    const formData = new FormData()
    formData.append('title', title || 'Test Notification')
    formData.append('body', messageBody || 'This is a test notification')
    formData.append('userId', userId || '1')
    
    const response3 = await fetch(`${BACKEND_URL}/notifications/create`, {
      method: 'POST',
      headers: {
        ...(authToken && { 'Authorization': `Bearer ${authToken}` })
      },
      body: formData,
    })
    
    console.log(`📥 Response 3 status: ${response3.status}`)
    
    if (response3.ok) {
      try {
        const responseText = await response3.text()
        const result = responseText.trim() ? responseText : 'Success'
        return NextResponse.json({ 
          success: true, 
          message: 'Notification sent successfully with FormData and auth',
          response: result 
        })
      } catch {
        return NextResponse.json({ 
          success: true, 
          message: 'Notification sent successfully with FormData and auth',
          response: 'Success'
        })
      }
    }
    
    // Test 4: Try without auth (fallback)
    console.log('📡 Testing without auth (fallback)...')
    const response4 = await fetch(`${BACKEND_URL}/notifications/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
      },
      body: JSON.stringify({
        title: title || 'Test Notification',
        body: messageBody || 'This is a test notification',
        userId: userId || '1'
      }),
    })
    
    console.log(`📥 Response 4 status: ${response4.status}`)
    
    if (response4.ok) {
      try {
        const responseText = await response4.text()
        const result = responseText.trim() ? JSON.parse(responseText) : { message: 'Success' }
        return NextResponse.json({ 
          success: true, 
          message: 'Notification sent successfully without auth (fallback)',
          response: result 
        })
      } catch {
        return NextResponse.json({ 
          success: true, 
          message: 'Notification sent successfully without auth (fallback)',
          response: { message: 'Success' }
        })
      }
    }
    
    // If all tests failed, return detailed error information
    const errorDetails = []
    
    if (!response1.ok) {
      try {
        const error1 = await response1.text()
        errorDetails.push(`Endpoint 1 (/notifications/create) with auth: ${response1.status} - ${error1}`)
      } catch {
        errorDetails.push(`Endpoint 1 (/notifications/create) with auth: ${response1.status} - Could not read error`)
      }
    }
    
    if (!response2.ok) {
      try {
        const error2 = await response2.text()
        errorDetails.push(`Endpoint 2 (/notification/create) with auth: ${response2.status} - ${error2}`)
      } catch {
        errorDetails.push(`Endpoint 2 (/notification/create) with auth: ${response2.status} - Could not read error`)
      }
    }
    
    if (!response3.ok) {
      try {
        const error3 = await response3.text()
        errorDetails.push(`Endpoint 3 (FormData) with auth: ${response3.status} - ${error3}`)
      } catch {
        errorDetails.push(`Endpoint 3 (FormData) with auth: ${response3.status} - Could not read error`)
      }
    }
    
    if (!response4.ok) {
      try {
        const error4 = await response4.text()
        errorDetails.push(`Endpoint 4 (no auth): ${response4.status} - ${error4}`)
      } catch {
        errorDetails.push(`Endpoint 4 (no auth): ${response4.status} - Could not read error`)
      }
    }
    
    return NextResponse.json({
      success: false,
      message: 'All notification endpoints failed',
      errors: errorDetails,
      suggestions: [
        'Check if the backend requires authentication (Authorization header)',
        'Verify the authentication token is valid and not expired',
        'Check if you have the correct permissions for this endpoint',
        'Verify the data format matches backend expectations',
        'Check if the backend is running and accessible',
        'Review the backend API documentation for authentication requirements'
      ]
    }, { status: 400 })
    
  } catch (error) {
    console.error('❌ Error testing notification:', error)
    
    return NextResponse.json(
      { 
        success: false,
        error: 'Test failed', 
        details: error instanceof Error ? error.message : 'Unknown error'
      },
      { status: 500 }
    )
  }
}
