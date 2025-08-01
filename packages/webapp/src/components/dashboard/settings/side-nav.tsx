"use client";

import type * as React from "react";
import RouterLink from "next/link";
import { usePathname } from "next/navigation";
import Avatar from "@mui/material/Avatar";
import Box from "@mui/material/Box";
import Stack from "@mui/material/Stack";
import Typography from "@mui/material/Typography";
import type { Icon } from "@phosphor-icons/react/dist/lib/types";
import { Bell as BellIcon } from "@phosphor-icons/react/dist/ssr/Bell";
import { CreditCard as CreditCardIcon } from "@phosphor-icons/react/dist/ssr/CreditCard";
import { LockKey as LockKeyIcon } from "@phosphor-icons/react/dist/ssr/LockKey";
import { PlugsConnected as PlugsConnectedIcon } from "@phosphor-icons/react/dist/ssr/PlugsConnected";
import { UserCircle as UserCircleIcon } from "@phosphor-icons/react/dist/ssr/UserCircle";
import { UsersThree as UsersThreeIcon } from "@phosphor-icons/react/dist/ssr/UsersThree";

import { Notebook as NotebookIcon } from "@phosphor-icons/react/dist/ssr/Notebook";
import { MapPin as MapPinIcon } from "@phosphor-icons/react/dist/ssr/MapPin";
import { Users as UsersIcon } from "@phosphor-icons/react/dist/ssr/Users";
import { AddressBook as AddressBookIcon } from "@phosphor-icons/react/dist/ssr/AddressBook";
import { Gear as GearIcon } from "@phosphor-icons/react/dist/ssr/Gear";
import { BookOpen as BookOpenIcon } from "@phosphor-icons/react/dist/ssr/BookOpen";
import { EnvelopeSimple as EnvelopeSimpleIcon } from "@phosphor-icons/react/dist/ssr/EnvelopeSimple";

import { Invoice as InvoiceIcon } from "@phosphor-icons/react/dist/ssr/Invoice";
import { ListNumbers as ListNumbersIcon } from "@phosphor-icons/react/dist/ssr/ListNumbers";
import { LockKeyOpen as LockKeyOpenIcon } from "@phosphor-icons/react/dist/ssr/LockKeyOpen";
import { IntersectThree as IntersectThreeIcon } from "@phosphor-icons/react/dist/ssr/IntersectThree";
import { PenNib as PenNibIcon } from "@phosphor-icons/react/dist/ssr/PenNib";
import { BellRinging as BellRingingIcon } from "@phosphor-icons/react/dist/ssr/BellRinging";
import { Warehouse as WarehouseIcon } from "@phosphor-icons/react/dist/ssr/Warehouse";
import { Tractor as TractorIcon } from "@phosphor-icons/react/dist/ssr/Tractor";
import { Factory as FactoryIcon } from "@phosphor-icons/react/dist/ssr/Factory";
import { TreeStructure as TreeStructureIcon } from "@phosphor-icons/react/dist/ssr/TreeStructure";

import type { NavItemConfig } from "@/types/nav";
import { paths } from "@/paths";
import { isNavItemActive } from "@/lib/is-nav-item-active";

const navItems = [
  {
    key: "company",
    title: "Company",
    items: [
      { key: "details", title: "Details", href: paths.dashboard.settings.account, icon: "notebook" },
      { key: "locations", title: "Locations", href: paths.dashboard.settings.locations, icon: "map-pin" },
      { key: "users", title: "Users", href: paths.dashboard.settings.users, icon: "users" },
      { key: "contacts", title: "Contacts", href: paths.dashboard.settings.contacts, icon: "address-book" },
      { key: "settings", title: "Settings", href: paths.dashboard.settings.settings, icon: "gear" },
      { key: "catalog", title: "Catalog", href: paths.dashboard.settings.catalog, icon: "book-open" },
      { key: "emailpdfconfiguration", title: "Email & PDF Configuration", href: paths.dashboard.settings.emailpdfconfiguration, icon: "envelope-simple" },
    ],
  },
  {
    key: "setup",
    title: "Setup",
    items: [
      { key: "taxcodes", title: "Tax Codes", href: paths.dashboard.settings.taxcodes, icon: "list-numbers" },
      { key: "permissions", title: "Permissions", href: paths.dashboard.settings.permissions, icon: "lock-key-open" },
      { key: "catalogsetup", title: "Catalog", href: paths.dashboard.settings.catalogsetup, icon: "book-open" },
      { key: "integrationsetup", title: "Integration Setup", href: paths.dashboard.settings.integrationsetup, icon: "intersect-three" },
      { key: "terms", title: "Terms", href: paths.dashboard.settings.terms, icon: "pen-nib" },
      { key: "notifications", title: "Notifications", href: paths.dashboard.settings.notifications, icon: "bell-ringing" },
      { key: "warehouse", title: "Warehouse", href: paths.dashboard.settings.warehouse, icon: "warehouse" },
      { key: "field", title: "Field", href: paths.dashboard.settings.field, icon: "tractor" },
      { key: "invoices", title: "Invoices", href: paths.dashboard.settings.invoices, icon: "invoice" },
      { key: "rfq", title: "RFQ", href: paths.dashboard.settings.rfq, icon: "factory" },
      { key: "workflows", title: "Workflows", href: paths.dashboard.settings.workflows, icon: "tree-structure" },
    ],
  },
] satisfies NavItemConfig[];

const icons = {
  "credit-card": CreditCardIcon,
  "lock-key": LockKeyIcon,
  "plugs-connected": PlugsConnectedIcon,
  "user-circle": UserCircleIcon,
  "users-three": UsersThreeIcon,
  "bell": BellIcon,
  "notebook": NotebookIcon,
  "map-pin": MapPinIcon,
  "users" : UsersIcon,
  "address-book": AddressBookIcon,
  "gear": GearIcon,
  "book-open": BookOpenIcon,
  "envelope-simple": EnvelopeSimpleIcon,
  "list-numbers": ListNumbersIcon,
  "lock-key-open": LockKeyOpenIcon,
  "intersect-three": IntersectThreeIcon,
  "pen-nib": PenNibIcon,
  "bell-ringing": BellRingingIcon,
  "warehouse": WarehouseIcon,
  "tractor": TractorIcon,
  "invoice": InvoiceIcon,
  "factory": FactoryIcon,
  "tree-structure": TreeStructureIcon,
} as Record<string, Icon>;

export function SideNav(): React.JSX.Element {
  const pathname = usePathname();

  return (
    <Box
      sx={{
        position: { md: "sticky" },
        top: "64px",
        height: { md: "calc(100vh - 64px)" },
        overflowY: { md: "auto" },
        width: { xs: "100%", md: "240px" },
        flex: "0 0 auto",
      }}
    >
      <Stack
        spacing={3}
        sx={{
          flexDirection: { xs: "column-reverse", md: "column" },
          height: "100%",
        }}
      >
        <Stack component="ul" spacing={3} sx={{ listStyle: "none", m: 0, p: 0 }}>
          {navItems.map((group) => (
            <Stack component="li" key={group.key} spacing={2}>
              {group.title ? (
                <div>
                  <Typography color="text.secondary" variant="caption">
                    {group.title}
                  </Typography>
                </div>
              ) : null}
              <Stack component="ul" spacing={1} sx={{ listStyle: "none", m: 0, p: 0 }}>
                {group.items.map((item) => (
                  <NavItem {...item} key={item.key} pathname={pathname} />
                ))}
              </Stack>
            </Stack>
          ))}
        </Stack>
        <Stack direction="row" spacing={2} sx={{ alignItems: "center" }}>
          <Avatar src="/assets/avatar.png">U</Avatar>
          <div>
            <Typography variant="subtitle1">User</Typography>
            <Typography color="text.secondary" variant="caption">
              user@example.com
            </Typography>
          </div>
        </Stack>
      </Stack>
    </Box>
  );
}

interface NavItemProps extends NavItemConfig {
  pathname: string;
}

function NavItem({ disabled, external, href, icon, pathname, title }: NavItemProps): React.JSX.Element {
  const active = isNavItemActive({ disabled, external, href, pathname });
  const Icon = icon ? icons[icon] : null;

  return (
    <Box component="li" sx={{ userSelect: "none" }}>
      <Box
        {...(href
          ? {
              component: external ? "a" : RouterLink,
              href,
              target: external ? "_blank" : undefined,
              rel: external ? "noreferrer" : undefined,
            }
          : { role: "button" })}
        sx={{
          alignItems: "center",
          borderRadius: 1,
          color: "var(--mui-palette-text-secondary)",
          cursor: "pointer",
          display: "flex",
          flex: "0 0 auto",
          gap: 1,
          p: "6px 16px",
          textDecoration: "none",
          whiteSpace: "nowrap",
          ...(disabled && { color: "var(--mui-palette-text-disabled)", cursor: "not-allowed" }),
          ...(active && { bgcolor: "var(--mui-palette-action-selected)", color: "var(--mui-palette-text-primary)" }),
          "&:hover": {
            ...(!active &&
              !disabled && { bgcolor: "var(--mui-palette-action-hover)", color: "var(---mui-palette-text-primary)" }),
          },
        }}
        tabIndex={0}
      >
        {Icon ? (
          <Box sx={{ alignItems: "center", display: "flex", justifyContent: "center", flex: "0 0 auto" }}>
            <Icon
              fill={active ? "var(--mui-palette-text-primary)" : "var(--mui-palette-text-secondary)"}
              fontSize="var(--icon-fontSize-md)"
              weight={active ? "fill" : undefined}
            />
          </Box>
        ) : null}
        <Box sx={{ flex: "1 1 auto", minWidth: 0 }}>
          <Typography
            component="span"
            sx={{ 
              color: "inherit", 
              fontSize: "0.875rem", 
              fontWeight: 500, 
              lineHeight: "28px",
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
              display: "block"
            }}
          >
            {title}
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}