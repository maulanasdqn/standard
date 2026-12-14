import { createForm } from "@app/solid/form";
import { fireEvent, render, screen } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { describe, expect, it, vi } from "vitest";
import { formSubmitHandler } from "#/libs/forms/form-hook.ts";
import { AuthField } from "#/routes/_components/auth-field.tsx";

const LABEL = "Email";
const SUBMIT = "Send";
const ADDRESS = "ada@test.app";

type TEmailFormProps = {
	onSend: (email: string) => void;
};

const EmailForm: Component<TEmailFormProps> = (props): JSX.Element => {
	const form = createForm<{ email: string }>(() => ({
		defaultValues: { email: "" },
		onSubmit: ({ value }): void => props.onSend(value.email),
	}));

	return (
		<form onSubmit={formSubmitHandler(form)}>
			<form.Field name="email">
				{(field): JSX.Element => (
					<AuthField
						id={field().name}
						label={LABEL}
						type="email"
						placeholder={LABEL}
						value={field().state.value}
						errorMap={field().state.meta.errorMap}
						onBlur={() => field().handleBlur()}
						onChange={(next) => field().handleChange(next)}
					/>
				)}
			</form.Field>
			<button type="submit">{SUBMIT}</button>
		</form>
	);
};

describe("formSubmitHandler", () => {
	it("sends what was typed and keeps the page", async (): Promise<void> => {
		const onSend = vi.fn();
		render((): JSX.Element => <EmailForm onSend={onSend} />);

		fireEvent.input(screen.getByLabelText(LABEL), {
			target: { value: ADDRESS },
		});
		const stayed = fireEvent.submit(
			screen.getByRole("button", { name: SUBMIT }),
		);

		await vi.waitFor((): void => {
			expect(onSend).toHaveBeenCalledExactlyOnceWith(ADDRESS);
		});
		expect(stayed).toBe(false);
	});
});
