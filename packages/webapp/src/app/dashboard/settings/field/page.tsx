import * as React from "react";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";

export default function Page(): React.JSX.Element {
	return (
		<Stack spacing={4}>
			<div>
				<Typography variant="h4">Field</Typography>
			</div>
			<Stack spacing={4}>
				<Typography color="text.secondary">
					Configure field operations and settings.
				</Typography>
			</Stack>
		</Stack>
	);
}