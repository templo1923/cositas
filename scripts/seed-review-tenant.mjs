import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });
config();

const GRAPH_VERSION = "v26.0";
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const token = requireEnv("REVIEW_SYSTEM_USER_TOKEN");
const wabaId = requireEnv("REVIEW_WABA_ID");
const phoneNumberId = requireEnv("REVIEW_PHONE_NUMBER_ID");
const tenantUserId = requireEnv("REVIEW_TENANT_USER_ID");
const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
const appUrl = process.env.NEXT_PUBLIC_APP_URL ?? "https://easycoexistence.co";
const verifyToken = process.env.WHATSAPP_WEBHOOK_VERIFY_TOKEN;

if (process.env.REVIEW_SEED_CONFIRM !== "yes") {
  throw new Error(
    "Set REVIEW_SEED_CONFIRM=yes to confirm that you are seeding the dedicated review tenant."
  );
}

const graphGet = async (path, params = {}) => {
  const url = new URL(`${GRAPH}/${path}`);
  for (const [key, value] of Object.entries(params)) {
    url.searchParams.set(key, value);
  }
  url.searchParams.set("access_token", token);

  const response = await fetch(url);
  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(
      `Graph GET ${path} failed: ${data.error?.message ?? response.statusText}`
    );
  }

  return data;
};

const graphPost = async (path, body = {}) => {
  const response = await fetch(`${GRAPH}/${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ...body, access_token: token }),
  });
  const data = await response.json();

  if (!response.ok || data.error) {
    throw new Error(
      `Graph POST ${path} failed: ${data.error?.message ?? response.statusText}`
    );
  }

  return data;
};

const mask = (value) => (value ? `***${String(value).slice(-4)}` : "unknown");

const main = async () => {
  console.log("[Atendia] Reading test WABA and phone number from Meta...");

  const waba = await graphGet(wabaId, {
    fields: "id,name,currency,timezone_id,account_review_status",
  });
  const phone = await graphGet(phoneNumberId, {
    fields: "id,display_phone_number,verified_name,quality_rating,status,platform_type",
  });

  console.log("[Atendia] WABA:", waba.name ?? waba.id, "· status:", waba.account_review_status);
  console.log(
    "[Atendia] Phone:",
    mask(phone.display_phone_number),
    "·",
    phone.verified_name ?? "unnamed",
    "· status:",
    phone.status,
    "· platform:",
    phone.platform_type
  );

  const supabase = createClient(supabaseUrl, serviceRoleKey, {
    auth: { persistSession: false, autoRefreshToken: false },
  });

  const { error: connectionError } = await supabase
    .from("whatsapp_connections")
    .upsert(
      {
        user_id: tenantUserId,
        waba_id: wabaId,
        phone_number_id: phoneNumberId,
        display_phone_number: phone.display_phone_number ?? null,
        verified_name: phone.verified_name ?? null,
        access_token: token,
        is_active: true,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "waba_id,phone_number_id" }
    );

  if (connectionError) {
    throw new Error(`Could not save the review connection: ${connectionError.message}`);
  }

  console.log("[Atendia] Review connection saved in Supabase.");

  console.log("[Atendia] Subscribing the WABA to the app webhooks...");
  await graphPost(`${wabaId}/subscribed_apps`, {
    subscribed_fields: [
      "messages",
      "message_template_status_update",
      "account_update",
      "smb_message_echoes",
      "history",
      "smb_app_state_sync",
    ].join(","),
  });

  const subscriptions = await graphGet(`${wabaId}/subscribed_apps`);
  console.log(
    "[Atendia] Subscribed apps:",
    (subscriptions.data ?? []).map((item) => item.whatsapp_business_api_data?.id ?? "app").join(", ")
  );

  const templates = await graphGet(`${wabaId}/message_templates`, {
    fields: "name,status,language",
    limit: "100",
  });
  const helloWorld = (templates.data ?? []).find((template) => template.name === "hello_world");
  console.log(
    "[Atendia] Templates:",
    templates.data?.length ?? 0,
    "· hello_world:",
    helloWorld?.status ?? "not found"
  );

  if (verifyToken) {
    try {
      const handshakeUrl = new URL("/api/whatsapp/webhook", appUrl);
      handshakeUrl.searchParams.set("hub.mode", "subscribe");
      handshakeUrl.searchParams.set("hub.verify_token", verifyToken);
      handshakeUrl.searchParams.set("hub.challenge", "atendia-review");

      const response = await fetch(handshakeUrl);
      const body = await response.text();
      console.log(
        "[Atendia] Webhook handshake:",
        response.status,
        body === "atendia-review" ? "OK" : "unexpected response"
      );
    } catch (error) {
      console.log(
        "[Atendia] Webhook handshake could not be checked:",
        error instanceof Error ? error.message : error
      );
    }
  } else {
    console.log("[Atendia] WHATSAPP_WEBHOOK_VERIFY_TOKEN is not set; skipping handshake check.");
  }

  if (phone.status === "PENDING" && process.env.REVIEW_PHONE_PIN) {
    console.log("[Atendia] Registering the test phone number with REVIEW_PHONE_PIN...");
    await graphPost(`${phoneNumberId}/register`, {
      messaging_product: "whatsapp",
      pin: process.env.REVIEW_PHONE_PIN,
    });
    console.log("[Atendia] Test phone number registered.");
  } else if (phone.status === "PENDING") {
    console.log(
      "[Atendia] Phone status is PENDING. If the first send returns 133010, set REVIEW_PHONE_PIN in .env.local and run this script again."
    );
  }

  console.log("[Atendia] Done. Do not commit .env.local.");
};

main().catch((error) => {
  console.error("[Atendia] Seed failed:", error.message);
  process.exitCode = 1;
});
