# KOTOBA · ことば

KOTOBA là ứng dụng học tiếng Nhật N5–N4 bằng tiếng Việt, dành cho việc ôn cấp tốc và luyện lâu dài. Đề thi FSOFT mô phỏng theo cấu hình luyện tập của KOTOBA. Bài thi mặc định có 44 câu, tối đa 100 điểm và 60 phút.

## Bắt đầu

Cần Node.js 22.12+ hoặc 24 LTS và npm.

```sh
npm ci
npm run dev
```

Mở [ứng dụng local](http://127.0.0.1:5173). Phiên bản production dùng chung mã nguồn, chạy ngoại tuyến sau khi service worker cài xong. Trên iPhone, mở bằng Safari rồi chọn Chia sẻ → Thêm vào màn hình chính.

## Học và luyện thi

- Từ vựng theo chủ đề, flashcard, phát âm bằng giọng hệ thống, ghép cặp, nhập đáp án và luyện chọn nghĩa/cách đọc.
- Kanji gồm cách đọc, từ ghép, Hán Việt, mẹo nhớ, hướng dẫn thứ tự nét và ô luyện viết.
- Ngữ pháp gồm bài tập áp dụng, bảng chia động từ và bài luyện chia từ.
- Đọc hiểu có bản dịch, từ khoá và bằng chứng. Dịch thuật và tự luận có bản mẫu, tiêu chí tự đánh giá và hồ sơ mẫu cá nhân.
- Thi thử theo năm đề cố định hoặc đề ngẫu nhiên tuỳ chỉnh, tự lưu, khôi phục, tự nộp theo deadline, chấm trắc nghiệm và tự đánh giá tự luận.
- Ôn theo lịch, sổ lỗi, yêu thích, lộ trình Sprint, XP, chuỗi học, biểu đồ và lịch hoạt động.
- Trong Cài đặt có ngày thi, mục tiêu, chế độ dài hạn, lưu JSON và khôi phục. Tiến độ, hồ sơ và bài thi lưu trong IndexedDB của trình duyệt hiện tại. Dùng tệp JSON để chuyển giữa các thiết bị.

Ứng dụng cần một giọng tiếng Nhật do thiết bị cung cấp để phát âm. Số liệu ngày sử dụng múi giờ Asia/Ho_Chi_Minh. Furigana và đáp án được ẩn trong giao diện thi. Toàn bộ ngân hàng đề có trong mã frontend để dùng ngoại tuyến.

## Kiểm tra

```sh
npm run lint
npm run typecheck
npm run validate:content
npm test
npx playwright install chromium webkit
npm run e2e
npm run build
npm run preview
```

`src/content` chứa dữ liệu học và tham chiếu bài. `src/core` chứa logic chấm điểm, deadline, sao lưu, lập lịch và kho IndexedDB. Test Playwright chạy trên build production. Có thể đặt `KOTOBA_BASE=/kotoba-japanese-learning/` trong môi trường trước khi build hoặc chạy E2E để kiểm tra theo subpath.

## Nội dung và giấy phép

- Câu ví dụ Nhật, bản dịch, giải thích tiếng Việt, bài đọc và đề luyện tập do dự án biên soạn. Hình minh hoạ Fuji, torii, sakura, Mochi và logo do dự án tạo.
- Phân cấp N5/N4 là ước lượng phục vụ ôn tập. Chạy `npm run validate:content` để xem số lượng hiện hành và kiểm tra trùng lặp, trường bắt buộc, lựa chọn đáp án, cấu trúc đề và tham chiếu.
- Số nét tham khảo [Kanji alive language data](https://github.com/kanjialive/kanji-data-media/blob/master/language-data/ka_data.csv), CC BY 4.0. Bộ thủ đối chiếu [Unicode Unihan](https://www.unicode.org/reports/tr38/#kRSUnicode).
- SVG thứ tự nét trong `src/content/strokes` từ [KanjiVG r20260714](https://github.com/KanjiVG/kanjivg/releases/tag/r20260714), © Ulrich Apel, [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/). Tệp SVG giữ nguyên dữ liệu và thông tin ghi công. Ứng dụng gộp các sơ đồ khi build để cache ngoại tuyến với ít yêu cầu hơn. Bản giấy phép đi kèm tại `public/kanjivg-license.txt`.
- Be Vietnam Pro, Noto Sans JP và Noto Serif JP được phân phối qua Fontsource theo SIL Open Font License 1.1.

## GitHub Pages

Workflow `.github/workflows/deploy.yml` kiểm tra, build theo Pages base path và triển khai từ nhánh main. Ứng dụng dùng hash router, nên link tới bài và reload hoạt động trên hosting tĩnh. Workflow lấy base path của website từ action configure-pages. Có thể chạy lại từ tab Actions.
