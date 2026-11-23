/**
 * 從 Content-Disposition header 解析檔名。
 * 支援 RFC 5987 的 filename*=UTF-8''<encoded>（中文檔名）與一般 filename="..."。
 */
export function filenameFromDisposition(disposition: string | undefined, fallback: string): string {
  if (!disposition) return fallback;

  const encoded = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (encoded) {
    try {
      return decodeURIComponent(encoded[1]);
    } catch {
      /* 解碼失敗時往下嘗試一般 filename */
    }
  }

  const plain = disposition.match(/filename="?([^";]+)"?/i);
  return plain ? plain[1] : fallback;
}

/**
 * 將 Blob 觸發為瀏覽器下載。
 * 需要 JWT 驗證的檔案不能用 <a href> 直接連結（瀏覽器不會帶 Authorization header），
 * 因此改由 axios 取得 Blob 後在前端存檔。
 */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
