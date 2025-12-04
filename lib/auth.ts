import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { nextCookies } from "better-auth/next-js";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "user",
        input: false, // Don't allow users to set role during signup
      },
      status: {
        type: "string",
        required: false,
        defaultValue: "active",
        input: false,
      },
      memberId: {
        type: "string",
        required: false,
        input: false,
      },
      maxItems: {
        type: "number",
        required: false,
        defaultValue: 5,
        input: false,
      },
    },
  },
  plugins: [nextCookies()],
});
