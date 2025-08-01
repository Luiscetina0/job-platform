import "server-only";

import { NextResponse, type NextRequest } from "next/server";
import { createServerClient } from "@supabase/ssr";

import { paths } from "@/paths";
import { logger } from "@/lib/default-logger";
import { getAppUrl } from "@/lib/get-app-url";

export async function middleware(req: NextRequest): Promise<NextResponse> {
	let res = NextResponse.next({ request: req });

	const supabaseClient = createServerClient(
		process.env.NEXT_PUBLIC_SUPABASE_URL!,
		process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
		{
			cookies: {
				getAll() {
					return req.cookies.getAll();
				},
				setAll(cookiesToSet) {
					for (const { name, value } of cookiesToSet) {
						req.cookies.set(name, value);
					}

					res = NextResponse.next({ request: req });

					for (const { name, value, options } of cookiesToSet) {
						res.cookies.set(name, value, options);
					}
				},
			},
		}
	);

	console.log(`Middleware: Processing request to ${req.nextUrl.pathname}`);
	
	if (req.nextUrl.pathname.startsWith("/dashboard")) {
		console.log(`Middleware: Dashboard access attempt detected`);
		try {
			const { data } = await supabaseClient.auth.getUser();
			console.log(`Middleware: getUser result - user exists: ${!!data.user}`);
			
			if (!data.user) {
				console.log(`Middleware: No user found, redirecting to sign-in`);
				const redirectTo = new URL(paths.auth.supabase.signIn, getAppUrl());
				return NextResponse.redirect(redirectTo);
			}

			// Check if user has completed password setup
			// Method 1: Check if user has ever signed in (last_sign_in_at exists)
			// Method 2: Check user metadata for password_set flag
			// Method 3: Check if user was invited but hasn't confirmed password
			
			const user = data.user;
			const userMetadata = user.user_metadata || {};
			const appMetadata = user.app_metadata || {};
			
			console.log(`Middleware: Checking user ${user.email}`, {
				lastSignIn: user.last_sign_in_at,
				emailConfirmed: user.email_confirmed_at,
				invitedAt: user.invited_at,
				userMetadata,
				appMetadata
			});

			// More comprehensive security check for invite flow
			const wasInvited = !!user.invited_at;
			const hasSignedIn = !!user.last_sign_in_at;
			const passwordNotSet = userMetadata.password_set !== true;
			const isFromInviteFlow = userMetadata.created_from === 'payload_hook' || userMetadata.created_from === 'resend_invite';
			const emailConfirmedViaInvite = !!user.email_confirmed_at && !hasSignedIn;
			
			console.log('Security check details:', {
				wasInvited,
				hasSignedIn,
				passwordNotSet,
				isFromInviteFlow,
				emailConfirmedViaInvite,
				createdFrom: userMetadata.created_from,
				password_set_flag: userMetadata.password_set,
				user_status_in_metadata: userMetadata.status
			});
			
			// Only block users who are genuinely incomplete
			// Key insight: If user has last_sign_in_at, they've successfully authenticated with a password
			// If they don't have last_sign_in_at but have email_confirmed_at, they clicked magic link but never set password
			
			// More nuanced logic to avoid blocking legitimate users
			const isLegacyUser = !isFromInviteFlow; // Users created before our invite system
			const hasActuallySignedIn = user.last_sign_in_at && user.email_confirmed_at;
			
			// For invite flow users, password_set flag is the only reliable indicator
			// because clicking magic link creates last_sign_in_at even without setting password
			const isIncompleteInviteUser = isFromInviteFlow && passwordNotSet;
			
			const needsPasswordSetup = isIncompleteInviteUser;
			
			console.log('Final decision variables:', {
				isLegacyUser,
				hasActuallySignedIn,
				isIncompleteInviteUser,
				needsPasswordSetup,
				invitedAt: user.invited_at,
				lastSignInAt: user.last_sign_in_at,
				comparison: user.invited_at && user.last_sign_in_at ? 
					`invited_at (${user.invited_at}) > last_sign_in_at (${user.last_sign_in_at})? ${user.invited_at > user.last_sign_in_at}` : 
					'timestamps comparison not applicable'
			});
			
			if (needsPasswordSetup) {
				console.log(`❌ BLOCKED: User ${user.email} needs to complete password setup, redirecting`);
				const redirectTo = new URL('/auth/supabase/set-password', getAppUrl());
				return NextResponse.redirect(redirectTo);
			}
			
			console.log(`✅ ALLOWED: User ${user.email} passed security checks, allowing dashboard access`);

		} catch (middlewareError) {
			console.error('Middleware: Error during auth check:', middlewareError);
			// If there's an error, redirect to sign-in for safety
			const redirectTo = new URL(paths.auth.supabase.signIn, getAppUrl());
			return NextResponse.redirect(redirectTo);
		}
	}

	return res;
}