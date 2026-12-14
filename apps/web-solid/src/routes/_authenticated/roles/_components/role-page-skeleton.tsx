import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { FormSkeleton } from "@app/components-solid/skeleton/form-skeleton";
import { FormPageSkeleton } from "#/routes/_components/form-page-skeleton.tsx";

export const RolePageSkeleton: Component = (): JSX.Element => (
	<FormPageSkeleton>
		<FormSkeleton fields={1} textArea />
	</FormPageSkeleton>
);
