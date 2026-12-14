import { noteCreateInputSchema } from "@app/schemas";
import { useNavigate } from "@tanstack/solid-router";
import type { Accessor } from "solid-js";
import type { z } from "zod";
import {
	type TConfirmedForm,
	useConfirmedForm,
} from "#/routes/_authenticated/_hooks/use-confirmed-form.ts";
import { useNoteCreate } from "#/routes/_authenticated/notes/_hooks/use-notes.ts";

type TCreateNoteFormValues = z.input<typeof noteCreateInputSchema>;

const DEFAULT_VALUES: TCreateNoteFormValues = { title: "", body: "" };

type TNoteCreateForm = TConfirmedForm<TCreateNoteFormValues> & {
	isPending: Accessor<boolean>;
};

export const useNoteCreateForm = (): TNoteCreateForm => {
	const navigate = useNavigate();
	const noteCreate = useNoteCreate(() => void navigate({ to: "/notes" }));

	const confirmed = useConfirmedForm<TCreateNoteFormValues>({
		defaultValues: DEFAULT_VALUES,
		schema: noteCreateInputSchema,
		run: (value): void =>
			void noteCreate.mutate({ title: value.title, body: value.body ?? "" }),
	});

	return { ...confirmed, isPending: (): boolean => noteCreate.isPending };
};
