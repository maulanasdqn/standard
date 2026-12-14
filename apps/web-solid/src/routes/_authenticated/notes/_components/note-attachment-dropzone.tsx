import type { JSX } from "@solidjs/web";
import { type Component, Show } from "solid-js";
import { cn } from "@app/components-solid/lib/utils";
import { Badge } from "@app/components-solid/ui/badge";
import { formatBytes } from "@app/format";
import { NOTE_ATTACHMENT_MESSAGE } from "@app/messages";
import {
	NOTE_ATTACHMENT_CONTENT_TYPES,
	NOTE_ATTACHMENT_MAX_BYTES,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { ImagePlus, Loader2 } from "@lucide/solid";
import { match } from "ts-pattern";
import type {
	TFileDragHandler,
	TFileInputHandler,
} from "#/routes/_authenticated/notes/_hooks/use-note-attachment-panel.ts";

const ACCEPT = A.join(NOTE_ATTACHMENT_CONTENT_TYPES, ",");

type TNoteAttachmentDropzoneProps = {
	inputId: string;
	isDragging: boolean;
	isUploading: boolean;
	isFull: boolean;
	onInputChange: TFileInputHandler;
	onDragOver: TFileDragHandler;
	onDragLeave: () => void;
	onDrop: TFileDragHandler;
};

const hintOf = (props: TNoteAttachmentDropzoneProps): string =>
	match({ isUploading: props.isUploading, isFull: props.isFull })
		.with({ isUploading: true }, () => NOTE_ATTACHMENT_MESSAGE.UPLOADING)
		.with({ isFull: true }, () => NOTE_ATTACHMENT_MESSAGE.FULL)
		.otherwise(() => NOTE_ATTACHMENT_MESSAGE.DROP_HINT);

export const NoteAttachmentDropzone: Component<TNoteAttachmentDropzoneProps> = (
	props,
): JSX.Element => (
	<label
		for={props.inputId}
		onDragOver={props.onDragOver}
		onDragLeave={props.onDragLeave}
		onDrop={props.onDrop}
		class={cn(
			"flex cursor-pointer flex-col items-center gap-3 rounded-xl border border-dashed px-6 py-10 text-center transition-colors focus-within:ring-2 focus-within:ring-ring focus-within:ring-offset-2",
			props.isDragging
				? "border-primary bg-primary/5"
				: "border-muted-foreground/25 bg-muted/20 hover:bg-muted/40",
			props.isFull && "pointer-events-none opacity-60",
		)}
	>
		<span class="flex size-11 items-center justify-center rounded-full bg-background text-muted-foreground shadow-sm">
			<Show
				when={props.isUploading}
				fallback={<ImagePlus class="size-5" aria-hidden="true" />}
			>
				<Loader2 class="size-5 animate-spin" aria-hidden="true" />
			</Show>
		</span>
		<span class="flex flex-col gap-1">
			<span class="text-sm font-medium">{hintOf(props)}</span>
			<span class="flex flex-wrap justify-center gap-1.5">
				<Badge variant="outline" class="font-normal text-muted-foreground">
					{NOTE_ATTACHMENT_MESSAGE.ALLOWED_TYPES}
				</Badge>
				<Badge variant="outline" class="font-normal text-muted-foreground">
					<span class="sr-only">{NOTE_ATTACHMENT_MESSAGE.MAX_SIZE}</span>
					{formatBytes(NOTE_ATTACHMENT_MAX_BYTES)}
				</Badge>
			</span>
		</span>
		<span class="rounded-md border bg-background px-3 py-1.5 text-xs font-medium shadow-sm">
			{NOTE_ATTACHMENT_MESSAGE.BROWSE}
		</span>
		<input
			id={props.inputId}
			type="file"
			multiple
			accept={ACCEPT}
			disabled={props.isFull || props.isUploading}
			class="sr-only"
			onChange={props.onInputChange}
		/>
	</label>
);
