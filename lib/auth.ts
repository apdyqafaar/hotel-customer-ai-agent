import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "@/db"; // your drizzle instance
import { authSchema } from "@/db/schema";

export const auth = betterAuth({
  database: drizzleAdapter(db, {
    provider: "pg", // or "mysql", "sqlite"
    schema:authSchema,
  }),
  emailAndPassword: {
    enabled: true,
    autoSignIn:false
    
  },
  user:{
    additionalFields:{
         phone: {
        type: "string", // or "string | null" if it's optional
        required: false, // set to true if you want to force it
      },
    }
  }
});
