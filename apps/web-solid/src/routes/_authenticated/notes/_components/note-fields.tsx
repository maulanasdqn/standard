import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { Field } from "@app/components-solid/ui/field";
import { Input } from "@app/components-solid/ui/input";
import { Textarea } from "@app/components-solid/ui/textarea";
import { NOTE_MESSAGE } from "@app/messages";
import { NOTE_BODY_MAX, NOTE_TITLE_MAX } from "@app/schemas";
import { useFocusOnMount } from "#/libs/forms/use-focus-on-mount.ts";
import { FieldCounter } from "#/routes/_authenticated/_components/field-counter.tsx";

type TNoteFieldProps = {
	id: string;
	value: string;
	errors: readonly unknown[];
	onBlur: () => void;
	onChange: (value: string) => void;
};

export const NoteTitleField: Component<TNoteFieldProps> = (
	props,
): JSX.Element => {
	const focusOnMount = useFocusOnMount();

	return (
		<Field
			id={props.id}
			label={NOTE_MESSAGE.COLUMN_TITLE}
			labelAside={
				<FieldCounter length={props.value.length} max={NOTE_TITLE_MAX} />
			}
			errors={props.errors}
		>
			{(control): JSX.Element => (
				<Input
					{...control}
					value={props.value}
					placeholder={NOTE_MESSAGE.TITLE_PLACEHOLDER}
					maxlength={NOTE_TITLE_MAX}
					ref={focusOnMount}
					onBlur={props.onBlur}
					onInput={(event) => props.onChange(event.currentTarget.value)}
				/>
			)}
		</Field>
	);
};

export const NoteBodyField: Component<TNoteFieldProps> = (
	props,
): JSX.Element => (
	<Field
		id={props.id}
		label={NOTE_MESSAGE.COLUMN_BODY}
		labelAside={
			<FieldCounter length={props.value.length} max={NOTE_BODY_MAX} />
		}
		errors={props.errors}
	>
		{(control): JSX.Element => (
			<Textarea
				{...control}
				value={props.value}
				placeholder={NOTE_MESSAGE.BODY_PLACEHOLDER}
				maxlength={NOTE_BODY_MAX}
				class="min-h-56"
				onBlur={props.onBlur}
				onInput={(event) => props.onChange(event.currentTarget.value)}
			/>
		)}
	</Field>
);
