import { type NextRequest } from "next/server";
import { updateSession } from "@/lib/middleware";

// Next.js 16 "proxy" (formerly middleware): runs before matching requests.
export async function proxy(request: NextRequest) {
    return updateSession(request);
}

export const config = {
    // Every path except Next.js internals and static files.
    matcher: [
        "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|ttf|woff2?)$).*)",
    ],
};
