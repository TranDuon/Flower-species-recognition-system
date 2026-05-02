# Xuất PNG từ `Luồng.drawio` (đính kèm báo cáo)

File **`lý thuyết/Luồng.drawio`** đã được cập nhật khớp sơ đồ ASCII trong **`Khối/00-tong-quan.md`** (nhánh **flowers-api → MongoDB flower_catalog**, artifact **`aitraining/artifacts/`**, nhãn training cập nhật).

## Cách 1 — diagrams.net (khuyến nghị)

1. Mở https://app.diagrams.net (hoặc Draw.io Desktop).
2. **File → Open from → Device…** → chọn `lý thuyết/Luồng.drawio`.
3. Chỉnh lại bố cục nếu cần (kéo các khối cho thẳng hàng).
4. **File → Export as → PNG…**
   - Tích **Border** / độ phân giải **300 DPI** (hoặc zoom 200%) nếu báo cáo cần nét đẹp.
5. Lưu vào cùng thư mục, ví dụ: **`lý thuyết/so-do-luong-tong-quan.png`**.

Trong Word/LaTeX/Markdown báo cáo: **Insert picture** hoặc `![Sơ đồ luồng](so-do-luong-tong-quan.png)`.

## Cách 2 — Draw.io Desktop (nếu đã cài)

```powershell
# Đường dẫn có thể khác tùy bản cài
& "$env:LOCALAPPDATA\Programs\draw.io\draw.io.exe" --export --format png --output "lý thuyết\so-do-luong-tong-quan.png" "lý thuyết\Luồng.drawio"
```

*(Tham số chính xác phụ thuộc phiên bản; nếu lệnh lỗi, dùng Cách 1.)*

## Xem nhanh trên GitHub (không cần PNG)

File **`so-do-luong-tong-quan.md`** chứa khối **Mermaid** — render trực tiếp trên GitHub khi mở file Markdown đó.
