import type * as React from "react";
import type { Metadata } from "next";

import { appConfig } from "@/config/app";
import { UserOrganizations } from "@/components/dashboard/settings/user-organizations";

export const metadata = { title: `Users | Settings | Dashboard | ${appConfig.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return <UserOrganizations />;
} 