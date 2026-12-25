# Nhật ký phát triển – Dịch Quán

Ghi lại những việc đã làm, mới nhất ở cuối. Giờ Việt Nam (UTC+7), lấy theo thời điểm file được ghi.

## 2026-12-24

### 10:32 – Tạo project

- Tạo web app bằng Vite 8, React 19, TypeScript 7 (template `react-ts`), cài dependency bằng npm.
- Xóa phần demo của template, thay bằng trang khung.
- Đặt `lang="vi"` trong `index.html`.

### 10:37 – Giao diện phong cách đạo quán

- Đặt tên app là **Dịch Quán**.
- Thêm menu bên trái, thu/mở được và nhớ trạng thái trong `localStorage`. Trên màn hình hẹp (tối đa 720px), menu mặc định thu gọn.
- Thêm ba trang với nội dung tạm: Khởi Quái, Điển Tịch, Tàng Thư Các.
- Chuyển trang bằng hash trên URL (ví dụ `#/khoi-quai`), không dùng thư viện router.
- Màu gỗ sơn mài, đồng, giấy và đỏ chu sa; tự đổi sáng/tối theo hệ thống.
- Nền trang có hình bát quái Tiên Thiên, favicon là hình thái cực.
- Cài font `@fontsource-variable/eb-garamond` (có đủ dấu tiếng Việt, giấy phép OFL).

### 10:46 – Sửa sidebar, thêm Quái Lục

- Bỏ chữ 易觀 cạnh tên app, thay chữ Hán ở menu bằng icon SVG.
- Bỏ nút "Thu gọn" ở chân menu; bấm vào hàng logo Dịch Quán để thu/mở.
- Thêm khu vực tài khoản ở chân menu, hiện là hình chờ "Khách – Chưa đăng nhập".
- Thêm trang **Quái Lục**, hiện còn trống.
- Đổi Tàng Thư Các thành nơi chứa sách và ghi chú.

### 10:48 – Hiệu ứng logo

- Logo xoay một vòng trong 0,6 giây khi thu menu và xoay ngược lại khi mở.
- Không chạy hiệu ứng nếu máy bật chế độ giảm chuyển động.

### 10:50 – Gọn menu

- Bỏ dòng mô tả nhỏ dưới tên các mục trong menu.

### 11:07 – Tài liệu

- Tạo thư mục `docs` và file nhật ký này.

### 11:12 – Lập quẻ thủ công

- Khởi Quái: chọn Âm/Dương và Động cho từng hào, đủ 6 hào thì hiện quẻ chủ, quẻ hỗ, quẻ biến.
- Quẻ hỗ lấy hào 2-3-4 làm hạ quái, hào 3-4-5 làm thượng quái. Quẻ biến đổi các hào động.
- Hào động có dấu `○` (lão dương) hoặc `×` (lão âm).
- Thêm dữ liệu 8 quái và tên 64 quẻ (`src/data/hexagrams.ts`), phần tính quẻ tách riêng (`src/lib/hexagram.ts`).
- Tung xu và Mai Hoa chưa dùng được, có tooltip "Đang phát triển".
- Quẻ đang nhập chưa được lưu: tải lại trang hoặc chuyển mục là mất.

### 11:16 – Tự chạy dev server

- Thêm `.vscode/tasks.json` để VS Code tự chạy `npm run dev` khi mở thư mục. File này bị `.gitignore` bỏ qua nên chỉ có trên máy đang dùng.

### 11:17 – Đổi cách đánh dấu hào động

- Hào động chuyển cả vạch sang màu đỏ, bỏ dấu `○` và `×`.

### 11:19 – Câu hỏi và thời gian lập quẻ

- Khởi Quái: thêm ô "Việc cần hỏi" (không bắt buộc) và ô chọn thời gian lập quẻ, mặc định là lúc mở trang, có nút "Bây giờ".
- Hiện thứ, ngày dương lịch và giờ địa chi; giờ Tý tính từ 23:00 đến 0:59 (`src/lib/time.ts`).
- Phần kết quả nhắc lại câu hỏi và thời gian.
- Chưa có âm lịch và can chi. Câu hỏi và thời gian cũng chưa được lưu.

### 11:23 – Nhập thời gian theo dương lịch hoặc âm lịch

- Thay ô chọn của trình duyệt bằng các ô ngày, tháng, năm, giờ (24 giờ), phút.
- Chọn nhập theo dương lịch hoặc âm lịch; app tự đổi và luôn hiện cả hai.
- Âm lịch tính theo múi giờ Việt Nam (UTC+7), có tháng nhuận, nhập được năm 1900–2100 (`src/lib/lunar.ts`).
- Ngày âm đổi lúc 0:00, chưa theo lối sang ngày mới từ 23:00.
- Mới có can chi của năm; ngày, tháng, giờ để sau.
- Đã kiểm tra: đổi xuôi ngược khớp cho mọi ngày từ 1900 đến 2100; các ngày Tết và tháng nhuận đem đối chiếu đều khớp.
- Sai số đã biết: 4 tháng âm có thể lệch 1 ngày vì sóc rơi sát nửa đêm (quanh 20/6/1944, 7/7/1967, 9/12/2072, 19/10/2085). Lịch in trước 1968 có thể khác do múi giờ.

### 11:26 – Khởi Quái hai cột

- Màn hình rộng: cột trái nhập, cột phải hiện quẻ và đứng yên khi cuộn. Màn hình hẹp vẫn là một cột.
- Chia cột theo bề rộng vùng nội dung (từ 1080px), nên thu menu lại có thể đủ chỗ cho hai cột.
- Hình quẻ lớn hơn. Khi chưa đủ hào thì hiện sẵn ba khung quẻ nét đứt.
- Phần dưới cột phải để dành cho ô luận đoán và nút lưu.

### 13:25 – Can chi từng hào

- Quẻ chủ và quẻ biến hiện can chi bên phải từng hào, theo bảng nạp giáp truyền thống (Kinh Phòng). Quẻ hỗ không hiện.
- Can chi của hào chỉ phụ thuộc thượng quái và hạ quái, không phụ thuộc thời gian lập quẻ.
- Bảng nạp giáp nằm cùng dữ liệu 8 quái (`src/data/hexagrams.ts`).
- Khi cột kết quả không đủ chỗ cho ba quẻ, quẻ biến xuống hàng dưới.
- Chưa có ngũ hành, lục thân, thế/ứng và lục thú.

### 13:29 – Ngũ hành, lục thân, thế/ứng

- Bỏ can của từng hào, chỉ giữ chi kèm ngũ hành (ví dụ "Tuất - Thổ"). Chữ đổi màu theo hành, có màu riêng cho nền sáng và nền tối; vạch hào vẫn chỉ dùng màu đỏ cho hào động.
- Kim dùng xám bạc, Thủy dùng xanh dương, vì trắng và đen khó đọc hoặc lẫn với chữ thường.
- Thêm lục thân cho quẻ chủ và quẻ biến. Lục thân của quẻ biến tính theo cung của quẻ chủ.
- Thêm thế/ứng, chỉ hiện ở quẻ chủ.
- Cung của quẻ được tính từ 8 quẻ thuần (`src/lib/hexagram.ts`), chưa hiện tên cung trên màn hình.
- Đã kiểm tra: cung và vị trí thế/ứng của cả 64 quẻ khớp bảng bát cung.

### 13:33 – Can chi ngày, tháng, giờ và lục thú

- Hiện can chi giờ, ngày, tháng dưới dòng âm lịch.
- Can chi ngày đổi lúc 23:00. Ngày âm lịch vẫn đổi lúc 0:00, nên từ 23:00 đến 23:59 hai dòng lệch nhau một ngày.
- Tháng can chi tính theo tiết khí, xét tới giờ phút lập quẻ; tháng Dần bắt đầu từ Lập Xuân. Lập quẻ trong vài phút sát lúc giao tiết thì nên đối chiếu thêm với lịch.
- Thêm lục thú ở quẻ chủ, an theo can ngày từ hào Sơ lên.
- Sửa lỗi quẻ hỗ giãn quá rộng trên màn hình lớn, đẩy quẻ biến ra sát mép phải.

### 13:35 – Canh đều ba quẻ

- Ba quẻ chia cột bằng nhau, vạch hào dài tối đa 200px và dày như ở bước chọn hào.
- Chữ mỗi hào xếp hai dòng: lục thân trên chi, lục thú trên thế/ứng.
- Chỉ chia cột nhập và cột kết quả khi vùng nội dung từ 1300px (trước là 1080px). Hẹp hơn thì kết quả nằm dưới phần nhập, để ba quẻ có đủ chỗ.

### 13:41 – Trình bày kết quả theo hai bảng

- Trên là hình quẻ chủ và quẻ biến kèm tên và họ quẻ, dưới là hai bảng hào đặt cạnh nhau. Vùng kết quả hẹp hơn 800px thì xếp dọc.
- Dòng có hào động tô đỏ ở cả hai bảng và hai hình quẻ; riêng cột Chi – Hành luôn giữ màu ngũ hành.
- Thêm họ quẻ, lục hợp/lục xung, phục thần và tuần không (đánh dấu K, tính theo ngày lập quẻ).
- Ẩn quẻ hỗ vì lối Lục Hào không dùng; hàm tính quẻ hỗ vẫn còn trong `src/lib/hexagram.ts`. Bỏ số thứ tự và dòng thượng quái/hạ quái.
- Khi không có hào động, cột Lục Thú chuyển sang bảng quẻ chủ.
- Chia cột nhập và cột kết quả khi vùng nội dung từ 1436px (trước là 1300px).
- Chưa có câu đề của từng quẻ (như "Hổ lạc hãm khanh"), cần nguồn dữ liệu.

### 13:52 – Giao diện mới theo hình mẫu

- Nền trang có núi, mặt trời, dải lụa và cành mai, thay cho hình bát quái. Tranh vẽ bằng SVG trong `src/components/Scenery.tsx`, có thể thay bằng file tranh sau.
- Menu nền đỏ nâu, mục đang chọn là nút đỏ, có nét núi ở phía dưới.
- Khởi Quái: phần nhập nằm trong một thẻ, tên quẻ trên biển đỏ, hình quẻ trong vòng tròn, hai bảng gộp thành một thẻ.
- Thêm nút "Khởi quẻ": chỉ bấm được khi đủ 6 hào, bấm rồi mới hiện quẻ. Sau đó sửa hào hay thời gian thì kết quả tự cập nhật; "Xóa hết" ẩn kết quả.
- Khi kết quả nằm dưới phần nhập, bấm "Khởi quẻ" sẽ cuộn tới kết quả.
- Hai cột khi vùng nội dung từ 1440px. Khi vùng nội dung hẹp, nút Âm/Dương/Động xuống dưới vạch hào.

### 13:58 – Tranh nền sắc nét hơn

- Núi, dải gió, cành mai và nét núi ở menu được đồ lại từ hình mẫu thành nét vector, nằm trong `src/assets/scenery/`. Thay cho tranh tự vẽ trước đó.
- Núi, dải gió và nét núi ở menu lấy màu từ CSS nên đổi theo nền sáng/tối. Cành mai có màu sẵn trong file.

### 15:36 – Ẩn/hiện bảng lập quẻ

- Khi đã có kết quả, góc trên bên phải bảng lập quẻ có icon để ẩn bảng; kết quả khi đó chiếm hết chiều ngang. Dữ liệu đã nhập được giữ nguyên khi hiện lại.
- Ở màn hình một cột, bảng lập quẻ rộng hết vùng nội dung và vạch hào co giãn theo.

### 15:44 – Công cụ Vòng Trường Sinh

- Thêm icon cạnh icon ẩn bảng để mở Vòng Trường Sinh. Khung này thay chỗ bảng lập quẻ, kết quả vẫn xem được bên cạnh; góc khung có icon bút lông để về bảng lập quẻ và icon để ẩn khung.
- Khung gồm sơ đồ 12 địa chi có chữ M (Mộ) hoặc T (Tuyệt) ở góc ô, trỏ vào để xem của hành nào, và bảng 12 giai đoạn của ngũ hành (`src/components/LifeStages.tsx`).
- Trỏ hoặc chạm vào một ô thì hiện mũi tên nhị hợp, tam hợp, xung và hình tới các chi liên quan, các ô còn lại mờ đi. Tam hợp vẽ thành tam giác theo thứ tự, ví dụ Thân → Tý → Thìn → Thân.
- Bấm vào chú thích dưới sơ đồ để bật/tắt từng loại mũi tên; đóng công cụ thì trở lại bật hết.
- Hình gồm hai bộ tam hình (Dần → Tỵ → Thân, Sửu → Tuất → Mùi), Tý và Mão hình nhau, còn Thìn, Ngọ, Dậu, Hợi tự hình.
- Bảng tính từ chi khởi Trường Sinh của mỗi hành, đi thuận 12 chi. Thổ khởi ở Thân, giống Thủy.

### 16:16 – Đào hoa và dịch mã

- Bảng hào có thêm cột "Sao": "Đào" cho hào trùng đào hoa, "Mã" cho hào trùng dịch mã, tính theo chi ngày lập quẻ (đổi ngày lúc 23:00).
- Chưa đánh dấu ở phục thần.
- Trên màn hình hẹp, bảng hào viết tắt lục thân (Huynh, Tử, Tài, Quan, Phụ) và lục thú (Long, Tước, Trần, Xà, Hổ, Vũ) để không phải cuộn ngang.

### 18:05 – Chọn nhanh khi lập quẻ thủ công

- Khởi Quái: thêm khối "Chọn nhanh" phía trên 6 hào, gồm thượng quái và hạ quái, mỗi lựa chọn có hình quái (`src/components/QuickInput.tsx`).
- Khối này và 6 hào bên dưới luôn khớp nhau: chọn quái thì điền 3 hào tương ứng, sửa từng hào thì quái đổi theo. Quái chưa đủ 3 hào thì để trống.
- Hào động vẫn chọn ở từng hào. Đổi quái vẫn giữ các hào động đã chọn.

### 18:08 – Mở công cụ sau khi khởi quẻ

- Bấm "Khởi quẻ" thì khung Vòng Trường Sinh thay chỗ bảng lập quẻ. Bấm icon bút lông để về bảng, dữ liệu đã nhập vẫn còn.

### 18:10 – Ẩn/hiện bảng 12 giai đoạn

- Vòng Trường Sinh: thêm nút ẩn/hiện bảng 12 giai đoạn dưới sơ đồ. Lựa chọn được nhớ trên trình duyệt.

### 18:15 – Quan hệ của từng hào

- Bấm vào một hào ở bảng quẻ chủ thì Vòng Trường Sinh hiện thêm bảng quan hệ của hào đó với nguyệt, nhật và các hào còn lại; hào động có màu đỏ. Bấm lại để bỏ chọn.
- Bảng gồm sinh khắc, nhị hợp, tam hợp, xung, hình, và giai đoạn nếu là Trường Sinh, Đế Vượng, Mộ hoặc Tuyệt. Tam hợp ghi khi hai chi cùng một cục, chưa xét đủ ba chi.
- Hào động có thêm hàng "Hào biến" của chính nó. Hào biến của các hào khác không liệt kê.
- Bảng nằm bên phải sơ đồ, hoặc dưới sơ đồ khi khung hẹp. Phần tính nằm trong `src/lib/relations.ts`.

### 18:22 – Ghim sơ đồ theo hào đang chọn

- Khi chọn một hào, sơ đồ Vòng Trường Sinh tô nền ô chi của hào đó và hiện mũi tên của chi này. Trỏ vào ô khác thì hiện mũi tên của ô đó, bỏ ra thì trở lại theo hào đang chọn.

### 18:23 – Làm mờ chi không có trong quẻ

- Khi đã khởi quẻ, sơ đồ Vòng Trường Sinh làm mờ các chi không có trong 6 hào quẻ chủ và các mũi tên nối tới chúng. Chưa khởi quẻ thì vẫn làm mờ các chi không liên quan tới ô đang trỏ.

## 2026-12-25

### 07:00 – Sơ đồ dòng chảy sinh khắc

- Bỏ bảng quan hệ của từng hào, thay bằng sơ đồ vòng ngũ hành hiện ngay khi khởi quẻ. Các hào nằm trong ô của hành mình, mỗi ô ghi kèm lục thân.
- Vòng ngoài là tương sinh, các đường bên trong là tương khắc. Mũi tên đi ra từ hào động thì đậm và chảy, giữa các hào tĩnh thì mờ.
- Hành không có hào vẽ nét đứt, kèm phục thần; dòng sinh qua đó thành đường chấm.
- Nguyệt và Nhật là hai nút phía trên vòng, mũi tên nét đứt chỉ sinh, khắc hoặc phù (cùng hành) tới các hành có hào.
- Hào biến ghi cạnh hào động: `←` là có tác động (màu theo sinh, khắc, phù), `–` là không.
- Bấm một hào ở sơ đồ hoặc ở bảng quẻ chủ để chỉ làm nổi dòng của hào đó; dưới sơ đồ ghi quan hệ với nguyệt, nhật và hào biến. Bật tắt được Nguyệt, Nhật, Sinh, Khắc, Phù.
- Sơ đồ nằm trong `src/components/ElementFlow.tsx`.

### 07:07 – Chú giải cho sơ đồ

- Thêm chú giải dưới sơ đồ dòng chảy: các loại nét mũi tên, ô hành vắng mặt, hào động và hào biến. Ẩn được, và nhớ lựa chọn trong `localStorage`.

### 07:11 – Con dấu Đ cho hào động

- Chữ hào động không còn màu đỏ vì trùng với hành Hỏa. Trên sơ đồ, hào động có con dấu Đ đỏ chu sa và chữ đậm; ở bảng quẻ chủ và quẻ biến, hàng hào động chỉ in đậm.
- Với hào biến, chỉ dấu `←` mang màu sinh, khắc, phù.

### 07:15 – Giải thích khi trỏ vào mũi tên

- Trỏ hoặc chạm vào một mũi tên của sơ đồ dòng chảy thì mũi tên sáng lên và hiện khung giải thích: hành nào sinh, khắc hay phù hành nào, lục thân, và hào động hay hào tĩnh. Chạm ra ngoài để ẩn.
- Hào biến dùng cùng kiểu khung này thay cho khung mặc định của trình duyệt.

### 07:19 – Rút gọn khung giải thích

- Khung khi trỏ vào mũi tên chỉ còn tên quan hệ: Sinh, Khắc, Phù; dòng sinh bị đứt ghi "Sinh (đứt)".
- Mũi tên từ nguyệt, nhật ghi thêm "Hợp" khi nhị hợp với một hào của hành đó, hoặc với hào đang chọn.

### 07:23 – Hiện xung trên sơ đồ dòng chảy

- Hào bị nguyệt hoặc nhật xung có ký hiệu tia chớp trên dòng của hào, kèm tên Nguyệt hay Nhật nếu đủ chỗ; trỏ vào dòng để xem bên nào xung. Ký hiệu hiện cả khi hào khắc ngược lại nguyệt, nhật nên không có mũi tên.
- Khung của mũi tên từ nguyệt, nhật ghi thêm "Xung".

### 07:35 – Ám động

- Hào tĩnh vượng tướng (nguyệt sinh hoặc cùng hành, và không bị nguyệt xung) mà bị nhật xung thì là ám động. Hào tĩnh hưu tù bị nhật xung vẫn chỉ có ký hiệu xung.
- Trên sơ đồ, hào ám động có con dấu Đ rỗng, và mũi tên đi ra từ hào đó đậm như của hào động.
- Phần xét nằm ở `isStirred` trong `src/lib/relations.ts`.

### 07:38 – Xung từ hào động

- Hào bị hào động khác xung cũng có tia chớp, kèm tên hào động nếu đủ chỗ; trỏ vào để xem hào nào xung. Hai hào động xung nhau thì cả hai đều có. Hai hào tĩnh xung nhau không đánh dấu.
- Mũi tên từ hành của hào động ghi thêm "Xung" khi hào đó xung một hào của hành kia.
- Ám động vẫn chỉ xét nhật xung.

### 07:43 – Ẩn Vòng Trường Sinh, chú giải dùng nút +/−

- Sau khi khởi quẻ, có nút `−`/`+` cạnh tiêu đề Vòng Trường Sinh để ẩn hiện sơ đồ 12 chi và bảng 12 giai đoạn. Khi ẩn, sơ đồ dòng chảy dùng hết chiều ngang. Lựa chọn được nhớ trong `localStorage`.
- Chú giải của sơ đồ dòng chảy cũng dùng nút `−`/`+` cạnh tiêu đề.
- Nút ẩn cả khung ở góc phải đổi tên thành "Ẩn bảng công cụ".

### 14:50 – Hợp và hình trong dòng chảy sinh khắc

- Dưới sơ đồ có thêm danh sách "Hợp – Hình" gồm nhị hợp, tam hợp và hình. Chọn một hào thì chỉ còn các mục của hào đó.
- Trỏ vào hào thì khung giải thích ghi thêm hợp, hình với bên nào.
- Nhị hợp và hình cần một bên là nguyệt, nhật hoặc hào động; hai hào tĩnh không ghi. Hào biến chỉ xét với hào động sinh ra nó. Tự hình ghi trong mục hình.
- Tam hợp cần đủ ba chi từ các hào, nguyệt, nhật, và có ít nhất một hào động. Hào biến không tham gia lập cục.
- Khi chọn một hào, dòng ghi chú ghi "Bán tam hợp" nếu hào cùng cục với nguyệt, nhật hoặc hào biến nhưng chưa thành cục.

## Các mục trong app

| Mục | Vai trò | Trạng thái |
|---|---|---|
| Khởi Quái | Lập quẻ | Lập thủ công được; Tung xu, Mai Hoa đang phát triển |
| Quái Lục | Lưu quẻ đã lập kèm luận đoán | Trang trống, chưa lưu được |
| Điển Tịch | Tra cứu bát quái, 64 quẻ, ngũ hành | Mới có danh mục dự kiến |
| Tàng Thư Các | Sách và ghi chú cá nhân | Trang trống |

## Định hướng đã chốt

- Nhập quẻ bằng tay trước, các cách lập quẻ khác bổ sung sau.
- App chỉ hỗ trợ; phần luận giải do người dùng tự viết.
- Quẻ đã lập được lưu kèm luận đoán.
- App sẽ có đăng nhập.

## Việc còn lại

- [ ] Chốt lối luận (Lục Hào, hay quẻ từ/hào từ, Mai Hoa) để biết cần hiển thị dữ liệu gì
- [x] Nhập quẻ bằng tay ở Khởi Quái
- [x] Câu hỏi và thời gian lập quẻ
- [x] Đổi dương lịch và âm lịch
- [x] Chi và ngũ hành từng hào (nạp giáp)
- [x] Lục thân, thế/ứng
- [x] Lục thú
- [x] Can chi ngày, tháng, giờ (tháng tính theo tiết khí)
- [ ] Lập quẻ bằng Tung xu và Mai Hoa
- [ ] Lưu quẻ và luận đoán ở Quái Lục
- [ ] Nội dung cho Điển Tịch và Tàng Thư Các
- [ ] Đăng nhập, kèm backend và database

## Khi trang không tự cập nhật

1. Kiểm tra terminal `dev server` còn chạy không. Mỗi project chỉ chạy được một dev server.
2. Bấm F5.
3. Nếu vẫn lỗi, mở file vừa sửa và lưu lại. Dev server có thể đã đọc file lúc đang ghi dở và giữ bản rỗng.

## Lệnh thường dùng

```bash
npm run dev      # chạy thử
npm run build    # kiểm tra kiểu và build
npm run lint     # kiểm tra lỗi code
```
