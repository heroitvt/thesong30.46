# Châu Homestay 3D

- [Căn 30.46](https://heroitvt.github.io/thesong30.46/30.46/)

Mỗi căn có mã nguồn, hình ảnh và `package.json` riêng trong thư mục mang số căn. Để thêm căn mới, tạo một thư mục cùng cấp với `30.46` và commit cả `package-lock.json` của căn đó. GitHub Actions sẽ build mỗi căn và xuất bản tại đường dẫn mang tên thư mục.

## Chạy căn 30.46 trên máy

```sh
npm --prefix 30.46 ci
npm --prefix 30.46 run dev
```
