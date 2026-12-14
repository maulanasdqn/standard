import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { Badge } from "@app/components-solid/ui/badge";
import { cn } from "@app/components-solid/lib/utils";
import { NEWSLETTER_STATUS, type TNewsletterStatus } from "@app/schemas";
import { match } from "ts-pattern";
import { subscriberStatusLabel } from "#/routes/_authenticated/subscribers/_utils/subscriber-labels.ts";

type TSubscriberStatusBadgeProps = {
	status: TNewsletterStatus;
};

const statusDot = (status: TNewsletterStatus): string =>
	match(status)
		.with(NEWSLETTER_STATUS.CONFIRMED, () => "bg-emerald-500")
		.with(NEWSLETTER_STATUS.PENDING, () => "bg-amber-500")
		.with(NEWSLETTER_STATUS.UNSUBSCRIBED, () => "bg-muted-foreground")
		.exhaustive();

export const SubscriberStatusBadge: Component<TSubscriberStatusBadgeProps> = (
	props,
): JSX.Element => (
	<Badge variant="outline" class="gap-1.5 font-normal">
		<span class={cn("size-1.5 rounded-full", statusDot(props.status))} />
		{subscriberStatusLabel(props.status)}
	</Badge>
);
