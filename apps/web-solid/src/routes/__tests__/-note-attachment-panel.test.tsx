import { PermissionsProvider } from "@app/components-solid/guard/permissions-provider";
import { APP_MESSAGE, NOTE_ATTACHMENT_MESSAGE } from "@app/messages";
import { PERMISSION } from "@app/permissions";
import {
	NOTE_ATTACHMENT_MAX_PER_NOTE,
	type TNoteAttachment,
} from "@app/schemas";
import { A } from "@mobily/ts-belt";
import { cleanup, fireEvent, render, screen } from "@solidjs/testing-library";
import type { JSX } from "@solidjs/web";
import { QueryClient, QueryClientProvider } from "@tanstack/solid-query";
import { Loading } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { NoteAttachmentPanel } from "#/routes/_authenticated/notes/_components/note-attachment-panel.tsx";

const NOTE_ID = "11111111-1111-4111-8111-111111111111";
const CREATED_AT = "2026-01-02T03:04:00.000Z";
const IMAGE_TYPE = "image/png";
const BROKEN = "broken.png";

type TUpload = { noteId: string; file: File };
type TRemove = { id: string };

const mocks = vi.hoisted(() => ({
	list: vi.fn(),
	upload: vi.fn(),
	remove: vi.fn(),
	toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() },
}));

vi.mock("solid-sonner", () => ({ toast: mocks.toast }));

vi.mock("#/libs/orpc/client.ts", async () => {
	const { createTanstackQueryUtils } = await import("@orpc/tanstack-query");
	return {
		orpc: createTanstackQueryUtils({
			note: {
				attachment: {
					list: mocks.list,
					upload: mocks.upload,
					remove: mocks.remove,
				},
			},
		}),
	};
});

const attachmentOf = (fileName: string): TNoteAttachment => ({
	id: fileName,
	noteId: NOTE_ID,
	fileName,
	contentType: IMAGE_TYPE,
	byteSize: 2048,
	url: `https://files.example.com/${fileName}`,
	createdAt: CREATED_AT,
	updatedAt: CREATED_AT,
});

const imageOf = (name: string, type: string = IMAGE_TYPE): File =>
	new File(["image"], name, { type });

const serve = (initial: readonly string[]): void => {
	let stored = A.map(initial, attachmentOf);
	mocks.list.mockImplementation(() => Promise.resolve(stored));
	mocks.upload.mockImplementation(({ file }: TUpload) => {
		if (file.name === BROKEN) {
			return Promise.reject(new Error(BROKEN));
		}
		const added = attachmentOf(file.name);
		stored = A.append(stored, added);
		return Promise.resolve(added);
	});
	mocks.remove.mockImplementation(({ id }: TRemove) => {
		stored = A.reject(stored, (attachment) => attachment.id === id);
		return Promise.resolve({ id });
	});
};

const panelShown = async (): Promise<HTMLInputElement> => {
	const queryClient = new QueryClient({
		defaultOptions: { queries: { retry: false } },
	});
	render(
		(): JSX.Element => (
			<QueryClientProvider client={queryClient}>
				<PermissionsProvider permissions={[PERMISSION.NOTE_UPDATE]}>
					<Loading>
						<NoteAttachmentPanel noteId={NOTE_ID} />
					</Loading>
				</PermissionsProvider>
			</QueryClientProvider>
		),
	);
	return screen.findByLabelText<HTMLInputElement>(
		new RegExp(NOTE_ATTACHMENT_MESSAGE.BROWSE),
	);
};

const pick = (input: HTMLInputElement, files: readonly File[]): void => {
	fireEvent.change(input, { target: { files } });
};

const countOf = (count: number): string =>
	`${count} / ${NOTE_ATTACHMENT_MAX_PER_NOTE}`;

describe("NoteAttachmentPanel", () => {
	beforeEach((): void => {
		vi.clearAllMocks();
	});

	afterEach(cleanup);

	it("stores every chosen file and announces them once", async (): Promise<void> => {
		serve([]);
		const input = await panelShown();

		pick(input, [imageOf("one.png"), imageOf("two.png")]);

		expect(await screen.findByAltText("one.png")).toBeInTheDocument();
		expect(await screen.findByAltText("two.png")).toBeInTheDocument();
		expect(screen.getByText(countOf(2))).toBeInTheDocument();
		await vi.waitFor((): void => {
			expect(mocks.toast.success.mock.calls).toEqual([
				[NOTE_ATTACHMENT_MESSAGE.UPLOADED],
			]);
		});
	});

	it("keeps the files that were stored when another one fails", async (): Promise<void> => {
		serve([]);
		const input = await panelShown();

		pick(input, [imageOf(BROKEN), imageOf("two.png")]);

		expect(await screen.findByAltText("two.png")).toBeInTheDocument();
		await vi.waitFor((): void => {
			expect(mocks.toast.warning).toHaveBeenCalledWith(
				NOTE_ATTACHMENT_MESSAGE.UPLOAD_FAILED,
			);
		});
		expect(screen.queryByAltText(BROKEN)).toBeNull();
		expect(mocks.toast.success).not.toHaveBeenCalled();
	});

	it("skips a file that is not an image and says so", async (): Promise<void> => {
		serve([]);
		const input = await panelShown();

		pick(input, [imageOf("notes.txt", "text/plain")]);

		expect(mocks.toast.error).toHaveBeenCalledWith(
			NOTE_ATTACHMENT_MESSAGE.REJECTED,
		);
		expect(mocks.upload).not.toHaveBeenCalled();
	});

	it("sends no more files than the note can hold", async (): Promise<void> => {
		serve(
			A.makeWithIndex(
				NOTE_ATTACHMENT_MAX_PER_NOTE - 1,
				(index) => `stored-${index}.png`,
			),
		);
		const input = await panelShown();

		pick(input, [imageOf("last.png"), imageOf("extra.png")]);

		expect(await screen.findByAltText("last.png")).toBeInTheDocument();
		expect(mocks.upload).toHaveBeenCalledTimes(1);
		await vi.waitFor((): void => {
			expect(input).toBeDisabled();
		});
	});

	it("removes an image only after the confirmation", async (): Promise<void> => {
		serve(["one.png", "two.png"]);
		await panelShown();
		const [first] = screen.getAllByRole("button", {
			name: NOTE_ATTACHMENT_MESSAGE.ACTION_DELETE,
		});

		fireEvent.click(first as HTMLElement);
		await screen.findByRole("alertdialog");
		expect(mocks.remove).not.toHaveBeenCalled();
		fireEvent.click(screen.getByRole("button", { name: APP_MESSAGE.CONFIRM }));

		await vi.waitFor((): void => {
			expect(screen.queryByAltText("one.png")).toBeNull();
		});
		expect(screen.getByAltText("two.png")).toBeInTheDocument();
		expect(mocks.toast.success).toHaveBeenCalledWith(
			NOTE_ATTACHMENT_MESSAGE.DELETED,
		);
	});
});
