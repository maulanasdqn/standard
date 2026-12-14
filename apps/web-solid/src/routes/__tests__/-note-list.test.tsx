import type { JSX } from "@solidjs/web";
import { QueryClient, QueryClientProvider } from "@tanstack/solid-query";
import { render, screen } from "@solidjs/testing-library";
import type { TSearchControl } from "#/libs/forms/use-search-form.ts";
import type { TSearchBoxProps } from "#/routes/_authenticated/_components/search-box.tsx";
import { describe, expect, it, vi } from "vitest";
import { NOTE_SORT, SORT_DIRECTION } from "@app/schemas";
import { NoteTable } from "#/routes/_authenticated/notes/_components/note-table.tsx";

const SEARCH_LABEL = "Search notes";

vi.mock(
	"#/routes/_authenticated/notes/_hooks/use-notes.ts",
	async (importOriginal) => ({
		...(await importOriginal<Record<string, unknown>>()),
		useNoteSearch: (): TSearchControl => ({
			value: (): string => "",
			onChange: vi.fn(),
		}),
	}),
);

vi.mock("#/routes/_authenticated/_components/search-box.tsx", () => ({
	SearchBox: (props: TSearchBoxProps): JSX.Element => (
		<input aria-label={props.label} />
	),
}));

vi.mock("#/routes/_authenticated/notes/_components/note-filters.tsx", () => ({
	NoteFilters: (): JSX.Element => <button type="button">Filters</button>,
}));

const renderWithClient = (ui: () => JSX.Element): void => {
	const queryClient = new QueryClient();
	render(
		(): JSX.Element => (
			<QueryClientProvider client={queryClient}>{ui()}</QueryClientProvider>
		),
	);
};

describe("NoteTable", () => {
	it("renders an empty state when there are no notes", (): void => {
		renderWithClient(
			(): JSX.Element => (
				<NoteTable
					list={{ items: [], total: 0, page: 1, pageSize: 20 }}
					sortBy={NOTE_SORT.CREATED_AT}
					sortDir={SORT_DIRECTION.DESC}
					onChange={() => undefined}
				/>
			),
		);
		expect(screen.getByText("No notes yet.")).toBeInTheDocument();
	});

	it("keeps the search box when a search finds nothing", (): void => {
		renderWithClient(
			(): JSX.Element => (
				<NoteTable
					list={{ items: [], total: 0, page: 1, pageSize: 20 }}
					sortBy={NOTE_SORT.CREATED_AT}
					sortDir={SORT_DIRECTION.DESC}
					onChange={() => undefined}
				/>
			),
		);
		expect(screen.getByLabelText(SEARCH_LABEL)).toBeInTheDocument();
		expect(screen.getByText("No notes yet.")).toBeInTheDocument();
	});
});
