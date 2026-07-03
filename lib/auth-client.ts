import { createAuthClient } from "better-auth/client";
import { inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "@/lib/auth"; // your server auth

export const authClient = createAuthClient({
  plugins: [
    inferAdditionalFields<typeof auth>(), // ← this pulls in phone and any other additional fields
  ],
});

export const { signIn, signUp, signOut, useSession } = authClient;