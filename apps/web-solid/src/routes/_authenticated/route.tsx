import type { JSX } from "@solidjs/web";
import { createFileRoute, Outlet, redirect } from "@tanstack/solid-router";
import type { Component } from "solid-js";
import { match, P } from "ts-pattern";
import { EServerUnreachable } from "#/libs/auth/server-unreachable.ts";
import { SESSION_REACH } from "#/libs/auth/session-reach.ts";
import { PageTransition } from "#/routes/_components/page-transition.tsx";

const AuthenticatedLayout: Component = (): JSX.Element => (
	<div class="mx-auto w-full max-w-7xl p-6">
		<PageTransition>
			<Outlet />
		</PageTransition>
	</div>
);

export const Route = createFileRoute("/_authenticated")({
	beforeLoad: ({ context, location }) => {
		match(context)
			.with({ reach: SESSION_REACH.UNREACHABLE }, () => {
				throw new EServerUnreachable();
			})
			.with({ session: P.nullish }, () => {
				throw redirect({ to: "/login", search: { redirect: location.href } });
			})
			.otherwise(() => undefined);
	},
	component: AuthenticatedLayout,
});
