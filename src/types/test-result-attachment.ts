export interface TestResultAttachment {
  id: number
  id_test_result: number
  original_name: string
  content_type: string | null
  size_bytes: number
  created_at: string
}

export interface TestResultAttachmentDownload {
  url: string
  expires_in_seconds: number
}
