import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { NOTE_MESSAGE } from "@app/messages";
import type { TNote } from "@app/schemas";
import { RowActionsCell } from "#/routes/_authenticated/_components/row-actions-cell.tsx";
import { useNoteRowActions } from "#/routes/_authenticated/notes/_hooks/use-note-row-actions.ts";

type TNoteActionsCellProps = {
	note: TNote;
};

export const NoteActionsCell: Component<TNoteActionsCellProps> = (
	props,
): JSX.Element => {
	const row = useNoteRowActions(() => props.note);

	return (
		<RowActionsCell
			actions={row.actions()}
			confirm={row.confirm}
			confirmTitle={NOTE_MESSAGE.DELETE_CONFIRM_TITLE}
			confirmDescription={NOTE_MESSAGE.DELETE_CONFIRM_DESCRIPTION}
		/>
	);
};
