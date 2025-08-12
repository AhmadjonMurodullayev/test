import { type NextRequest, NextResponse } from "next/server"
import { apiService } from "@/services/api"

export async function POST(request: NextRequest) {
  try {
    const { token, userId } = await request.json()

    await apiService.saveFCMToken(token, userId)

    return NextResponse.json({ success: true })
  } catch {
    return NextResponse.json({ error: "Failed to save FCM token" }, { status: 500 })
  }
}
