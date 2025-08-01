import type * as React from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { appConfig } from "@/config/app";
import { paths } from "@/paths";
import { logger } from "@/lib/default-logger";
import { createClient as createSupabaseClient } from "@/lib/supabase/server";
import { SplitLayout } from "@/components/auth/split-layout";
import { UpdatePasswordForm } from "@/components/auth/supabase/update-password-form";

export const metadata = { title: `Update password | Supabase | Auth | ${appConfig.name}` } satisfies Metadata;

export default async function Page(): Promise<React.JSX.Element> {
	const supabaseClient = await createSupabaseClient();
	const { data } = await supabaseClient.auth.getUser();

	if (!data.user) {
		logger.debug("[Update password] User is not authenticated, redirecting to sign in");
		redirect(paths.auth.supabase.signIn);
	}

	return (
		<SplitLayout>
			<UpdatePasswordForm />
		</SplitLayout>
	);
} 