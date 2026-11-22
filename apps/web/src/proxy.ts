import { clerkMiddleware, createRouteMatcher } from "@clerk/nextjs/server";
import { NextResponse } from "next/server";

const isProtectedRoute = createRouteMatcher(["/notes(.*)"]);

export default clerkMiddleware(async (auth, request) => {
  if (isProtectedRoute(request)) {
    await auth.protect();
  }

  return NextResponse.next();
});

// Clerk only runs where it is needed: the notes example. The Gunsemble pages
// and its /api routes are public and must work without any Clerk configuration.
export const config = {
  matcher: ["/notes(.*)"],
};
