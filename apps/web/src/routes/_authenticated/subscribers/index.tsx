import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { NEWSLETTER_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { newsletterSubscriberListInputSchema } from "@app/schemas";
import { createFileRoute } from "@tanstack/solid-router";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { PageTitle } from "#/routes/_authenticated/_components/page-title.tsx";
import { SubscriberTable } from "#/routes/_authenticated/subscribers/_components/subscriber-table.tsx";
import {
	subscriberListOptions,
	useSubscriberList,
	useSubscriberListChange,
} from "#/routes/_authenticated/subscribers/_hooks/use-subscribers.ts";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const subscriberSearchValidate = searchLenient(
	newsletterSubscriberListInputSchema,
);

const SubscribersPage: Component = (): JSX.Element => {
	const list = useSubscriberList();
	const search = Route.useSearch();
	const onChange = useSubscriberListChange();

	return (
		<div class="flex flex-col gap-6">
			<PageTitle info={NEWSLETTER_MESSAGE.DESCRIPTION}>
				{NEWSLETTER_MESSAGE.TITLE}
			</PageTitle>
			<SubscriberTable
				list={list()}
				sortBy={search().sortBy}
				sortDir={search().sortDir}
				onChange={onChange}
			/>
		</div>
	);
};

const SubscribersPending: Component = (): JSX.Element => (
	<ListPageSkeleton columns={5} />
);

export const Route = createFileRoute("/_authenticated/subscribers/")({
	validateSearch: subscriberSearchValidate,
	beforeLoad: checkRoutePermissions({
		permissions: [PERMISSION.NEWSLETTER_READ],
	}),
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		context.queryClient.ensureQueryData(subscriberListOptions(deps.search)),
	component: SubscribersPage,
	pendingComponent: SubscribersPending,
});
