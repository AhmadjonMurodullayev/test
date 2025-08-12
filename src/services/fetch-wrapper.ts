"use server"
import { revalidateTag } from "next/cache"
import { cookies } from "next/headers"
import { redirect } from "next/navigation"

interface FetchOptions extends RequestInit {
  headers?: HeadersInit
}

export interface ErrorData {
  error: {
    message: string
  }
}

type FetchWrapper = <T>(url: string, options?: FetchOptions, revalidate?: string) => Promise<T>

const fetchWrapper: FetchWrapper = async <T>(
  url: string,
  options: FetchOptions = {},
  revalidate?: string
)
: Promise<T> =>
{
  const token = (await cookies()).get("accessToken")?.value
  const secret = process.env.DEV_IC as string

  const defaultHeaders: HeadersInit = {
    "device-uid": `${secret}`,
  }

  if (token) {
    defaultHeaders["Authorization"] = `Bearer ${token}`
  }

  if (options.body instanceof FormData) {
    delete defaultHeaders["Content-Type"]
  } else {
    defaultHeaders["Content-Type"] = "application/json"
  }

  const baseUrl = process.env.BACKEND_BASE_URL as string
  const response = await fetch(`${baseUrl}${url}`, {
    ...options,
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  })

  if (!response.ok) {
    const errorData = await response?.json()

    if (response.status === 401) {
      const cookiesStore = await cookies()
      const token = cookiesStore.get("accessToken")?.value
      const type = cookiesStore.get("type")?.value
      if (token && type) {
        cookiesStore.delete("accessToken")
        cookiesStore.delete("type")
      }
      redirect("/login")
    }

    if (response.status > 401 && options.method === "GET") {
      throw new Error(errorData.error?.message)
    }

    return errorData;
  }

  if (revalidate) {
    revalidateTag(revalidate)
  }

  return response?.json() as Promise<T>;
}

export default fetchWrapper
