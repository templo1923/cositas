import { config } from "dotenv";
import { createClient } from "@supabase/supabase-js";

config({ path: ".env.local" });
config();

const requireEnv = (name) => {
  const value = process.env[name];
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
};

const supabaseUrl = requireEnv("NEXT_PUBLIC_SUPABASE_URL");
const serviceRoleKey = requireEnv("SUPABASE_SERVICE_ROLE_KEY");
const email = requireEnv("REVIEW_USER_EMAIL").trim().toLowerCase();
const password = requireEnv("REVIEW_USER_PASSWORD");

if (process.env.REVIEW_SEED_CONFIRM !== "yes") {
  throw new Error(
    "Set REVIEW_SEED_CONFIRM=yes to confirm that you are creating the dedicated review user."
  );
}

if (password.length < 8) {
  throw new Error("REVIEW_USER_PASSWORD must be at least 8 characters.");
}

const supabase = createClient(supabaseUrl, serviceRoleKey, {
  auth: { persistSession: false, autoRefreshToken: false },
});

const findUserByEmail = async () => {
  let page = 1;
  const perPage = 200;

  while (true) {
    const { data, error } = await supabase.auth.admin.listUsers({ page, perPage });

    if (error) {
      throw new Error(`Could not list users: ${error.message}`);
    }

    const match = data.users.find((user) => user.email?.toLowerCase() === email);
    if (match) {
      return match;
    }

    if (data.users.length < perPage) {
      return null;
    }

    page += 1;
  }
};

const main = async () => {
  const existing = await findUserByEmail();
  let userId;

  if (existing) {
    userId = existing.id;
    const { error } = await supabase.auth.admin.updateUserById(userId, {
      password,
      email_confirm: true,
      user_metadata: {
        ...existing.user_metadata,
        review_user: true,
      },
    });

    if (error) {
      throw new Error(`Could not update the review user: ${error.message}`);
    }

    console.log("[Atendia] Existing review user updated.");
  } else {
    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { review_user: true, first_name: "Meta Reviewer" },
    });

    if (error) {
      throw new Error(`Could not create the review user: ${error.message}`);
    }

    userId = data.user.id;
    console.log("[Atendia] Review user created.");
  }

  const { error: profileError } = await supabase.from("profiles").upsert(
    {
      id: userId,
      first_name: "Meta Reviewer",
      company_name: "Atendia Review",
      role: "user",
      updated_at: new Date().toISOString(),
    },
    { onConflict: "id" }
  );

  if (profileError) {
    throw new Error(`Could not save the review profile: ${profileError.message}`);
  }

  console.log("[Atendia] Review user ready.");
  console.log("[Atendia] Email:", email);
  console.log("[Atendia] User ID (use as REVIEW_TENANT_USER_ID):", userId);
  console.log("[Atendia] The password stays in .env.local; do not paste it here or commit it.");
};

main().catch((error) => {
  console.error("[Atendia] Review user setup failed:", error.message);
  process.exitCode = 1;
});
