import type { JSX } from "@solidjs/web";
import { formatDateTime } from "@app/format";
import { NOTE_MESSAGE } from "@app/messages";
import {
	NOTE_SORT,
	type TNote,
	type TNoteList,
	type TNoteSort,
	type TSortDirection,
} from "@app/schemas";
import { createColumnHelper, type Table } from "@app/solid/table";
import type { TTableFeatures } from "#/libs/table/features.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";
import { useServerTable } from "#/routes/_authenticated/_hooks/use-server-table.ts";
import { NoteActionsCell } from "#/routes/_authenticated/notes/_components/note-actions-cell.tsx";

const helper = createColumnHelper<TTableFeatures, TNote>();

const getRowId = (note: TNote): string => note.id;

const SORT_KEYS: readonly TNoteSort[] = [NOTE_SORT.TITLE, NOTE_SORT.CREATED_AT];

const columns = helper.columns([
	helper.accessor("title", {
		header: NOTE_MESSAGE.COLUMN_TITLE,
		meta: { class: "font-medium" },
	}),
	helper.accessor("body", {
		header: NOTE_MESSAGE.COLUMN_BODY,
		enableSorting: false,
		meta: { class: "text-muted-foreground max-w-xs truncate" },
	}),
	helper.accessor("createdAt", {
		header: NOTE_MESSAGE.COLUMN_CREATED,
		meta: { class: "text-muted-foreground" },
		cell: (context): string => formatDateTime(context.getValue()),
	}),
	helper.display({
		id: "actions",
		header: NOTE_MESSAGE.COLUMN_ACTIONS,
		enableHiding: false,
		meta: { class: "text-right" },
		cell: (context): JSX.Element => (
			<NoteActionsCell note={context.row.original} />
		),
	}),
]);

export type TNoteTableInput = {
	list: TNoteList;
	sortBy: TNoteSort;
	sortDir: TSortDirection;
	onChange: TListChange<TNoteSort>;
};

export const useNoteTable = (
	input: TNoteTableInput,
): Table<TTableFeatures, TNote> =>
	useServerTable<TNote, TNoteSort>({
		columns,
		get data(): readonly TNote[] {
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
		get sortBy(): TNoteSort {
			return input.sortBy;
		},
		get sortDir(): TSortDirection {
			return input.sortDir;
		},
		sortKeys: SORT_KEYS,
		onChange: (patch): void => input.onChange(patch),
	});
