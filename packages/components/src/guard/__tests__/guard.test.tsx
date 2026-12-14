import { PERMISSION, type TPermission } from "@app/permissions";
import { cleanup, render, screen } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { createSignal, flush } from "solid-js";
import { afterEach, describe, expect, it } from "vitest";
import { GUARD_MODE, type TGuardMode, Guard } from "../guard.tsx";
import { PermissionsProvider } from "../permissions-provider.tsx";

const ALLOWED = "allowed";
const DENIED = "denied";

const renderGuard = (
	granted: readonly TPermission[],
	required: readonly TPermission[],
	mode?: TGuardMode,
): void => {
	render(
		(): JSX.Element => (
			<PermissionsProvider permissions={granted}>
				<Guard permissions={required} mode={mode} fallback={<p>{DENIED}</p>}>
					<p>{ALLOWED}</p>
				</Guard>
			</PermissionsProvider>
		),
	);
};

describe("Guard", () => {
	afterEach(cleanup);

	it("renders the fallback when the permission is missing", (): void => {
		renderGuard([], [PERMISSION.NOTE_UPDATE]);

		expect(screen.queryByText(ALLOWED)).toBeNull();
		expect(screen.getByText(DENIED)).toBeTruthy();
	});

	it("renders the children once the permission is granted", (): void => {
		renderGuard([PERMISSION.NOTE_UPDATE], [PERMISSION.NOTE_UPDATE]);

		expect(screen.getByText(ALLOWED)).toBeTruthy();
		expect(screen.queryByText(DENIED)).toBeNull();
	});

	it("requires every permission in the default all mode", (): void => {
		renderGuard(
			[PERMISSION.NOTE_READ],
			[PERMISSION.NOTE_READ, PERMISSION.NOTE_UPDATE],
		);

		expect(screen.queryByText(ALLOWED)).toBeNull();
	});

	it("requires only one permission in any mode", (): void => {
		renderGuard(
			[PERMISSION.NOTE_READ],
			[PERMISSION.NOTE_READ, PERMISSION.NOTE_UPDATE],
			GUARD_MODE.ANY,
		);

		expect(screen.getByText(ALLOWED)).toBeTruthy();
	});

	it("grants nothing outside a provider", (): void => {
		render(
			(): JSX.Element => (
				<Guard permissions={[PERMISSION.NOTE_READ]} fallback={<p>{DENIED}</p>}>
					<p>{ALLOWED}</p>
				</Guard>
			),
		);

		expect(screen.getByText(DENIED)).toBeTruthy();
	});

	it("follows the granted permissions when they change", (): void => {
		const [granted, setGranted] = createSignal<readonly TPermission[]>([]);
		render(
			(): JSX.Element => (
				<PermissionsProvider permissions={granted()}>
					<Guard permissions={[PERMISSION.NOTE_READ]}>
						<p>{ALLOWED}</p>
					</Guard>
				</PermissionsProvider>
			),
		);
		expect(screen.queryByText(ALLOWED)).toBeNull();

		setGranted([PERMISSION.NOTE_READ]);
		flush();

		expect(screen.getByText(ALLOWED)).toBeTruthy();
	});
});
