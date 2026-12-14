import { NOTE_ATTACHMENT_MESSAGE } from "@app/messages";
import {
	NOTE_ATTACHMENT_MAX_PER_NOTE,
	noteAttachmentFileSchema,
	type TNoteAttachment,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import type { JSX } from "@solidjs/web";
import { useIsMutating } from "@tanstack/solid-query";
import { type Accessor, createSignal, createUniqueId } from "solid-js";
import { toast } from "solid-sonner";
import { match } from "ts-pattern";
import { orpc } from "#/libs/orpc/client.ts";
import type { TConfirmedAction } from "#/routes/_authenticated/_hooks/use-confirmed-action.ts";
import { useConfirmedAction } from "#/routes/_authenticated/_hooks/use-confirmed-action.ts";
import {
	useNoteAttachmentList,
	useNoteAttachmentRemove,
	useNoteAttachmentUpload,
} from "#/routes/_authenticated/notes/_hooks/use-note-attachments.ts";

export type TFileInputHandler = JSX.ChangeEventHandler<HTMLInputElement, Event>;
export type TFileDragHandler = JSX.EventHandler<HTMLElement, DragEvent>;

export type TNoteAttachmentPanel = {
	items: Accessor<readonly TNoteAttachment[]>;
	isFull: Accessor<boolean>;
	isUploading: Accessor<boolean>;
	uploadingCount: Accessor<number>;
	removingId: Accessor<string | null>;
	isDragging: Accessor<boolean>;
	inputId: string;
	onInputChange: TFileInputHandler;
	onDragOver: TFileDragHandler;
	onDragLeave: () => void;
	onDrop: TFileDragHandler;
	onRemoveRequest: (id: string) => void;
	removal: TConfirmedAction<string>;
};

const FULFILLED = "fulfilled";

const uploadOutcomesAnnounce = (
	outcomes: readonly PromiseSettledResult<unknown>[],
): void => {
	const stored = A.filter(outcomes, (outcome) => outcome.status === FULFILLED);

	match({
		anyStored: !A.isEmpty(stored),
		allStored: stored.length === outcomes.length,
	})
		.with({ anyStored: false }, (): void => undefined)
		.with({ allStored: true }, (): void => {
			toast.success(NOTE_ATTACHMENT_MESSAGE.UPLOADED);
		})
		.otherwise((): void => {
			toast.warning(NOTE_ATTACHMENT_MESSAGE.UPLOAD_FAILED);
		});
};

const accepted = (files: readonly File[]): readonly File[] =>
	A.filter(files, (file) => noteAttachmentFileSchema.safeParse(file).success);

export const useNoteAttachmentPanel = (
	noteId: Accessor<string>,
): TNoteAttachmentPanel => {
	const items = useNoteAttachmentList(noteId);
	const upload = useNoteAttachmentUpload();
	const remove = useNoteAttachmentRemove();
	const uploadingCount = useIsMutating(() => ({
		mutationKey: orpc.note.attachment.upload.mutationKey(),
	}));
	const inputId = createUniqueId();
	const [isDragging, setIsDragging] = createSignal(false);

	const remaining = (): number => NOTE_ATTACHMENT_MAX_PER_NOTE - items().length;

	const removal = useConfirmedAction<string>(
		(id): void => void remove.mutate({ id }),
	);

	const send = (files: readonly File[]): void => {
		const allowed = accepted(files);
		const queued = A.take(allowed, Math.max(remaining(), 0));

		match(allowed.length === files.length)
			.with(false, () => toast.error(NOTE_ATTACHMENT_MESSAGE.REJECTED))
			.otherwise(() => undefined);

		match(A.isEmpty(queued))
			.with(true, () => undefined)
			.otherwise(() => {
				void Promise.allSettled(
					A.map(queued, (file) => upload.mutate({ noteId: noteId(), file })),
				).then((outcomes): void => uploadOutcomesAnnounce(outcomes));
			});
	};

	return {
		items,
		isFull: (): boolean => remaining() <= 0,
		isUploading: (): boolean => upload.isPending,
		uploadingCount,
		removingId: (): string | null =>
			remove.isPending ? (remove.variables?.id ?? null) : null,
		isDragging,
		inputId,
		onInputChange: (event): void => {
			send([...(event.currentTarget.files ?? [])]);
			event.currentTarget.value = "";
		},
		onDragOver: (event): void => {
			event.preventDefault();
			setIsDragging(true);
		},
		onDragLeave: (): void => {
			setIsDragging(false);
		},
		onDrop: (event): void => {
			event.preventDefault();
			setIsDragging(false);
			send([...(event.dataTransfer?.files ?? [])]);
		},
		onRemoveRequest: removal.request,
		removal,
	};
};
