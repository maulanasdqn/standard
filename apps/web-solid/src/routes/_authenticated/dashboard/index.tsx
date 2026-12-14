import { DASHBOARD_MESSAGE } from "@app/messages";
import type { JSX } from "@solidjs/web";
import { createFileRoute } from "@tanstack/solid-router";
import type { Component } from "solid-js";

const DashboardPage: Component = (): JSX.Element => (
	<h1 class="text-xl font-semibold">{DASHBOARD_MESSAGE.TITLE}</h1>
);

export const Route = createFileRoute("/_authenticated/dashboard/")({
	component: DashboardPage,
});
