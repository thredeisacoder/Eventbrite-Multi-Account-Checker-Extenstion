# Eventbrite-V2

Chrome extension giúp kiểm tra hàng loạt link Eventbrite và tách `ticket ID` thành 2 nhóm:

- `Success IDs`: link hợp lệ, trang trả về tiêu đề khác `"Something went wrong"`
- `Fail IDs`: link lỗi, timeout, không truy cập được hoặc trả về tiêu đề `"Something went wrong"`

## Tính năng

- Dán nhiều link, mỗi dòng một link
- Tự động bỏ qua dòng trống và link trùng
- Chỉ xử lý link `http` / `https`
- Tự động trích `ticket ID` từ URL Eventbrite theo mẫu `-tickets-<id>`
- Xử lý nhiều request song song để kiểm tra nhanh hơn
- Hiển thị kết quả thành 2 danh sách riêng: thành công và thất bại

## Cách hoạt động

Extension sẽ:

1. Đọc danh sách link bạn nhập vào popup
2. Lọc các link không hợp lệ
3. Trích `ticket ID` từ URL Eventbrite
4. Gửi request tới từng trang
5. Đọc thẻ `<title>` của trang
6. Phân loại ID vào `Success` hoặc `Fail`

## Cài đặt

1. Tải source code về máy
2. Mở Chrome hoặc Edge
3. Vào `chrome://extensions/` hoặc `edge://extensions/`
4. Bật `Developer mode`
5. Chọn `Load unpacked`
6. Trỏ tới thư mục dự án này

## Cách sử dụng

1. Mở extension popup
2. Dán danh sách link Eventbrite, mỗi dòng một link
3. Nhấn `Submit`
4. Chờ extension kiểm tra xong
5. Lấy kết quả trong:
   - `Success IDs`
   - `Fail IDs`

Ví dụ input:

```text
https://www.eventbrite.com/e/example-event-tickets-1234567890
https://www.eventbrite.com/e/example-event-tickets-9876543210
```

Ví dụ output:

```text
Success IDs
1234567890

Fail IDs
9876543210
```

## Cấu trúc dự án

- `manifest.json`: cấu hình Chrome extension
- `popup.html`: giao diện popup
- `popup.js`: logic xử lý link, fetch trang và phân loại kết quả

## Công nghệ sử dụng

- Chrome Extension Manifest V3
- HTML/CSS
- JavaScript thuần
- Browser APIs: `fetch`, `AbortController`, `DOMParser`

## Lưu ý

- Dự án hiện yêu cầu quyền `host_permissions` là `"<all_urls>"` để đọc nội dung tiêu đề từ các link được nhập vào
- Chỉ những URL có chứa mẫu `-tickets-<id>` mới được xử lý
- Một request sẽ bị timeout sau khoảng `8` giây
- Số lượng request chạy song song hiện tại là `6`

## Hạn chế hiện tại

- Việc phân loại đang dựa trên tiêu đề trang, nên có thể sai nếu Eventbrite thay đổi nội dung `<title>`
- Chưa có export file kết quả
- Chưa có test tự động
- Chưa có cơ chế retry cho các request lỗi tạm thời

## Định hướng phát triển

- Thêm nút copy kết quả
- Export `txt` hoặc `csv`
- Hiển thị số lượng link hợp lệ / không hợp lệ
- Bổ sung retry và log lỗi chi tiết hơn

## License

MIT
