import type { TSearchControl } from "#/libs/forms/use-search-form.ts";
import { NOTE_MESSAGE } from "@app/messages";
import type { TNoteListInput, TNoteSort } from "@app/schemas";
import { D } from "@mobily/ts-belt";
import type { QueryClient, UseMutationResult } from "@tanstack/solid-query";
import { getRouteApi } from "@tanstack/solid-router";
import type { Accessor } from "solid-js";
import { match } from "ts-pattern";
import { orpc } from "#/libs/orpc/client.ts";
import {
	invalidateKeys,
	useProcedureMutation,
} from "#/libs/orpc/procedure-mutation.ts";
import {
	procedureQueryOptions,
	type TProcedureQueryOptions,
	useLoadedData,
} from "#/libs/orpc/procedure-query.ts";
import type {
	TClientErrors,
	TClientInputs,
	TClientOutputs,
} from "#/libs/orpc/types.ts";
import type { TListChange } from "#/libs/table/list-patch.ts";
import { toNoteListInput } from "#/routes/_authenticated/notes/_utils/note-list-input.ts";

type TNoteIn = TClientInputs["note"];
type TNoteOut = TClientOutputs["note"];
type TNoteErr = TClientErrors["note"];

const listRouteApi = getRouteApi("/_authenticated/notes/");
const editRouteApi = getRouteApi("/_authenticated/notes/$noteId");

const noteKeys = (): readonly (readonly unknown[])[] => [orpc.note.key()];

export const invalidateNotes = (queryClient: QueryClient): Promise<void> =>
	invalidateKeys(queryClient, noteKeys());

export const noteListOptions = (
	input: TNoteListInput,
): TProcedureQueryOptions<TNoteOut["list"], TNoteErr["list"]> =>
	procedureQueryOptions(orpc.note.list, input);

export const noteGetOptions = (
	id: string,
): TProcedureQueryOptions<TNoteOut["get"], TNoteErr["get"]> =>
	procedureQueryOptions(orpc.note.get, { id });

export const useNoteList = (): Accessor<TNoteOut["list"]> => {
	const search = listRouteApi.useSearch();

	return useLoadedData(() => noteListOptions(toNoteListInput(search())));
};

export const useNoteGet = (): Accessor<TNoteOut["get"]> => {
	const params = editRouteApi.useParams();

	return useLoadedData(() => noteGetOptions(params().noteId));
};

export const useNoteSearch = (): TSearchControl => {
	const navigate = listRouteApi.useNavigate();
	const search = listRouteApi.useSearch();

	return {
		value: (): string => search().search ?? "",
		onChange: (next: string): void => {
			const value = match(next)
				.with("", () => undefined)
				.otherwise((text) => text);
			void navigate({
				search: (prev) => D.merge(prev, { search: value, page: 1 }),
			});
		},
	};
};

export const useNoteListChange = (): TListChange<TNoteSort> => {
	const navigate = listRouteApi.useNavigate();
	return (patch): void => {
		void navigate({ search: (prev) => D.merge(prev, patch) });
	};
};

export const useNoteCreate = (
	onDone: () => void,
): UseMutationResult<
	TNoteOut["create"],
	TNoteErr["create"],
	TNoteIn["create"]
> =>
	useProcedureMutation(orpc.note.create, {
		message: NOTE_MESSAGE.CREATED,
		invalidates: noteKeys(),
		onDone,
	});

export const useNoteUpdate = (
	onDone: () => void,
): UseMutationResult<
	TNoteOut["update"],
	TNoteErr["update"],
	TNoteIn["update"]
> =>
	useProcedureMutation(orpc.note.update, {
		message: NOTE_MESSAGE.UPDATED,
		invalidates: noteKeys(),
		onDone,
	});

export const useNoteDelete = (): UseMutationResult<
	TNoteOut["remove"],
	TNoteErr["remove"],
	TNoteIn["remove"]
> =>
	useProcedureMutation(orpc.note.remove, {
		message: NOTE_MESSAGE.DELETED,
		invalidates: noteKeys(),
	});
