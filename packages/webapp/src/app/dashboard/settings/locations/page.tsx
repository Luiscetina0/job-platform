import type * as React from "react";
import type { Metadata } from "next";

import { appConfig } from "@/config/app";
import { LocationOrganizations } from "@/components/dashboard/settings/location-organizations";

export const metadata = { title: `Locations | Settings | Dashboard | ${appConfig.name}` } satisfies Metadata;

export default function Page(): React.JSX.Element {
  return <LocationOrganizations />;
}