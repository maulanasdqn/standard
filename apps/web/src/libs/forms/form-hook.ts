import type { TSolidForm } from "@app/solid/form";

export type TFormHook<TValues> = {
	form: TSolidForm<TValues>;
	onSubmit: (event: SubmitEvent) => void;
};

export const formSubmitHandler =
	<TValues>(form: TSolidForm<TValues>): ((event: SubmitEvent) => void) =>
	(event): void => {
		event.preventDefault();
		void form.handleSubmit();
	};
