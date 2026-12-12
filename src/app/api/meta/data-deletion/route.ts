import crypto from "node:crypto";

import { NextRequest, NextResponse } from "next/server";

import {
  createDataDeletionRequest,
  findSupabaseUserIdByMetaUserId,
  purgeUserWhatsAppData,
} from "@/utils/data-deletion";
import { parseSignedRequest } from "@/utils/meta-signed-request";

const DATA_DELETION_URL = `${process.env.NEXT_PUBLIC_APP_URL ?? "https://atendia-cositas.vercel.app"}/data-deletion`;

async function readDeletionPayload(request: NextRequest) {
  const contentType = request.headers.get("content-type") ?? "";

  if (request.method === "GET") {
    return {
      signedRequest: request.nextUrl.searchParams.get("signed_request"),
      email: request.nextUrl.searchParams.get("email"),
    };
  }

  if (contentType.includes("application/x-www-form-urlencoded")) {
    const formData = await request.formData();
    const signedRequest = formData.get("signed_request");
    const email = formData.get("email");

    return {
      signedRequest: typeof signedRequest === "string" ? signedRequest : null,
      email: typeof email === "string" ? email : null,
    };
  }

  if (contentType.includes("application/json")) {
    const body = await request.json().catch(() => null);

    return {
      signedRequest: typeof body?.signed_request === "string" ? body.signed_request : null,
      email: typeof body?.email === "string" ? body.email : null,
    };
  }

  const bodyText = await request.text().catch(() => "");
  const params = new URLSearchParams(bodyText);

  return {
    signedRequest: params.get("signed_request"),
    email: params.get("email"),
  };
}

async function handleDataDeletion(request: NextRequest) {
  const { signedRequest, email } = await readDeletionPayload(request);

  if (signedRequest) {
    const appSecret = process.env.FACEBOOK_APP_SECRET;

    if (!appSecret) {
      return NextResponse.json(
        { error: "FACEBOOK_APP_SECRET is not configured." },
        { status: 500 }
      );
    }

    let metaUserId: string | null = null;

    try {
      const payload = parseSignedRequest(signedRequest, appSecret);
      metaUserId = payload.user_id ?? null;
    } catch (error) {
      console.warn("[Atendia] Could not validate data deletion signed_request:", error);
      return NextResponse.json({ error: "Invalid signed_request." }, { status: 400 });
    }

    if (metaUserId) {
      const userId = await findSupabaseUserIdByMetaUserId(metaUserId);

      if (userId) {
        await purgeUserWhatsAppData(userId);
      }
    }

    return NextResponse.json({
      url: DATA_DELETION_URL,
      confirmation_code: crypto.randomUUID(),
    });
  }

  if (email) {
    const normalizedEmail = email.trim().toLowerCase();

    if (!/^\S+@\S+\.\S+$/.test(normalizedEmail)) {
      return NextResponse.json({ error: "A valid email is required." }, { status: 400 });
    }

    const confirmationCode = crypto.randomUUID();
    await createDataDeletionRequest(normalizedEmail, "public-data-deletion-page", confirmationCode);

    return NextResponse.json({
      success: true,
      confirmation_code: confirmationCode,
      message:
        "Solicitud registrada. Si el correo está asociado a una cuenta, el equipo verificará y procesará la eliminación.",
    });
  }

  return NextResponse.json(
    { error: "A signed_request or email is required." },
    { status: 400 }
  );
}

export async function GET(request: NextRequest) {
  try {
    return await handleDataDeletion(request);
  } catch (error) {
    console.error("[Atendia] Data deletion GET failed:", error);
    return NextResponse.json(
      { error: "Failed to process data deletion callback." },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    return await handleDataDeletion(request);
  } catch (error) {
    console.error("[Atendia] Data deletion POST failed:", error);
    return NextResponse.json(
      { error: "Failed to process data deletion callback." },
      { status: 500 }
    );
  }
}
