import { type TNote, noteUpdateInputSchema } from "@app/schemas";
import { D } from "@mobily/ts-belt";
import { useNavigate } from "@tanstack/solid-router";
import type { Accessor } from "solid-js";
import type { z } from "zod";
import {
	type TConfirmedForm,
	useConfirmedForm,
} from "#/routes/_authenticated/_hooks/use-confirmed-form.ts";
import { useNoteUpdate } from "#/routes/_authenticated/notes/_hooks/use-notes.ts";

const noteEditFormSchema = noteUpdateInputSchema
	.pick({ title: true, body: true })
	.required();

type TNoteEditFormValues = z.input<typeof noteEditFormSchema>;

type TNoteEditForm = TConfirmedForm<TNoteEditFormValues> & {
	isPending: Accessor<boolean>;
};

export const useNoteEditForm = (note: Accessor<TNote>): TNoteEditForm => {
	const navigate = useNavigate();
	const noteUpdate = useNoteUpdate(() => void navigate({ to: "/notes" }));

	const confirmed = useConfirmedForm<TNoteEditFormValues>({
		get defaultValues(): TNoteEditFormValues {
			return { title: note().title, body: note().body };
		},
		schema: noteEditFormSchema,
		run: (value): void =>
			void noteUpdate.mutate(
				D.merge(value, { id: note().id, version: note().version }),
			),
	});

	return { ...confirmed, isPending: (): boolean => noteUpdate.isPending };
};
