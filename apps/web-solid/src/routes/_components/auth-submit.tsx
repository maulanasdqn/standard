import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { Button } from "@app/components-solid/ui/button";

type TAuthSubmitProps = {
	pending: boolean;
	label: string;
	pendingLabel: string;
};

export const AuthSubmit: Component<TAuthSubmitProps> = (props): JSX.Element => (
	<Button type="submit" class="w-full" pending={props.pending}>
		{props.pending ? props.pendingLabel : props.label}
	</Button>
);
