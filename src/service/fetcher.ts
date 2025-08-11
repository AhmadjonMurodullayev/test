"use server";
import { getLocale } from "next-intl/server";
import { revalidateTag } from "next/cache";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import pLimit from "p-limit";

interface FetchOptions extends RequestInit {
  headers?: HeadersInit;
}

export interface ErrorData {
  error: {
    message: string;
  };
}

// Define a generic FetchWrapper type
type FetchWrapper = <T>(
  url: string,
  options?: FetchOptions,
  revalidate?: string
) => Promise<T>;

const limit = pLimit(3);

const fetchWrapper: FetchWrapper = async <T>(
  url: string,
  options: FetchOptions = {},
  revalidate?: string
): Promise<T> => {
  return limit(async () => {
    const token = cookies().get("accessToken")?.value;
    const lang = await getLocale();
    const secret = process.env.DEV_IC as string;

    const defaultHeaders: HeadersInit = {
      "device-uid": `${secret}`,
      "Accept-Language": `${lang}`,
      "content-language": `${lang}`,
    };

    if (token) {
      defaultHeaders["Authorization"] = `Bearer ${token}`;
    }

    if (options.body instanceof FormData) {
      delete defaultHeaders["Content-Type"];
    } else {
      defaultHeaders["Content-Type"] = "application/json";
    }

    const baseUrl = process.env.BACKEND_BASE_URL as string;
    const response = await fetch(`${baseUrl}${url}`, {
      ...options,
      headers: {
        ...defaultHeaders,
        ...options.headers,
      },
    });

    if (!response.ok) {
      const errorData = await response?.json();

      if (response.status === 401) {
        const token = cookies().get("accessToken")?.value;
        const type = cookies().get("type")?.value;
        if (token && type) {
          cookies().delete("accessToken");
          cookies().delete("type");
        }
        redirect("/register?step=1");
      }

      if (response.status > 401 && options.method === "GET") {
        throw new Error(errorData.error?.message);
      }

      return errorData;
    }

    if (revalidate) {
      revalidateTag(revalidate);
    }

    return response?.json() as Promise<T>;
  });
};

export default fetchWrapper;
