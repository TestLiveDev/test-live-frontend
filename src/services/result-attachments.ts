import type { TestResultAttachment, TestResultAttachmentDownload } from "../types"

import { request } from "./http"

export const resultAttachmentsApi = {
  upload(resultId: number, file: File): Promise<TestResultAttachment> {
    const formData = new FormData()
    formData.append("file", file)

    return request<TestResultAttachment>(`/results/${resultId}/attachments`, {
      method: "POST",
      body: formData,
    })
  },

  getDownload(resultId: number, attachmentId: number): Promise<TestResultAttachmentDownload> {
    return request<TestResultAttachmentDownload>(
      `/results/${resultId}/attachments/${attachmentId}/download`,
    )
  },

  remove(resultId: number, attachmentId: number): Promise<void> {
    return request<void>(`/results/${resultId}/attachments/${attachmentId}`, {
      method: "DELETE",
    })
  },
}
