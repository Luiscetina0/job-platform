import type * as React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { appConfig } from "@/config/app";
import { paths } from "@/paths";
import { logger } from "@/lib/default-logger";
import { createClient as createSupabaseClient } from "@/lib/supabase/server";

export const metadata = { title: `Callback | Supabase | Auth | ${appConfig.name}` } satisfies Metadata;

interface PageProps {
	searchParams: Promise<{ access_token?: string; refresh_token?: string; next?: string }>;
}

export default async function Page({ searchParams }: PageProps): Promise<React.JSX.Element> {
	const { access_token, refresh_token, next } = await searchParams;

	if (!access_token || !refresh_token) {
		logger.debug("[Callback] Missing tokens, redirecting to sign in");
		redirect(paths.auth.supabase.signIn);
	}

	const supabaseClient = await createSupabaseClient();

	const { error } = await supabaseClient.auth.setSession({
		access_token,
		refresh_token,
	});

	if (error) {
		logger.error("[Callback] Error setting session:", error);
		redirect(paths.auth.supabase.signIn);
	}

	const redirectTo = next ? decodeURIComponent(next) : paths.dashboard.overview;
	redirect(redirectTo);
} 