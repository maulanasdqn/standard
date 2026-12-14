import type { Accessor } from "solid-js";
import { orpc } from "#/libs/orpc/client.ts";
import {
	procedureQueryOptions,
	useLoadedData,
} from "#/libs/orpc/procedure-query.ts";
import type { TClientOutputs } from "#/libs/orpc/types.ts";

const COUNT_ONLY = { page: 1, pageSize: 1 } as const;

export const useDashboardUsers = (): Accessor<TClientOutputs["user"]["list"]> =>
	useLoadedData(() => procedureQueryOptions(orpc.user.list, COUNT_ONLY));
