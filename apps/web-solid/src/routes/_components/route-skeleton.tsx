import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { PageSkeleton } from "@app/components-solid/skeleton/page-skeleton";
import { APP_MESSAGE } from "@app/messages";

type TRouteSkeletonProps = {
	children: JSX.Element;
};

export const RouteSkeleton: Component<TRouteSkeletonProps> = (
	props,
): JSX.Element => (
	<PageSkeleton label={APP_MESSAGE.LOADING}>{props.children}</PageSkeleton>
);
