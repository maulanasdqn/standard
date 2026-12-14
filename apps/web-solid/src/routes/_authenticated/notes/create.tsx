import type { JSX } from "@solidjs/web";
import type { Component } from "solid-js";
import { checkRoutePermissions } from "#/libs/auth/route-guard.ts";
import { NOTE_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import { createFileRoute } from "@tanstack/solid-router";
import { NoteCreateForm } from "#/routes/_authenticated/notes/_components/note-create-form.tsx";
import { FormPage } from "#/routes/_authenticated/_components/form-page.tsx";
import { FormPageSkeleton } from "#/routes/_components/form-page-skeleton.tsx";
import { FormSkeleton } from "@app/components-solid/skeleton/form-skeleton";

const NoteCreatePage: Component = (): JSX.Element => (
	<FormPage
		parentLabel={NOTE_MESSAGE.TITLE}
		parentTo="/notes"
		title={NOTE_MESSAGE.NEW_NOTE}
		description={NOTE_MESSAGE.CREATE_DESCRIPTION}
	>
		<NoteCreateForm />
	</FormPage>
);

const NoteCreatePending: Component = (): JSX.Element => (
	<FormPageSkeleton>
		<FormSkeleton fields={1} textArea />
	</FormPageSkeleton>
);

export const Route = createFileRoute("/_authenticated/notes/create")({
	beforeLoad: checkRoutePermissions({ permissions: [PERMISSION.NOTE_CREATE] }),
	component: NoteCreatePage,
	pendingComponent: NoteCreatePending,
});
