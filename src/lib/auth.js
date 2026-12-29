import { i18n, locales } from "@better-auth/i18n";
import { PrismaPg } from "@prisma/adapter-pg";
import { getSecret } from "astro:env/server";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin } from "better-auth/plugins";

import Config from "@src/config/general.json";
import { logMailError, sendMail } from "@src/lib/mailer";

import { PrismaClient } from "../../prisma/generated/client";

const adapter = new PrismaPg({
  connectionString: getSecret("DATABASE_URL"),
});

const prisma = new PrismaClient({ adapter });

export const auth = betterAuth({
  appName: Config.title,
  baseURL: getSecret("BETTER_AUTH_URL"),
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    requireEmailVerification: true,
    autoSignIn: true,
    sendResetPassword: async ({ user, url }) => {
      try {
        await sendMail({
          to: { email: user.email, name: user.name },
          subject: "Reimposta la tua password",
          html: `<p>Clicca <a href="${url}">qui</a> per reimpostare la tua password.</p>`,
        });
      } catch (error) {
        logMailError("sendResetPassword error:", error);
        throw error;
      }
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    autoSignInAfterVerification: true,
    sendVerificationEmail: async ({ user, url }) => {
      try {
        await sendMail({
          to: { email: user.email, name: user.name },
          subject: "Verifica il tuo indirizzo email",
          html: `<p>Clicca <a href="${url}">qui</a> per verificare il tuo indirizzo email.</p>`,
        });
      } catch (error) {
        logMailError("sendVerificationEmail error:", error);
        throw error;
      }
    },
  },
  socialProviders: {
    google: {
      clientId: getSecret("GOOGLE_AUTH_CLIENT_ID"),
      clientSecret: getSecret("GOOGLE_AUTH_CLIENT_SECRET"),
    },
  },
  user: {
    deleteUser: { enabled: true },
    changeEmail: { enabled: true },
  },
  plugins: [
    admin(),
    i18n({
      defaultLocale: "it",
      translations: { it: locales.it },
    }),
  ],
});

/**
 * Returns the authenticated user for a request, or null when unauthenticated.
 * @param {Request} request
 * @returns {Promise<{ id: string, role?: string | null } | null>}
 */
export async function getSessionUser(request) {
  const session = await auth.api
    .getSession({ headers: request.headers })
    .catch(() => null);
  return session?.user ?? null;
}
