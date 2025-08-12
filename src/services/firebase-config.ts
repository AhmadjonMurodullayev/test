"use client"

import { initializeApp, type FirebaseApp } from "firebase/app"
import { getMessaging, getToken, onMessage, type Messaging } from "firebase/messaging"

const firebaseConfig = {
  apiKey: "AIzaSyBRfSRHUszwxuoQuDNfWgpakrMS6IWOmMA",
  authDomain: "auction-e9696.firebaseapp.com",
  projectId: "auction-e9696",
  storageBucket: "auction-e9696.firebasestorage.app",
  messagingSenderId: "714963113012",
  appId: "1:714963113012:web:4abf85c9bebbefdf8f2661",
  measurementId: "G-F45ME0EVE6",
}

const VAPID_KEY = "BND5ym5-wvp3EIYvvOpdiDxDle9Wbp3mZhlqZvEwjSSxIPzWZ-MIFN61skPhmUVTRHkBjfBj7AkahbYDDNP9arU"

let app: FirebaseApp | null = null
let messaging: Messaging | null = null

// Initialize Firebase only on client side
if (typeof window !== "undefined") {
  try {
    app = initializeApp(firebaseConfig)
    messaging = getMessaging(app)
    console.log("✅ Firebase initialized successfully")
  } catch {
    console.error("❌ Firebase initialization failed")
  }
}

export const requestNotificationPermission = async (userId: string) => {
  if (typeof window === "undefined") {
    console.log("⚠️ Not in browser environment")
    return null
  }

  if (!messaging) {
    console.error("❌ Firebase messaging not initialized")
    throw new Error("Firebase messaging not available")
  }

  try {
    console.log("🔔 Requesting notification permission...")
    
    // Register service worker if not already registered
    let registration
    try {
      registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js", {
        scope: "/firebase-cloud-messaging-push-scope",
      })
      console.log("✅ Service Worker registered with scope:", registration.scope)
    } catch {
      console.log("⚠️ Service Worker registration failed, trying alternative scope...")
      try {
        registration = await navigator.serviceWorker.register("/firebase-messaging-sw.js", {
          scope: "/",
        })
        console.log("✅ Service Worker registered with root scope:", registration.scope)
      } catch (altError) {
        console.error("❌ Service Worker registration failed:", altError)
        throw new Error("Service Worker registration failed")
      }
    }

    // Note: useServiceWorker is deprecated and no longer needed in modern Firebase
    // The service worker is automatically used when registered
    console.log("✅ Service Worker registered and ready for Firebase Messaging")

    // Request notification permission
    const permission = await Notification.requestPermission()
    console.log("🔔 Notification permission result:", permission)
    
    if (permission === "granted") {
      console.log("✅ Notification permission granted, getting FCM token...")
      
      const token = await getToken(messaging, { vapidKey: VAPID_KEY })
      console.log("✅ FCM token obtained:", token ? "Yes" : "No")
      
      if (token) {
        // Save token to backend
        try {
          const response = await fetch("/api/cors-proxy", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              endpoint: "/notification/setFirebaseToken",
              method: "POST",
              data: { token, userId }
            }),
          })
          
          if (response.ok) {
            console.log("✅ FCM token saved to backend successfully")
          } else {
            console.warn("⚠️ Failed to save FCM token to backend:", response.status)
          }
        } catch {
          console.warn("⚠️ Error saving FCM token to backend")
        }
        
        return token
      } else {
        throw new Error("Failed to get FCM token")
      }
    } else if (permission === "denied") {
      throw new Error("Notification permission denied by user")
    } else {
      throw new Error("Notification permission not granted")
    }
  } catch (error) {
    console.error("❌ Error getting FCM token:", error)
    throw error
  }
}

export const onMessageListener = () => {
  if (typeof window === "undefined" || !messaging) {
    console.log("⚠️ onMessageListener called in invalid environment")
    return Promise.resolve()
  }

  return new Promise((resolve) => {
    try {
      onMessage(messaging, (payload) => {
        console.log("📱 Foreground message received:", payload)
        resolve(payload)
      })
    } catch {
      console.error("❌ Error setting up message listener")
      resolve(null)
    }
  })
}

export const isFirebaseAvailable = () => {
  return typeof window !== "undefined" && !!messaging
}

export const getFirebaseMessaging = () => {
  return messaging
}
