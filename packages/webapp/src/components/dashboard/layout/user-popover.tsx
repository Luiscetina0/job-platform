"use client";

import * as React from "react";
import RouterLink from "next/link";
import Box from "@mui/material/Box";
import Divider from "@mui/material/Divider";
import List from "@mui/material/List";
import ListItemIcon from "@mui/material/ListItemIcon";
import MenuItem from "@mui/material/MenuItem";
import Popover from "@mui/material/Popover";
import Typography from "@mui/material/Typography";
import { CreditCardIcon } from "@phosphor-icons/react/dist/ssr/CreditCard";
import { LockKeyIcon } from "@phosphor-icons/react/dist/ssr/LockKey";
import { UserIcon } from "@phosphor-icons/react/dist/ssr/User";
import type { User } from "@supabase/supabase-js";

import { appConfig } from "@/config/app";
import { paths } from "@/paths";
import { AuthStrategy } from "@/lib/auth-strategy";


function SignOutButton(): React.JSX.Element {
	const handleSignOut = () => {
		let signOutUrl: string = paths.home;

		if (appConfig.authStrategy === AuthStrategy.AUTH0) {
			signOutUrl = paths.auth.auth0.signOut;
		}

		if (appConfig.authStrategy === AuthStrategy.CLERK) {
			signOutUrl = paths.auth.clerk.signOut;
		}

		if (appConfig.authStrategy === AuthStrategy.COGNITO) {
			signOutUrl = paths.auth.cognito.signOut;
		}

		if (appConfig.authStrategy === AuthStrategy.CUSTOM) {
			signOutUrl = paths.auth.custom.signOut;
		}

		if (appConfig.authStrategy === AuthStrategy.SUPABASE) {
			signOutUrl = paths.auth.supabase.signOut;
		}

		// Force a full page navigation to ensure cookies are properly handled
		window.location.href = signOutUrl;
	};

	return (
		<MenuItem onClick={handleSignOut} sx={{ justifyContent: "center" }}>
			Sign out
		</MenuItem>
	);
}

export interface UserPopoverProps {
	anchorEl: null | Element;
	onClose?: () => void;
	open: boolean;
	user?: User | null;
}

export function UserPopover({ anchorEl, onClose, open, user }: UserPopoverProps): React.JSX.Element {
	const displayName = user?.user_metadata?.full_name || user?.email?.split('@')[0] || 'User';
	const displayEmail = user?.email || 'No email';
	return (
		<Popover
			anchorEl={anchorEl}
			anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
			onClose={onClose}
			open={Boolean(open)}
			slotProps={{ paper: { sx: { width: "280px" } } }}
			transformOrigin={{ horizontal: "right", vertical: "top" }}
		>
			<Box sx={{ p: 2 }}>
				<Typography>{displayName}</Typography>
				<Typography color="text.secondary" variant="body2">
					{displayEmail}
				</Typography>
			</Box>
			<Divider />
			<List sx={{ p: 1 }}>
				<MenuItem component={RouterLink} href={paths.dashboard.settings.account} onClick={onClose}>
					<ListItemIcon>
						<UserIcon />
					</ListItemIcon>
					Account
				</MenuItem>
				<MenuItem component={RouterLink} href={paths.dashboard.settings.security} onClick={onClose}>
					<ListItemIcon>
						<LockKeyIcon />
					</ListItemIcon>
					Security
				</MenuItem>
				<MenuItem component={RouterLink} href={paths.dashboard.settings.billing} onClick={onClose}>
					<ListItemIcon>
						<CreditCardIcon />
					</ListItemIcon>
					Billing
				</MenuItem>
			</List>
			<Divider />
			<Box sx={{ p: 1 }}>
				<SignOutButton />
			</Box>
		</Popover>
	);
}
