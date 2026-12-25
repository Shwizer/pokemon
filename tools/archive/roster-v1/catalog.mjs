// Catalog 2.0 đúng byte lúc các báo cáo lưu trữ được tạo. Catalog của Lab đã sửa phần tách kỹ năng sau đó,
// nên lệnh và test lịch sử đọc bản này để tái lập đúng kết quả cũ.
import { readFileSync } from "node:fs";
import { gunzipSync } from "node:zlib";

export const archivedCatalogBytes = gunzipSync(readFileSync(new URL("./catalog-2.0.json.gz", import.meta.url)));
export const archivedCatalog = JSON.parse(archivedCatalogBytes);
