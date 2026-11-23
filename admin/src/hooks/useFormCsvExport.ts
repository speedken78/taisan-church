import { useState } from 'react';
import axios from 'axios';
import { formApi } from '../api';
import { filenameFromDisposition, saveBlob } from '../utils/download';

/**
 * 表單報名資料 CSV 匯出（FormManager / FormReport 共用）。
 * exportingId 用來讓對應按鈕顯示「匯出中…」並防止重複點擊。
 */
export function useFormCsvExport() {
  const [exportingId, setExportingId] = useState<string | null>(null);

  const exportCsv = async (formId: string, formTitle: string) => {
    if (exportingId) return;
    setExportingId(formId);
    try {
      const res = await formApi.exportSubmissions(formId);
      const filename = filenameFromDisposition(
        res.headers['content-disposition'],
        `${formTitle}_報名名單.csv`,
      );
      saveBlob(res.data, filename);
    } catch (err) {
      // 401 已由 axios interceptor 處理（導向登入頁），這裡只處理其他錯誤
      if (axios.isAxiosError(err) && err.response?.status === 401) return;
      alert(`匯出失敗：${await extractErrorMessage(err)}`);
    } finally {
      setExportingId(null);
    }
  };

  return { exportingId, exportCsv };
}

/** responseType 為 blob 時，後端的 JSON 錯誤訊息也會是 Blob，需要先轉回文字 */
async function extractErrorMessage(err: unknown): Promise<string> {
  if (axios.isAxiosError(err) && err.response?.data instanceof Blob) {
    try {
      const body = JSON.parse(await err.response.data.text());
      if (body?.message) return body.message;
    } catch {
      /* 非 JSON 內容，使用預設訊息 */
    }
  }
  return '請稍後再試';
}
