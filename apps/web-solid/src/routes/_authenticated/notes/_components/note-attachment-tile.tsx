import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { Guard } from "@app/components-solid/guard/guard";
import { cn } from "@app/components-solid/lib/utils";
import { Button } from "@app/components-solid/ui/button";
import { formatBytes } from "@app/format";
import { NOTE_ATTACHMENT_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import type { TNoteAttachment } from "@app/schemas";
import { ExternalLink, Trash2 } from "@lucide/solid";
import {
	MOTION_VARIANT,
	popVariants,
} from "@app/components-solid/motion/motion-tokens";
import { motion } from "@app/solid/motion";

type TNoteAttachmentTileProps = {
	attachment: TNoteAttachment;
	removing: boolean;
	onRemove: (id: string) => void;
};

export const NoteAttachmentTile: Component<TNoteAttachmentTileProps> = (
	props,
): JSX.Element => (
	<motion.li
		variants={popVariants}
		initial={MOTION_VARIANT.HIDDEN}
		animate={MOTION_VARIANT.VISIBLE}
		exit={MOTION_VARIANT.EXIT}
		whileHover={{ y: -3 }}
		aria-busy={props.removing ? "true" : undefined}
		class={cn(
			"group relative overflow-hidden rounded-xl border bg-muted",
			props.removing && "pointer-events-none",
		)}
	>
		<img
			src={props.attachment.url}
			alt={props.attachment.fileName}
			loading="lazy"
			class="aspect-square w-full object-cover transition-transform duration-300 group-hover:scale-105"
		/>
		<div
			class={cn(
				"absolute inset-0 flex flex-col justify-between bg-gradient-to-t from-black/75 via-black/10 to-black/20 opacity-0 transition-opacity focus-within:opacity-100 group-hover:opacity-100",
				props.removing && "opacity-100",
			)}
		>
			<div class="flex justify-end gap-1 p-2">
				<Button
					as="a"
					href={props.attachment.url}
					target="_blank"
					rel="noreferrer"
					aria-label={NOTE_ATTACHMENT_MESSAGE.ACTION_OPEN}
					size="icon"
					variant="secondary"
					class="size-7 rounded-full"
				>
					<ExternalLink class="size-3.5" />
				</Button>
				<Guard permissions={[PERMISSION.NOTE_UPDATE]}>
					<Button
						type="button"
						size="icon"
						variant="destructive"
						class="size-7 rounded-full"
						pending={props.removing}
						aria-label={NOTE_ATTACHMENT_MESSAGE.ACTION_DELETE}
						onClick={() => props.onRemove(props.attachment.id)}
					>
						<Trash2 class="size-3.5" />
					</Button>
				</Guard>
			</div>
			<div class="flex flex-col p-2 text-left">
				<span class="truncate text-xs font-medium text-white">
					{props.attachment.fileName}
				</span>
				<span class="text-[11px] text-white/70">
					{formatBytes(props.attachment.byteSize)}
				</span>
			</div>
		</div>
	</motion.li>
);
