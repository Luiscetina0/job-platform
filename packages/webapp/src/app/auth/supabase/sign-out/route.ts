import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { getAppUrl } from "@/lib/get-app-url";
import { createClient } from "@/lib/supabase/server";
import { logger } from "@/lib/default-logger";

export async function GET(): Promise<NextResponse> {
	try {
		const supabaseClient = await createClient();
		const { error } = await supabaseClient.auth.signOut();
		
		if (error) {
			logger.error("Sign out error:", error);
		}
		
		// Get all cookies to clear Supabase auth cookies
		const cookieStore = await cookies();
		const allCookies = cookieStore.getAll();
		
		// Create redirect response
		const redirectUrl = getAppUrl().toString();
		const response = NextResponse.redirect(redirectUrl);
		
		// Clear all Supabase-related cookies
		allCookies.forEach(cookie => {
			if (cookie.name.startsWith('sb-') || cookie.name.includes('supabase')) {
				response.cookies.delete(cookie.name);
				response.cookies.set(cookie.name, '', {
					expires: new Date(0),
					path: '/',
					domain: cookie.domain,
					secure: true,
					httpOnly: true,
					sameSite: 'lax'
				});
			}
		});
		
		// Also manually clear common Supabase cookie names
		const commonCookieNames = [
			'sb-access-token',
			'sb-refresh-token',
			'supabase-auth-token',
			'supabase.auth.token'
		];
		
		commonCookieNames.forEach(cookieName => {
			response.cookies.delete(cookieName);
			response.cookies.set(cookieName, '', {
				expires: new Date(0),
				path: '/',
				secure: true,
				httpOnly: true,
				sameSite: 'lax'
			});
		});
		
		logger.debug("User signed out successfully, redirecting to:", redirectUrl);
		return response;
		
	} catch (error) {
		logger.error("Sign out process failed:", error);
		// Even if sign out fails, redirect to home page
		return NextResponse.redirect(getAppUrl().toString());
	}
}