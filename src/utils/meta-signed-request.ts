import crypto from "node:crypto";

import { NextRequest } from "next/server";

export interface MetaSignedRequestPayload {
  user_id?: string;
  algorithm?: string;
  issued_at?: number;
  [key: string]: unknown;
}

function decodeBase64Url(value: string) {
  const normalized = value.replace(/-/g, "+").replace(/_/g, "/");
  const padded = normalized.padEnd(
    normalized.length + ((4 - (normalized.length % 4)) % 4),
    "="
  );
  return Buffer.from(padded, "base64");
}

export function parseSignedRequest(
  signedRequest: string,
  appSecret: string
): MetaSignedRequestPayload {
  const [encodedSignature, payload] = signedRequest.split(".", 2);

  if (!encodedSignature || !payload) {
    throw new Error("Invalid signed_request format");
  }

  const expectedSignature = crypto
    .createHmac("sha256", appSecret)
    .update(payload)
    .digest();

  const providedSignature = decodeBase64Url(encodedSignature);

  if (
    providedSignature.length !== expectedSignature.length ||
    !crypto.timingSafeEqual(providedSignature, expectedSignature)
  ) {
    throw new Error("Invalid signed_request signature");
  }

  return JSON.parse(decodeBase64Url(payload).toString("utf-8")) as MetaSignedRequestPayload;
}

export async function extractSignedRequest(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";

  if (request.method === "GET") {
    return request.nextUrl.searchParams.get("signed_request");
  }

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    const value = formData.get("signed_request");
    return typeof value === "string" ? value : null;
  }

  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => null);
    return typeof body?.signed_request === "string" ? body.signed_request : null;
  }

  const bodyText = await request.text().catch(() => "");

  if (!bodyText) {
    return null;
  }

  const searchParams = new URLSearchParams(bodyText);
  return searchParams.get("signed_request");
}
