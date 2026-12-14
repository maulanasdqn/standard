import type { JSX } from "@solidjs/web";
import { cleanup, render, screen } from "@solidjs/testing-library";
import { createSignal, flush, For } from "solid-js";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
	columnVisibilityFeature,
	createColumnHelper,
	createTable,
	flexRender,
	rowPaginationFeature,
	rowSortingFeature,
	type SortingState,
	type Table,
	tableFeatures,
} from "../index.ts";

type TUser = { id: string; name: string; age: number };

const FEATURES = tableFeatures({
	rowSortingFeature,
	rowPaginationFeature,
	columnVisibilityFeature,
});

const helper = createColumnHelper<typeof FEATURES, TUser>();

const COLUMNS = helper.columns([
	helper.accessor("name", {
		header: "Name",
		cell: (context) => <strong>{context.getValue()}</strong>,
	}),
	helper.accessor("age", { header: "Age" }),
]);

const ADA: TUser = { id: "1", name: "Ada", age: 36 };
const GRACE: TUser = { id: "2", name: "Grace", age: 85 };

const View = (props: { table: Table<typeof FEATURES, TUser> }): JSX.Element => (
	<table>
		<thead>
			<For each={props.table.getHeaderGroups()}>
				{(group) => (
					<tr>
						<For each={group.headers}>
							{(header) => (
								<th data-sorted={String(header.column.getIsSorted())}>
									{flexRender(
										header.column.columnDef.header,
										header.getContext(),
									)}
								</th>
							)}
						</For>
					</tr>
				)}
			</For>
		</thead>
		<tbody>
			<For each={props.table.getRowModel().rows}>
				{(row) => (
					<tr>
						<For each={row.getVisibleCells()}>
							{(cell) => (
								<td>
									{flexRender(cell.column.columnDef.cell, cell.getContext())}
								</td>
							)}
						</For>
					</tr>
				)}
			</For>
		</tbody>
	</table>
);

const texts = (role: string): (string | null)[] =>
	screen.queryAllByRole(role).map((node) => node.textContent);

const warned = vi.fn();

beforeEach(() => {
	warned.mockClear();
	vi.spyOn(console, "warn").mockImplementation(warned);
	vi.spyOn(console, "error").mockImplementation(warned);
});

afterEach(() => {
	cleanup();
	expect(warned.mock.calls).toEqual([]);
	vi.restoreAllMocks();
});

describe("createTable", () => {
	it("renders templates and follows new data", () => {
		const [data, setData] = createSignal<readonly TUser[]>([ADA]);
		render(() => {
			const table = createTable({
				features: FEATURES,
				columns: COLUMNS,
				get data() {
					return data();
				},
				getRowId: (row: TUser): string => row.id,
			});
			return <View table={table} />;
		});

		expect(texts("columnheader")).toEqual(["Name", "Age"]);
		expect(texts("cell")).toEqual(["Ada", "36"]);
		expect(screen.getByText("Ada").tagName).toBe("STRONG");

		setData([GRACE, ADA]);
		flush();
		expect(texts("cell")).toEqual(["Grace", "85", "Ada", "36"]);
	});

	it("hides and shows a column", () => {
		let table!: Table<typeof FEATURES, TUser>;
		render(() => {
			table = createTable({
				features: FEATURES,
				columns: COLUMNS,
				data: [ADA],
				initialState: { columnVisibility: { age: false } },
			});
			return <View table={table} />;
		});

		expect(texts("columnheader")).toEqual(["Name"]);
		table.getColumn("age")?.toggleVisibility();
		flush();
		expect(texts("columnheader")).toEqual(["Name", "Age"]);
		expect(texts("cell")).toEqual(["Ada", "36"]);
	});

	it("reads controlled sorting and reports a change", () => {
		const [sorting, setSorting] = createSignal<SortingState>([
			{ id: "name", desc: false },
		]);
		let table!: Table<typeof FEATURES, TUser>;
		render(() => {
			table = createTable({
				features: FEATURES,
				columns: COLUMNS,
				data: [ADA, GRACE],
				manualSorting: true,
				enableSortingRemoval: false,
				get state() {
					return { sorting: sorting() };
				},
				onSortingChange: (updater): void => {
					setSorting((previous) =>
						typeof updater === "function" ? updater(previous) : updater,
					);
				},
			});
			return <View table={table} />;
		});

		const sorted = (): (string | undefined)[] =>
			screen.getAllByRole("columnheader").map((node) => node.dataset.sorted);
		expect(sorted()).toEqual(["asc", "false"]);

		table.getColumn("name")?.toggleSorting();
		flush();
		expect(sorting()).toEqual([{ id: "name", desc: true }]);
		expect(sorted()).toEqual(["desc", "false"]);
	});

	it("counts pages from the server total", () => {
		const [page, setPage] = createSignal(0);
		const [total, setTotal] = createSignal(45);
		let table!: Table<typeof FEATURES, TUser>;
		render(() => {
			table = createTable({
				features: FEATURES,
				columns: COLUMNS,
				data: [ADA],
				manualPagination: true,
				get rowCount() {
					return total();
				},
				get state() {
					return { pagination: { pageIndex: page(), pageSize: 20 } };
				},
				onPaginationChange: (updater): void => {
					const previous = { pageIndex: page(), pageSize: 20 };
					const next =
						typeof updater === "function" ? updater(previous) : updater;
					setPage(next.pageIndex);
				},
			});
			return (
				<output>
					{`${table.atoms.pagination.get().pageIndex + 1}/${table.getPageCount()} ${table.getCanNextPage()}`}
				</output>
			);
		});

		const output = screen.getByRole("status");
		expect(output.textContent).toBe("1/3 true");
		table.setPageIndex(2);
		flush();
		expect(output.textContent).toBe("3/3 false");
		setTotal(100);
		flush();
		expect(output.textContent).toBe("3/5 true");
	});
});
