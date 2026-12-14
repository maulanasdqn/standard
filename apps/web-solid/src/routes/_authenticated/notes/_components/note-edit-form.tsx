import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { Button } from "@app/components-solid/ui/button";
import {
	Card,
	CardContent,
	CardFooter,
	CardHeader,
} from "@app/components-solid/ui/card";
import { CardHeading } from "@app/components-solid/ui/card-heading";
import { APP_MESSAGE, NOTE_MESSAGE } from "@app/messages";
import type { TNote } from "@app/schemas";
import { Link } from "@tanstack/solid-router";
import { ConfirmDialog } from "#/routes/_authenticated/_components/confirm-dialog.tsx";
import {
	NoteBodyField,
	NoteTitleField,
} from "#/routes/_authenticated/notes/_components/note-fields.tsx";
import { useNoteEditForm } from "#/routes/_authenticated/notes/_hooks/use-note-edit-form.ts";

type TNoteEditFormProps = {
	note: TNote;
};

export const NoteEditForm: Component<TNoteEditFormProps> = (
	props,
): JSX.Element => {
	const { form, onSubmit, confirm, isPending } = useNoteEditForm(
		() => props.note,
	);

	return (
		<form onSubmit={onSubmit}>
			<Card>
				<CardHeader>
					<CardHeading info={NOTE_MESSAGE.DETAILS_DESCRIPTION}>
						{NOTE_MESSAGE.DETAILS_TITLE}
					</CardHeading>
				</CardHeader>
				<CardContent class="flex flex-col gap-6">
					<form.Field name="title">
						{(field): JSX.Element => (
							<NoteTitleField
								id={field().name}
								value={field().state.value}
								errors={field().state.meta.errors}
								onBlur={() => field().handleBlur()}
								onChange={(next) => field().handleChange(next)}
							/>
						)}
					</form.Field>
					<form.Field name="body">
						{(field): JSX.Element => (
							<NoteBodyField
								id={field().name}
								value={field().state.value ?? ""}
								errors={field().state.meta.errors}
								onBlur={() => field().handleBlur()}
								onChange={(next) => field().handleChange(next)}
							/>
						)}
					</form.Field>
				</CardContent>
				<CardFooter class="justify-end gap-2 border-t pt-6">
					<Button as={Link} to="/notes" variant="outline">
						{APP_MESSAGE.CANCEL}
					</Button>
					<Button type="submit" pending={isPending()}>
						{isPending() ? NOTE_MESSAGE.SAVING : NOTE_MESSAGE.SAVE_CHANGES}
					</Button>
				</CardFooter>
			</Card>
			<ConfirmDialog
				open={confirm.open()}
				title={NOTE_MESSAGE.UPDATE_CONFIRM_TITLE}
				description={NOTE_MESSAGE.UPDATE_CONFIRM_DESCRIPTION}
				onOpenChange={confirm.onOpenChange}
				onConfirm={confirm.onConfirm}
			/>
		</form>
	);
};
