import { redirect } from "@tanstack/react-router";
import { createMiddleware } from "@tanstack/react-start";
import { auth } from "./lib/auth";

export const authMiddleware = createMiddleware().server(
    async({ next, request }) => {
        const session = await auth.api.getSession({ headers: request.headers })

        if (!session) {
            throw redirect({ to: '/login' })
        }

        //Pass the userId (and user) to the context
        return await next({
            context: {
                userId: session.user.id,
                user: session.user
            }
        })
    }
)

export const guestMiddleware = createMiddleware().server(
    async({ next, request }) => {
        const session = await auth.api.getSession({ headers: request.headers })

        if (session) {
            throw redirect({ to: '/dashboard' }) 
        }

        return await next()
    }
)