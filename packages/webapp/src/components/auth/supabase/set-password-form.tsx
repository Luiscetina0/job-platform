"use client";

import * as React from "react";
import RouterLink from "next/link";
import { useRouter } from "next/navigation";
import { zodResolver } from "@hookform/resolvers/zod";
import Alert from "@mui/material/Alert";
import Box from "@mui/material/Box";
import Button from "@mui/material/Button";
import FormControl from "@mui/material/FormControl";
import FormHelperText from "@mui/material/FormHelperText";
import InputLabel from "@mui/material/InputLabel";
import OutlinedInput from "@mui/material/OutlinedInput";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { SupabaseClient } from "@supabase/supabase-js";
import { Controller, useForm } from "react-hook-form";
import { z as zod } from "zod";

import { paths } from "@/paths";
import { createClient as createSupabaseClient } from "@/lib/supabase/browser";
import { DynamicLogo } from "@/components/core/logo";

const schema = zod
	.object({
		password: zod.string().min(6, { message: "Password should be at least 6 characters" }),
		confirmPassword: zod.string(),
	})
	.refine((data) => data.password === data.confirmPassword, {
		message: "Passwords don't match",
		path: ["confirmPassword"],
	});

type Values = zod.infer<typeof schema>;

const defaultValues = { password: "", confirmPassword: "" } satisfies Values;

export function SetPasswordForm(): React.JSX.Element {
	const [supabaseClient] = React.useState<SupabaseClient>(createSupabaseClient());

	const router = useRouter();

	// Handle session establishment from URL parameters on component mount
	React.useEffect(() => {
		const handleAuthCallback = async () => {
			const hashParams = new URLSearchParams(window.location.hash.substring(1));
			const accessToken = hashParams.get('access_token');
			const refreshToken = hashParams.get('refresh_token');
			const tokenType = hashParams.get('token_type');

			console.log('URL hash params:', { accessToken: !!accessToken, refreshToken: !!refreshToken, tokenType });

			if (accessToken && refreshToken) {
				console.log('Setting session from URL parameters');
				const { error } = await supabaseClient.auth.setSession({
					access_token: accessToken,
					refresh_token: refreshToken,
				});

				if (error) {
					console.error('Error setting session:', error);
				} else {
					console.log('Session established successfully');
					setSessionReady(true);
				}
			} else {
				// Check if session already exists
				const { data } = await supabaseClient.auth.getSession();
				if (data.session) {
					console.log('Existing session found');
					setSessionReady(true);
				} else {
					console.log('No session found');
				}
			}
		};

		handleAuthCallback();
	}, [supabaseClient]);

	const [isPending, setIsPending] = React.useState<boolean>(false);
	const [sessionReady, setSessionReady] = React.useState<boolean>(false);

	const {
		control,
		handleSubmit,
		setError,
		formState: { errors },
	} = useForm<Values>({ defaultValues, resolver: zodResolver(schema) });

	const onSubmit = React.useCallback(
		async (values: Values): Promise<void> => {
			setIsPending(true);

			try {
				// Check session before updating password
				const { data: sessionData } = await supabaseClient.auth.getSession();
				if (!sessionData.session) {
					setError("root", { type: "server", message: "Auth session missing! Please click the invite link again." });
					setIsPending(false);
					return;
				}

				console.log('Updating password for user:', sessionData.session.user.id);

				// Update the user's password and metadata after accepting the invite
				const { error } = await supabaseClient.auth.updateUser({ 
					password: values.password,
					data: {
						password_set: true, // Mark that user has set their password
						password_set_at: new Date().toISOString(),
					}
				});

				if (error) {
					setError("root", { type: "server", message: error.message });
					setIsPending(false);
					return;
				}

				// Password set successfully - redirect immediately
				console.log('Password updated successfully, redirecting to dashboard');
				router.push(paths.dashboard.overview);

				// Update user status to active in background (non-blocking)
				const { data: userData } = await supabaseClient.auth.getUser();
				
				if (userData?.user?.id) {
					// Call API to update user status in background
					setTimeout(async () => {
						try {
							console.log('Updating user status to active for:', userData.user.id);
							
							// Use environment variable for backend URL
							const apiUrl = `${process.env.NEXT_PUBLIC_BACKEND_URL}/api/users/update-status`;
							console.log('Calling API URL:', apiUrl);
							
							const response = await fetch(apiUrl, {
								method: 'POST',
								headers: {
									'Content-Type': 'application/json',
								},
								body: JSON.stringify({
									supabaseId: userData.user.id,
									status: 'active',
								}),
							});

							if (!response.ok) {
								const errorText = await response.text();
								console.error('Failed to update user status:', response.status, errorText);
							} else {
								const result = await response.json();
								console.log('User status updated to active:', result);
							}
						} catch (err) {
							console.error('Error updating user status (non-critical):', err.message);
							// This is non-blocking - user can still use the app
						}
					}, 1000); // Longer delay to ensure redirect completes
				}
			} catch (err) {
				setError("root", { 
					type: "server", 
					message: "An unexpected error occurred. Please try again." 
				});
				setIsPending(false);
			}
		},
		[supabaseClient, router, setError]
	);

	if (!sessionReady) {
		return (
			<Stack spacing={4}>
				<div>
					<Box component={RouterLink} href={paths.home} sx={{ display: "inline-block", fontSize: 0 }}>
						<DynamicLogo colorDark="light" colorLight="dark" height={32} width={122} />
					</Box>
				</div>
				<Stack spacing={1}>
					<Typography variant="h5">Setting up your account...</Typography>
					<Typography color="text.secondary" variant="body2">
						Please wait while we verify your invitation.
					</Typography>
				</Stack>
			</Stack>
		);
	}

	return (
		<Stack spacing={4}>
			<div>
				<Box component={RouterLink} href={paths.home} sx={{ display: "inline-block", fontSize: 0 }}>
					<DynamicLogo colorDark="light" colorLight="dark" height={32} width={122} />
				</Box>
			</div>
			<Stack spacing={1}>
				<Typography variant="h5">Set your password</Typography>
				<Typography color="text.secondary" variant="body2">
					Welcome! Please set your password to complete your account setup.
				</Typography>
			</Stack>
			<form onSubmit={handleSubmit(onSubmit)}>
				<Stack spacing={2}>
					<Controller
						control={control}
						name="password"
						render={({ field }) => (
							<FormControl error={Boolean(errors.password)}>
								<InputLabel>Password</InputLabel>
								<OutlinedInput {...field} type="password" />
								{errors.password ? <FormHelperText>{errors.password.message}</FormHelperText> : null}
							</FormControl>
						)}
					/>
					<Controller
						control={control}
						name="confirmPassword"
						render={({ field }) => (
							<FormControl error={Boolean(errors.confirmPassword)}>
								<InputLabel>Confirm password</InputLabel>
								<OutlinedInput {...field} type="password" />
								{errors.confirmPassword ? <FormHelperText>{errors.confirmPassword.message}</FormHelperText> : null}
							</FormControl>
						)}
					/>
					{errors.root ? <Alert color="error">{errors.root.message}</Alert> : null}
					<Button disabled={isPending} type="submit" variant="contained">
						{isPending ? "Setting password..." : "Set password"}
					</Button>
				</Stack>
			</form>
		</Stack>
	);
}