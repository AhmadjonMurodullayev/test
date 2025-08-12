import { NextResponse } from 'next/server'

const BACKEND_URL = 'https://api-auction.tenzorsoft.uz'

// Define proper types for the test results
interface TestResult {
  status: number
  ok: boolean
  headers: { [k: string]: string }
  error?: string
}

interface TestResults {
  timestamp: string
  backendUrl: string
  tests: {
    usersEndpoint: TestResult
    formDataEndpoint: TestResult
    jsonEndpoint: TestResult
    altFormDataEndpoint: TestResult
    altJsonEndpoint: TestResult
    altFieldsEndpoint: TestResult
  }
}

export async function GET() {
  try {
    console.log('🧪 Testing backend connectivity...')
    
    // Test 1: Simple GET request to users endpoint
    console.log('📡 Testing GET /user/getAllUsers...')
    const usersResponse = await fetch(`${BACKEND_URL}/user/getAllUsers`, {
      method: 'GET',
      headers: {
        'Accept': 'application/json',
        'User-Agent': 'RealTimeNotificationApp/1.0',
      },
    })
    
    console.log(`📥 Users endpoint status: ${usersResponse.status}`)
    
    // Test 2: Test notification endpoint with FormData (most common for POST)
    console.log('📡 Testing POST /notifications/create with FormData...')
    const formData = new FormData()
    formData.append('title', 'Test Notification')
    formData.append('body', 'This is a test notification')
    formData.append('userId', '1')
    
    const formDataResponse = await fetch(`${BACKEND_URL}/notifications/create`, {
      method: 'POST',
      body: formData,
    })
    
    console.log(`📥 FormData notification endpoint status: ${formDataResponse.status}`)
    
    // Test 3: Test notification endpoint with JSON
    console.log('📡 Testing POST /notifications/create with JSON...')
    const jsonResponse = await fetch(`${BACKEND_URL}/notifications/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'RealTimeNotificationApp/1.0',
      },
      body: JSON.stringify({
        title: 'Test Notification',
        body: 'This is a test notification',
        userId: '1'
      }),
    })
    
    console.log(`📥 JSON notification endpoint status: ${jsonResponse.status}`)
    
    // Test 4: Test alternative endpoint with FormData
    console.log('📡 Testing POST /notification/create with FormData...')
    const altFormDataResponse = await fetch(`${BACKEND_URL}/notification/create`, {
      method: 'POST',
      body: formData,
    })
    
    console.log(`📥 Alternative FormData endpoint status: ${altFormDataResponse.status}`)
    
    // Test 5: Test alternative endpoint with JSON
    console.log('📡 Testing POST /notification/create with JSON...')
    const altJsonResponse = await fetch(`${BACKEND_URL}/notification/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'RealTimeNotificationApp/1.0',
      },
      body: JSON.stringify({
        title: 'Test Notification',
        body: 'This is a test notification',
        userId: '1'
      }),
    })
    
    console.log(`📥 Alternative JSON endpoint status: ${altJsonResponse.status}`)
    
    // Test 6: Try with different field names
    console.log('📡 Testing POST /notifications/create with alternative field names...')
    const altFieldsResponse = await fetch(`${BACKEND_URL}/notifications/create`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json',
        'User-Agent': 'RealTimeNotificationApp/1.0',
      },
      body: JSON.stringify({
        notificationTitle: 'Test Notification',
        notificationBody: 'This is a test notification',
        targetUserId: '1'
      }),
    })
    
    console.log(`📥 Alternative field names endpoint status: ${altFieldsResponse.status}`)
    
    // Collect results with proper typing
    const results: TestResults = {
      timestamp: new Date().toISOString(),
      backendUrl: BACKEND_URL,
      tests: {
        usersEndpoint: {
          status: usersResponse.status,
          ok: usersResponse.ok,
          headers: Object.fromEntries(usersResponse.headers.entries())
        },
        formDataEndpoint: {
          status: formDataResponse.status,
          ok: formDataResponse.ok,
          headers: Object.fromEntries(formDataResponse.headers.entries())
        },
        jsonEndpoint: {
          status: jsonResponse.status,
          ok: jsonResponse.ok,
          headers: Object.fromEntries(jsonResponse.headers.entries())
        },
        altFormDataEndpoint: {
          status: altFormDataResponse.status,
          ok: altFormDataResponse.ok,
          headers: Object.fromEntries(altFormDataResponse.headers.entries())
        },
        altJsonEndpoint: {
          status: altJsonResponse.status,
          ok: altJsonResponse.ok,
          headers: Object.fromEntries(altJsonResponse.headers.entries())
        },
        altFieldsEndpoint: {
          status: altFieldsResponse.status,
          ok: altFieldsResponse.ok,
          headers: Object.fromEntries(altFieldsResponse.headers.entries())
        }
      }
    }
    
    // Try to get response bodies for failed requests
    const endpoints = [
      { name: 'formDataEndpoint', response: formDataResponse },
      { name: 'jsonEndpoint', response: jsonResponse },
      { name: 'altFormDataEndpoint', response: altFormDataResponse },
      { name: 'altJsonEndpoint', response: altJsonResponse },
      { name: 'altFieldsEndpoint', response: altFieldsResponse }
    ]
    
    for (const endpoint of endpoints) {
      if (!endpoint.response.ok) {
        try {
          const errorText = await endpoint.response.text()
          const testResult = results.tests[endpoint.name as keyof typeof results.tests]
          testResult.error = errorText
        } catch {
          const testResult = results.tests[endpoint.name as keyof typeof results.tests]
          testResult.error = 'Could not read error response'
        }
      }
    }
    
    console.log('🧪 Backend test results:', results)
    
    return NextResponse.json(results)
    
  } catch (error) {
    console.error('❌ Error testing backend:', error)
    
    return NextResponse.json(
      { 
        error: 'Backend test failed', 
        details: error instanceof Error ? error.message : 'Unknown error',
        timestamp: new Date().toISOString()
      },
      { status: 500 }
    )
  }
}
