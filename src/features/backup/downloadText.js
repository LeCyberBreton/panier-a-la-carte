/**
 * Offers a text to the user as a downloaded file. A plain text type lets the
 * file go through any messaging or storage application.
 * @param {string} fileName The name proposed to the user.
 * @param {string} text The content.
 */
export function downloadText(fileName, text) {
  const url = URL.createObjectURL(new Blob([text], { type: "text/plain" }));
  const link = document.createElement("a");
  link.href = url;
  link.download = fileName;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
