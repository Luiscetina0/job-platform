import * as React from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export default function Page(): React.JSX.Element {
	return (
		<Stack spacing={4}>
			<div>
				<Typography variant="h4">Integration Setup</Typography>
			</div>
			<Stack spacing={4}>
				<Typography color="text.secondary">
					Configure third-party integrations and API connections.
				</Typography>
			</Stack>
		</Stack>
	);
}