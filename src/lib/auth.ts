import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { db } from "../../db/drizzle";
import { tanstackStartCookies } from "better-auth/tanstack-start";

export const auth = betterAuth({
    database: drizzleAdapter(db, {
        provider: "pg",
    }),
    
    // emailAndPassword: {
    //     enabled: true,
    //     autoSignIn: true,
    // },

    socialProviders: {
        google: {
            clientId: process.env.GOOGLE_CLIENT_ID as string,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET as string,
        },
        github: {
            clientId: process.env.GITHUB_CLIENT_ID as string,
            clientSecret: process.env.GITHUB_CLIENT_SECRET as string,
        }
    },

    user: {
        changeEmail: {
            enabled: true,
        }
    },

    session: {
        expiresIn: 60 * 60 * 24 * 30, 
        updateAge: 60 * 60 * 24 * 1,
        cookieCache: {
            enabled: true,
            maxAge: 5 * 60, 
        },
    },

    plugins: [tanstackStartCookies()]
});