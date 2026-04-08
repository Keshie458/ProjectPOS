import { clerkMiddleware, clerkClient, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isPublicRoute = createRouteMatcher(["/sign-in(.*)", "/sign-up(.*)"]);

export default clerkMiddleware(async (auth, req) => {
    // 1. If not logged in and not a public route, require authentication
    if (!isPublicRoute(req)) {
        await auth.protect();
    }

    // 2. Protect the Inventory page — admin only
    if (req.nextUrl.pathname.startsWith("/inventory")) {
        const { userId } = await auth();
        if (!userId) {
            return NextResponse.redirect(new URL("/", req.url));
        }
        const client = await clerkClient();
        const user = await client.users.getUser(userId);
        const role = (user.publicMetadata as { role?: string })?.role;
        if (role !== "admin") {
            // If not admin, redirect them back to the POS
            return NextResponse.redirect(new URL("/", req.url));
        }
    }
});

export const config = {
    matcher: ["/((?!.+\\.[\\w]+$|_next).*)", "/", "/(api|trpc)(.*)"],
};