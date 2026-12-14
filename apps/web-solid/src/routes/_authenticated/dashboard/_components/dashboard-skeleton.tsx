import { CardSkeleton } from "@app/components-solid/skeleton/card-grid-skeleton";
import { PageHeaderSkeleton } from "@app/components-solid/skeleton/page-header-skeleton";
import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { RouteSkeleton } from "#/routes/_components/route-skeleton.tsx";

export const DashboardSkeleton: Component = (): JSX.Element => (
	<RouteSkeleton>
		<PageHeaderSkeleton />
		<div class="grid gap-4 lg:grid-cols-3">
			<CardSkeleton class="h-36" />
		</div>
	</RouteSkeleton>
);
