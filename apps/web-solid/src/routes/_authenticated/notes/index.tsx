import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { Guard } from "@app/components-solid/guard/guard";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { Button } from "@app/components-solid/ui/button";
import { NOTE_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { noteListSearchSchema } from "@app/schemas";
import { Link, createFileRoute } from "@tanstack/solid-router";
import { Plus } from "@lucide/solid";
import { searchLenient } from "#/libs/table/search-lenient.ts";
import { NoteTable } from "#/routes/_authenticated/notes/_components/note-table.tsx";
import {
	noteListOptions,
	useNoteList,
	useNoteListChange,
} from "#/routes/_authenticated/notes/_hooks/use-notes.ts";
import { toNoteListInput } from "#/routes/_authenticated/notes/_utils/note-list-input.ts";
import { ListPageSkeleton } from "#/routes/_components/list-page-skeleton.tsx";

const noteSearchValidate = searchLenient(noteListSearchSchema);

const NotesPage: Component = (): JSX.Element => {
	const list = useNoteList();
	const search = Route.useSearch();
	const onChange = useNoteListChange();

	return (
		<div class="flex flex-col gap-6">
			<div class="flex items-center justify-between">
				<h1 class="text-xl font-semibold">{NOTE_MESSAGE.TITLE}</h1>
				<Guard permissions={[PERMISSION.NOTE_CREATE]}>
					<Button as={Link} to="/notes/create" size="sm">
						<Plus class="mr-1 size-4" />
						{NOTE_MESSAGE.NEW_NOTE}
					</Button>
				</Guard>
			</div>
			<NoteTable
				list={list()}
				sortBy={search().sortBy}
				sortDir={search().sortDir}
				onChange={onChange}
			/>
		</div>
	);
};

const NotesPending: Component = (): JSX.Element => <ListPageSkeleton action />;

export const Route = createFileRoute("/_authenticated/notes/")({
	validateSearch: noteSearchValidate,
	beforeLoad: checkRoutePermissions({ permissions: [PERMISSION.NOTE_READ] }),
	loaderDeps: ({ search }) => ({ search }),
	loader: ({ context, deps }) =>
		context.queryClient.ensureQueryData(
			noteListOptions(toNoteListInput(deps.search)),
		),
	component: NotesPage,
	pendingComponent: NotesPending,
});
