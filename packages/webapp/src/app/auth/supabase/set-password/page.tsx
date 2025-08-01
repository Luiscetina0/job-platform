import type * as React from "react";
import type { Metadata } from "next";

import { appConfig } from "@/config/app";
import { SplitLayout } from "@/components/auth/split-layout";
import { SetPasswordForm } from "@/components/auth/supabase/set-password-form";

export const metadata = { title: `Set password | Supabase | Auth | ${appConfig.name}` } satisfies Metadata;

export default async function Page(): Promise<React.JSX.Element> {
	// Note: Users coming from invite links may have tokens in URL that need to be processed
	// The SetPasswordForm component will handle session verification
	
	return (
		<SplitLayout>
			<SetPasswordForm />
		</SplitLayout>
	);
}