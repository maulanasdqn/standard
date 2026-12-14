import { NOTE_ATTACHMENT_MESSAGE } from "@app/messages";
import { D } from "@mobily/ts-belt";
import {
	type UseMutationResult,
	useMutation,
	useQueryClient,
} from "@tanstack/solid-query";
import type { Accessor } from "solid-js";
import { orpc } from "#/libs/orpc/client.ts";
import {
	invalidateKeys,
	useProcedureMutation,
} from "#/libs/orpc/procedure-mutation.ts";
import {
	procedureQueryOptions,
	type TProcedureQueryOptions,
	useLoadedData,
} from "#/libs/orpc/procedure-query.ts";
import { toastError } from "#/libs/orpc/toast-error.ts";
import type {
	TClientErrors,
	TClientInputs,
	TClientOutputs,
} from "#/libs/orpc/types.ts";

type TAttachmentIn = TClientInputs["note"]["attachment"];
type TAttachmentOut = TClientOutputs["note"]["attachment"];
type TAttachmentErr = TClientErrors["note"]["attachment"];

const ATTACHMENT_STALE_MS = 300_000;

const attachmentKeys = (): readonly (readonly unknown[])[] => [
	orpc.note.attachment.key(),
];

export const noteAttachmentListOptions = (
	noteId: string,
): TProcedureQueryOptions<TAttachmentOut["list"], TAttachmentErr["list"]> =>
	D.merge(procedureQueryOptions(orpc.note.attachment.list, { noteId }), {
		staleTime: ATTACHMENT_STALE_MS,
	});

export const useNoteAttachmentList = (
	noteId: Accessor<string>,
): Accessor<TAttachmentOut["list"]> =>
	useLoadedData(() => noteAttachmentListOptions(noteId()));

export const useNoteAttachmentUpload = (): UseMutationResult<
	TAttachmentOut["upload"],
	TAttachmentErr["upload"],
	TAttachmentIn["upload"]
> => {
	const queryClient = useQueryClient();

	return useMutation(() =>
		orpc.note.attachment.upload.mutationOptions({
			mutationKey: orpc.note.attachment.upload.mutationKey(),
			onSuccess: (): Promise<void> =>
				invalidateKeys(queryClient, attachmentKeys()),
			onError: toastError,
		}),
	);
};

export const useNoteAttachmentRemove = (): UseMutationResult<
	TAttachmentOut["remove"],
	TAttachmentErr["remove"],
	TAttachmentIn["remove"]
> =>
	useProcedureMutation(orpc.note.attachment.remove, {
		message: NOTE_ATTACHMENT_MESSAGE.DELETED,
		invalidates: attachmentKeys(),
	});
