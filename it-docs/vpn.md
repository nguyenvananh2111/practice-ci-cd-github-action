# Hướng dẫn cài VPN (dữ liệu giả, dùng cho bài học)

Áp dụng cho laptop công ty mới (Windows 11 và macOS 14 trở lên).

1. Mở Company Portal, cài ứng dụng **FortiClient VPN 7.4**.
2. Thêm kết nối mới:
   - Tên: Company VPN
   - Server: vpn.company.test
   - Port: 443
3. Đăng nhập bằng email công ty (dạng e002@company.test) và mã OTP trên ứng dụng Authenticator.
4. Kết nối thành công khi biểu tượng chuyển xanh và truy cập được https://intranet.company.test.

## Lỗi thường gặp
- "Credential or SSLVPN configuration is wrong" (-7200): sai mật khẩu hoặc OTP hết hạn. Đợi mã OTP mới rồi thử lại.
- Kết nối xong nhưng không vào được intranet: tắt VPN cá nhân khác (nếu có), khởi động lại FortiClient.
- Vẫn lỗi sau 2 lần thử: tạo ticket IT, loại "network".
