import { NAV_MESSAGE } from "@app/messages";
import { A } from "@mobily/ts-belt";
import type { TPermission } from "@app/permissions";
import type { LinkProps } from "@tanstack/solid-router";
import { LayoutDashboard, type LucideIcon } from "@lucide/solid";

export const NAV_ACTIVE_LAYOUT_ID = "nav-active-indicator";
export const NAV_HOVER_LAYOUT_ID = "nav-hover-indicator";

export const ROUTER_STATUS = {
	PENDING: "pending",
	IDLE: "idle",
} as const;

export type TNavItem = {
	to: LinkProps["to"];
	label: string;
	permissions: readonly TPermission[];
	icon: LucideIcon;
};

export type TNavGroup = {
	label: string;
	items: readonly TNavItem[];
};

const DASHBOARD_ITEM: TNavItem = {
	to: "/dashboard",
	label: NAV_MESSAGE.DASHBOARD,
	permissions: [],
	icon: LayoutDashboard,
};

export const NAV_GROUPS: readonly TNavGroup[] = [
	{ label: NAV_MESSAGE.GROUP_WORKSPACE, items: [DASHBOARD_ITEM] },
];

export const NAV_ITEMS: readonly TNavItem[] = A.flat(
	A.map(NAV_GROUPS, (group): readonly TNavItem[] => group.items),
);
