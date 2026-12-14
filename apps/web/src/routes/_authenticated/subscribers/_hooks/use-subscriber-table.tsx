import type { JSX } from "@solidjs/web";
import { formatDateTime } from "@app/format";
import { NEWSLETTER_MESSAGE } from "@app/messages";
import {
	NEWSLETTER_SORT,
	type TNewsletterSort,
	type TNewsletterSubscriber,
	type TNewsletterSubscriberList,
	type TSortDirection,
} from "@app/schemas";
import { createColumnHelper, type Table } from "@app/solid/table";
import type { TTableFeatures } from "#/libs/table/features.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";
import { useServerTable } from "#/routes/_authenticated/_hooks/use-server-table.ts";
import { SubscriberActionsCell } from "#/routes/_authenticated/subscribers/_components/subscriber-actions-cell.tsx";
import { SubscriberStatusBadge } from "#/routes/_authenticated/subscribers/_components/subscriber-status-badge.tsx";
import { subscriberSourceLabel } from "#/routes/_authenticated/subscribers/_utils/subscriber-labels.ts";

const helper = createColumnHelper<TTableFeatures, TNewsletterSubscriber>();

const getRowId = (subscriber: TNewsletterSubscriber): string => subscriber.id;

const SORT_KEYS: readonly TNewsletterSort[] = [
	NEWSLETTER_SORT.EMAIL,
	NEWSLETTER_SORT.CREATED_AT,
];

const columns = helper.columns([
	helper.accessor("email", {
		header: NEWSLETTER_MESSAGE.COLUMN_EMAIL,
		meta: { class: "font-medium" },
	}),
	helper.accessor("status", {
		header: NEWSLETTER_MESSAGE.COLUMN_STATUS,
		enableSorting: false,
		cell: (context): JSX.Element => (
			<SubscriberStatusBadge status={context.getValue()} />
		),
	}),
	helper.accessor("source", {
		header: NEWSLETTER_MESSAGE.COLUMN_SOURCE,
		enableSorting: false,
		meta: { class: "text-muted-foreground" },
		cell: (context): string => subscriberSourceLabel(context.getValue()),
	}),
	helper.accessor("createdAt", {
		header: NEWSLETTER_MESSAGE.COLUMN_CREATED,
		meta: { class: "text-muted-foreground" },
		cell: (context): string => formatDateTime(context.getValue()),
	}),
	helper.display({
		id: "actions",
		header: NEWSLETTER_MESSAGE.COLUMN_ACTIONS,
		enableHiding: false,
		meta: { class: "text-right" },
		cell: (context): JSX.Element => (
			<SubscriberActionsCell subscriber={context.row.original} />
		),
	}),
]);

export type TSubscriberTableInput = {
	list: TNewsletterSubscriberList;
	sortBy: TNewsletterSort;
	sortDir: TSortDirection;
	onChange: TListChange<TNewsletterSort>;
};

export const useSubscriberTable = (
	input: TSubscriberTableInput,
): Table<TTableFeatures, TNewsletterSubscriber> =>
	useServerTable<TNewsletterSubscriber, TNewsletterSort>({
		columns,
		get data(): readonly TNewsletterSubscriber[] {
			return input.list.items;
		},
		getRowId,
		get total(): number {
			return input.list.total;
		},
		get page(): number {
			return input.list.page;
		},
		get pageSize(): number {
			return input.list.pageSize;
		},
		get sortBy(): TNewsletterSort {
			return input.sortBy;
		},
		get sortDir(): TSortDirection {
			return input.sortDir;
		},
		sortKeys: SORT_KEYS,
		onChange: (patch): void => input.onChange(patch),
	});
