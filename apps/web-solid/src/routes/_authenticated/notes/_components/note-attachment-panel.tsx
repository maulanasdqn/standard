import type { JSX } from "@solidjs/web";
import { type Component, For, Repeat, Show } from "solid-js";
import { PERMISSION } from "@app/permissions";
import { Guard } from "@app/components-solid/guard/guard";
import { Badge } from "@app/components-solid/ui/badge";
import { Skeleton } from "@app/components-solid/ui/skeleton";
import { Card, CardContent, CardHeader } from "@app/components-solid/ui/card";
import { CardHeading } from "@app/components-solid/ui/card-heading";
import { NOTE_ATTACHMENT_MESSAGE } from "@app/messages";
import { NOTE_ATTACHMENT_MAX_PER_NOTE } from "@app/schemas";
import { Presence } from "@app/solid/motion";
import { ConfirmDialog } from "#/routes/_authenticated/_components/confirm-dialog.tsx";
import { EmptyState } from "#/routes/_authenticated/_components/empty-state.tsx";
import { NoteAttachmentDropzone } from "#/routes/_authenticated/notes/_components/note-attachment-dropzone.tsx";
import { NoteAttachmentTile } from "#/routes/_authenticated/notes/_components/note-attachment-tile.tsx";
import { useNoteAttachmentPanel } from "#/routes/_authenticated/notes/_hooks/use-note-attachment-panel.ts";

type TNoteAttachmentPanelProps = {
	noteId: string;
};

export const NoteAttachmentPanel: Component<TNoteAttachmentPanelProps> = (
	props,
): JSX.Element => {
	const panel = useNoteAttachmentPanel(() => props.noteId);

	return (
		<Card>
			<CardHeader>
				<div class="flex items-start justify-between gap-4">
					<div class="flex flex-col gap-1.5">
						<CardHeading info={NOTE_ATTACHMENT_MESSAGE.DESCRIPTION}>
							{NOTE_ATTACHMENT_MESSAGE.TITLE}
						</CardHeading>
					</div>
					<Badge variant="outline">
						{panel.items().length} / {NOTE_ATTACHMENT_MAX_PER_NOTE}
					</Badge>
				</div>
			</CardHeader>
			<CardContent class="flex flex-col gap-6">
				<Guard permissions={[PERMISSION.NOTE_UPDATE]}>
					<NoteAttachmentDropzone
						isDragging={panel.isDragging()}
						isUploading={panel.isUploading()}
						isFull={panel.isFull()}
						inputId={panel.inputId}
						onInputChange={panel.onInputChange}
						onDragOver={panel.onDragOver}
						onDragLeave={panel.onDragLeave}
						onDrop={panel.onDrop}
					/>
				</Guard>
				<Show
					when={panel.items().length > 0 || panel.uploadingCount() > 0}
					fallback={<EmptyState message={NOTE_ATTACHMENT_MESSAGE.EMPTY} />}
				>
					<ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
						<Presence reflow initial={false}>
							<For
								each={panel.items()}
								keyed={(attachment): string => attachment.id}
							>
								{(attachment): JSX.Element => (
									<NoteAttachmentTile
										attachment={attachment()}
										removing={panel.removingId() === attachment().id}
										onRemove={panel.onRemoveRequest}
									/>
								)}
							</For>
						</Presence>
						<Repeat count={panel.uploadingCount()}>
							{(): JSX.Element => (
								<li>
									<Skeleton class="aspect-square w-full rounded-xl" />
								</li>
							)}
						</Repeat>
					</ul>
				</Show>
			</CardContent>
			<ConfirmDialog
				open={panel.removal.open()}
				title={NOTE_ATTACHMENT_MESSAGE.DELETE_CONFIRM_TITLE}
				description={NOTE_ATTACHMENT_MESSAGE.DELETE_CONFIRM_DESCRIPTION}
				onOpenChange={panel.removal.onOpenChange}
				onConfirm={panel.removal.onConfirm}
			/>
		</Card>
	);
};
