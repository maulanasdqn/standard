import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { formatDateTime } from "@app/format";
import { NOTE_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { createFileRoute } from "@tanstack/solid-router";
import { NoteAttachmentPanel } from "#/routes/_authenticated/notes/_components/note-attachment-panel.tsx";
import { NoteEditForm } from "#/routes/_authenticated/notes/_components/note-edit-form.tsx";
import { FormPage } from "#/routes/_authenticated/_components/form-page.tsx";
import { noteAttachmentListOptions } from "#/routes/_authenticated/notes/_hooks/use-note-attachments.ts";
import {
	noteGetOptions,
	useNoteGet,
} from "#/routes/_authenticated/notes/_hooks/use-notes.ts";
import { FormPageSkeleton } from "#/routes/_components/form-page-skeleton.tsx";
import { FormSkeleton } from "@app/components-solid/skeleton/form-skeleton";
import { CardSkeleton } from "@app/components-solid/skeleton/card-grid-skeleton";

const NoteEditPage: Component = (): JSX.Element => {
	const note = useNoteGet();

	return (
		<FormPage
			parentLabel={NOTE_MESSAGE.TITLE}
			parentTo="/notes"
			title={NOTE_MESSAGE.EDIT_NOTE}
			description={NOTE_MESSAGE.EDIT_DESCRIPTION}
			meta={
				<dl class="flex flex-wrap gap-x-6 gap-y-1 text-xs text-muted-foreground">
					<div class="flex gap-1">
						<dt>{NOTE_MESSAGE.CREATED_AT}</dt>
						<dd>{formatDateTime(note().createdAt)}</dd>
					</div>
					<div class="flex gap-1">
						<dt>{NOTE_MESSAGE.UPDATED_AT}</dt>
						<dd>{formatDateTime(note().updatedAt)}</dd>
					</div>
				</dl>
			}
		>
			<div class="flex flex-col gap-6">
				<NoteEditForm note={note()} />
				<NoteAttachmentPanel noteId={note().id} />
			</div>
		</FormPage>
	);
};

const NoteEditPending: Component = (): JSX.Element => (
	<FormPageSkeleton>
		<FormSkeleton fields={1} textArea />
		<CardSkeleton class="h-72" />
	</FormPageSkeleton>
);

export const Route = createFileRoute("/_authenticated/notes/$noteId")({
	beforeLoad: checkRoutePermissions({ permissions: [PERMISSION.NOTE_UPDATE] }),
	loader: ({ context, params }) =>
		Promise.all([
			context.queryClient.ensureQueryData(noteGetOptions(params.noteId)),
			context.queryClient.ensureQueryData(
				noteAttachmentListOptions(params.noteId),
			),
		]),
	component: NoteEditPage,
	pendingComponent: NoteEditPending,
});
