# Đặc tả UI — AIC Retrieval Tool

Tài liệu thuần UI. Backend chỉ xuất hiện khi cần nói rõ một panel *nhận về* cái gì.
Mục tiêu: đọc xong là dựng được wireframe và biết mỗi chỗ nhập cái gì, hiện ra cái gì.

Khổ màn hình chuẩn: **1920×1080**, một màn hình một người.

> **Quy ước triển khai hiện hành (29/07/2026):** phần mô tả của tài liệu dùng tiếng Việt để đội phát triển dễ trao đổi; **mọi chuỗi hiển thị trong sản phẩm, placeholder và gợi ý autocomplete phải dùng tiếng Anh**. Các wireframe tiếng Việt bên dưới chỉ mô tả ý nghĩa, không phải UI copy. Giao diện sáng và các quy định bổ sung trong bản này là chuẩn hiện hành, thay thế những chỉ dẫn nền tối/role cố định trước đây.

---

## 0. Sáu nguyên tắc chi phối mọi quyết định bên dưới

1. **Thumbnail là nội dung, mọi thứ khác là khung.** Ảnh chiếm ≥60% diện tích màn hình. Chrome phải lùi lại về mặt thị giác.
2. **Không điều hướng trang.** Không router, không tab chuyển màn. Mọi thứ là panel cố định + overlay trượt lên. Chuyển trang = mất ngữ cảnh = mất giây.
3. **Không bao giờ nhảy layout.** Ảnh chưa tải phải giữ đúng ô. Grid dịch một dòng lúc mắt đang quét là hỏng cả lượt quét.
4. **Số phải đọc được liếc mắt.** Mọi ID, timestamp, số đếm dùng font mono, canh cột. Người dùng đối chiếu `L01_V001` với `L01_V004` trong 300 mili giây.
5. **Màu chỉ dùng cho trạng thái, không dùng để trang trí.** Trên nền xám, một chấm đỏ đập vào mắt. Nếu giao diện đã sẵn nhiều màu thì chấm đỏ đó biến mất.
6. **Mỗi thao tác trên đường tới nút nộp phải có phím tắt.** Chỉ làm được bằng chuột = coi như thiếu.

---

## 1. Bản đồ màn hình

Một ứng dụng, năm **chế độ trạm**. Role không bị khoá lúc đăng nhập: người dùng đổi trực tiếp giữa `Q1`, `Q2`, `V1`, `V2`, `CAP` trên HUD; `Ctrl+Shift+R` chuyển nhanh theo đúng thứ tự đó. `Practice` và `Wall` là hai chế độ phụ độc lập.

| Chế độ | Ai dùng | Màn hình chính |
|---|---|---|
| `OPERATOR` | Q1, Q2 | Query + Result Canvas + Query Board |
| `VERIFIER` | V1, V2 | Queue + Inspector (không có ô search) |
| `CAPTAIN` | CAP | Ranked Candidates + Submit + Log |
| `SOLO` | luyện tập một mình | Gộp cả ba, dùng khi tập/sơ tuyển |
| `WALL` | màn chiếu chung (nếu có) | Chỉ Query Board + đồng hồ, cỡ chữ lớn |

**Overlay** (trượt lên trên màn hình đang mở, không thay thế nó):
`Inspector` · `Sketch Canvas` · `Confirm Submit` · `Settings` · `Command Palette`

---

## 2. Shell chung — thanh HUD

Cao 64px, dính đỉnh, có ở mọi chế độ. Trái sang phải:

```
┌────────────────────────────────────────────────────────────────────────────┐
│ AIC Retrieval  [Q1][Q2][V1][V2][CAP] [Practice][Wall]  ⏱03:42  TASK  ●Online │
└────────────────────────────────────────────────────────────────────────────┘
```

| Phần tử | Nhập vào | Hiện ra | Ghi chú |
|---|---|---|---|
| Đồng hồ | — | `mm:ss` còn lại + thanh tiến trình | Đồng bộ từ server, không bấm tay. <60s → nền chuyển đỏ, không nhấp nháy (nhấp nháy gây hoảng và che mất chữ) |
| Task hiện tại | CAP chọn từ dropdown, hoặc tín hiệu server | `KIS-TEXTUAL` / `KIS-VIDEO` / `AVS` / `VQA` | **CAP được đổi task trực tiếp trên HUD** để mô phỏng/chuyển bài toán; role khác chỉ đọc. Nếu server đổi task, UI vẫn đồng bộ cho cả đội |
| Trạng thái kết nối | — | `●online` / `●offline` / `●đang thử lại` | Offline vẫn làm việc được, chỉ mất đồng bộ |
| Bộ đếm giỏ | click → mở giỏ | `Basket 7` | Ở AVS đổi thành `37 shot / 24 video` |
| Attempts | — | số lượt nộp còn lại | Chỉ đọc, ai cũng thấy |
| Role switcher | click `Q1/Q2/V1/V2/CAP` | role active có nền trắng, chữ/viền xanh dương; màn hình đổi theo role | Luôn hiện trên HUD; giữ task và ngữ cảnh hiện tại khi đổi role |
| Chế độ phụ | click `Practice/Wall` | chuyển sang luyện tập hoặc màn chiếu | Tách bằng divider để không nhầm với role thi đấu |
| ⚙ | click | mở Settings | |

**Đổi task xoá gì:** giỏ hiện tại được lưu trữ theo task và dọn khỏi màn hình đang xem. Không hỏi xác nhận. Nút `Ctrl+Shift+H` mở lại giỏ của câu trước nếu cần đối chiếu. Nếu CAP đang đổi task thủ công, task mới phải hiện ngay cho toàn bộ role.

---

## 3. Thư viện component

### 3.1 Query Chip

```
┌──────────────────────────────────┐
│ 🔤 người mặc áo blouse trắng  ⋮ ×│
│    ●●●○  ← trọng số               │
└──────────────────────────────────┘
```

| | |
|---|---|
| **Nhập** | Văn bản tự do bằng tiếng Anh. Prefix là **tuỳ chọn**, gồm `text:`, `next:`, `ocr:`, `asr:`, `obj:`; không có prefix vẫn là một query hợp lệ |
| **Trả** | Chip xuất hiện tức thì; Result Canvas re-rank ngay, không cần bấm nút riêng |
| **Trạng thái** | bật (đầy) · tắt (mờ 40%, gạch ngang) · đang chạy (viền chạy nhẹ) |
| **Thao tác** | `×` xoá · click thân chip → bật/tắt · `⋮` đổi trọng số · kéo để đổi thứ tự (chỉ có ý nghĩa với `next:`) |
| **Icon theo loại** | 🔤 text · ➡ next · 🔍 ocr · 🔊 asr · ▣ obj |

**Tắt phải giữ được kết quả cũ trong bộ nhớ** để bật lại là tức thì. Ở chung kết, người ta bật-tắt một chip 3–4 lần để so — mỗi lần chờ 2 giây là mất 8 giây.

#### Autocomplete trong ô query

- Gợi ý xuất hiện ngay từ ký tự đầu tiên và **không ép** từ đầu phải là `ocr:`/`obj:`/`asr:`. Ở trạng thái rỗng, danh sách gồm prefix và các mẫu mô tả scene bằng tiếng Anh.
- Nếu token đầu tiên khớp `text:`/`next:`/`ocr:`/`obj:`/`asr:`, phần sau dấu `:` dùng autocomplete theo ngữ cảnh. Ví dụ `obj: amb` gợi ý lớp object thật; `ocr: Emerg` gợi ý text đã index.
- Từ thứ hai trở đi là nội dung tự do của người dùng. Hệ thống có thể xổ gợi ý theo dữ liệu/context, nhưng người dùng luôn được giữ nguyên chuỗi đã gõ; không có prefix bắt buộc và không chặn query lạ.
- Mỗi lựa chọn được đánh số `1`–`9`. `↑/↓` đổi focus, `Tab` nhận lựa chọn, phím số chọn nhanh và `Enter` chạy query. Tất cả nhãn, mô tả và metadata trong danh sách dùng tiếng Anh.
- Với autocomplete theo dataset (object/OCR/ASR), hiển thị số lượng tương ứng để người dùng ước lượng độ rộng trước khi chạy.

### 3.2 Filter Control (có ở cả Q1/Q2, mặc định mở ở Q2)

Ba dạng, mỗi dạng một kiểu nhập:

| Dạng | Nhập | Trả ngay bên cạnh |
|---|---|---|
| **Văn bản** (OCR / ASR / tiêu đề) | ô gõ + toggle `bỏ dấu` `fuzzy` + chọn vùng `chyron/scene/cả hai` | số keyframe khớp, cập nhật khi gõ |
| **Đếm đối tượng** | autocomplete lớp → toán tử `≥ = ≤` → bucket `1 / 2 / 3-4 / 5-10 / >10` | số khớp |
| **Chọn / khoảng** | checkbox, khoảng ngày, lưới 3×3 vị trí | số khớp, và **% bị loại** với filter loại trừ |

Q1 và Q2 có cùng capability nhưng khác preset để giữ hai hướng tìm độc lập:

- `Q1 · Semantic-first`: autocomplete ưu tiên `text:`, `next:`, visual similarity và Sketch; Advanced Filters thu gọn lúc mở màn nhưng có nút `Open` để dùng ngay.
- `Q2 · Evidence-first`: autocomplete ưu tiên `ocr:`, `obj:`, `asr:`; Advanced Filters mở sẵn.
- Cả hai lane đều hiện badge `ALL TOOLS`. Đây là hướng dẫn mềm, không phải phân quyền. Khi đổi role, thứ tự gợi ý và trạng thái mặc định đổi theo role; query đang có không bị xoá.

Ba hành vi bắt buộc:
- **Autocomplete chỉ hiện lớp có thật trong dữ liệu, kèm số lượng.** Gõ `xe` → `xe máy (48k)`, `xe cứu thương (312)`. Không bao giờ để người gõ ra một lớp không tồn tại rồi ngồi nhìn màn hình trống.
- **Chặn rỗng.** Filter nào đưa kết quả về 0 thì hiện cảnh báo *trước khi* áp: `Filter này loại hết 2.847 kết quả. Vẫn áp dụng?`
- **Nút `Chỉ dùng filter`** — chạy được mà không cần bất kỳ query text nào. Nếu UI bắt buộc phải có text mới search thì trục thứ hai coi như không tồn tại.

### 3.3 Result Tile

Đơn vị hiển thị cơ bản. 240×135 ở mật độ 6 cột.

```
┌────────────────────────┐
│                        │
│      thumbnail         │
│                        │
│ L01_V001      02:07.3  │ ← mono, luôn hiện
│ ▓▓▓▓▓▓▓░░░        ×4  │ ← score bar, số bản trùng
└────────────────────────┘
```

| | |
|---|---|
| **Nhập** | hover / focus bàn phím; `Space` `Enter` `s` `x` |
| **Trả** | `Space` → mở Inspector · `Enter` → đẩy vào giỏ (viền xanh) · `s` → thay query bằng more-like-this · `x` → ẩn khỏi lượt này |
| **Trạng thái viền** | mặc định xám · focus xanh dày · đã vào giỏ xanh lá · đã loại xám mờ · **đã nộp sai đỏ, gạch chéo, không đẩy được vào giỏ** |
| **Badge** | `⚡` khi nhiều trục truy vấn cùng chỉ vào video này · `×4` số keyframe gần trùng bị gộp · `👁` đã có người xem |

**Chồng thông tin lên ảnh là sai.** Text nằm dưới ảnh, dải cố định, không đè lên nội dung. Ảnh là thứ người ta đang đọc.

### 3.4 Candidate Row (trong giỏ / hàng đợi)

```
┌──────────────────────────────────────────────────┐
│ ▸ [thumb] L01_V001  02:07.3   Q1,Q2 ⚡   V1:●●●○ │
└──────────────────────────────────────────────────┘
```
Hiện: ai đẩy vào, có hội tụ đa trục không, verifier nào đã chấm và mấy điểm, đang bị ai claim (`🔒 V2`).

### 3.5 Verdict Badge

Bốn giá trị DRES, bốn cách hiện — **không được gộp `INDETERMINATE` vào nhóm sai**:

| Trạng thái | Hiện | Ý nghĩa cho người dùng |
|---|---|---|
| `CORRECT` | ✓ xanh lá | Xong câu |
| `WRONG` | ✗ đỏ, gạch chéo | Không đề xuất lại |
| `INDETERMINATE` | ⧗ vàng, có nhịp thở nhẹ | **Giám khảo chưa phán quyết — chưa phải sai** |
| `UNDECIDABLE` | ? xám | Bài nộp không hợp lệ, kiểm lại format |

---

## 4. Màn hình OPERATOR (Q1, Q2)

```
┌─ HUD ──────────────────────────────────────────────────────────────────────┐
├────────────────┬────────────────────────────────────┬──────────────────────┤
│ QUERY          │ RESULT CANVAS                      │ QUERY BOARD          │
│ 300px          │ co giãn                            │ 300px                │
│                │                                    │                      │
│ ┌────────────┐ │  ┌────┬────┬────┬────┬────┬────┐  │ ⚡ V023 — 2 trục     │
│ │gõ query… ⏎ │ │  │ 1  │ 2  │ 3  │ 4  │ 5  │ 6  │  │ ────────────────     │
│ └────────────┘ │  ├────┼────┼────┼────┼────┼────┤  │ Q1 "áo blouse"       │
│                │  │ 7  │ 8  │ 9  │ 10 │ 11 │ 12 │  │    → V023  14:22     │
│ 🔤 áo blouse ×│  ├────┼────┼────┼────┼────┼────┤  │ Q2 ocr:"Chợ Rẫy"     │
│ ➡ xe cứu    × │  │ 13 │ 14 │ 15 │ 16 │ 17 │ 18 │  │    → V023  14:23     │
│ 🔍 Chợ Rẫy   ×│  └────┴────┴────┴────┴────┴────┘  │ Q1 "hành lang"       │
│ + thêm         │                                    │    → V088  14:25     │
│                │  ↓ cuộn liên tục, không phân trang │                      │
│ ── FILTERS ──  │                                    │ ── GIỎ (7) ──        │
│ (chỉ trạm Q2)  │  2.847 kết quả · 142 ms            │ [candidate rows…]    │
│ …              │                                    │                      │
├────────────────┴────────────────────────────────────┴──────────────────────┤
│ mật độ [4][6][8][12]   ○ theo điểm  ● gom theo video   ☑ gộp gần trùng     │
└────────────────────────────────────────────────────────────────────────────┘
```

### 4.1 Vùng QUERY — nhập gì, trả gì

| Nhập | Trả |
|---|---|
| Gõ text + `Enter` | Chip mới xuất hiện; Result Canvas re-rank; một dòng mới trên Query Board (cả đội thấy) |
| Gõ có prefix (`ocr:`, `next:`…) | Chip đúng loại, icon tương ứng |
| Gõ không prefix | Vẫn là query hợp lệ; hàng đầu autocomplete là `Search for “…”` giữ nguyên chuỗi đã nhập |
| `↑/↓`, `Tab`, `1`–`9` trong autocomplete | Di chuyển, nhận hoặc chọn nhanh gợi ý; không kích hoạt chọn tile khi input đang focus |
| Click thân chip | Chip mờ đi, kết quả re-rank tức thì (dùng cache) |
| Click `×` | Chip biến mất, re-rank |
| `Ctrl+Z` | Hoàn tác một bước trạng thái query (thêm/xoá/tắt) |

Khác biệt role là **ưu tiên, không phải giới hạn**: `Q1` mặc định semantic-first, `Q2` mặc định evidence-first, nhưng cả hai đều mở được OCR/object/ASR/Advanced Filters. Heading, lane card, autocomplete order và station pill phải luôn phản ánh role hiện tại, không hard-code `Q2`.

### 4.2 Vùng RESULT CANVAS

| Nhập | Trả |
|---|---|
| Cuộn / `j` `k` / mũi tên | Di chuyển ô focus; cuộn vô tận, tải thêm khi gần cuối |
| `1`–`9` | Nhảy tới ô thứ n trong khung nhìn |
| `Space` | Mở Inspector overlay |
| `Enter` | Đẩy vào giỏ chung; tile viền xanh lá; xuất hiện trên mọi máy |
| `s` | More-like-this: thay chip bằng chip ảnh, giữ nguyên filter |
| `x` | Ẩn tile khỏi lượt này (chỉ local, không ảnh hưởng người khác) |
| `[` `]` | Đổi mật độ 4/6/8/12 cột |
| `g` | Đảo `theo điểm` ↔ `gom theo video` |

**Chân canvas luôn hiện `số kết quả · thời gian truy vấn`.** Người dùng cần biết mình đang nhìn 2.847 hay 12 kết quả — nó đổi hẳn cách quét.

**Gom theo video** hiện mỗi video một hàng ngang cuộn được, nhãn `L01_V001 · 14 shot`. Đây là chế độ quét nhanh nhất: nhìn một hàng là loại được cả video.

### 4.3 Vùng QUERY BOARD — panel đáng giá nhất cho đội đông

| Nhập | Trả |
|---|---|
| — (chỉ đọc) | Mọi query cả đội đã thử, mới nhất trên cùng: ai gõ, nội dung, video top-1, giờ |
| Click một dòng | Nạp lại đúng query đó vào panel trái của mình (để thử biến thể, không gõ lại) |

Phần đầu bảng là **dải hội tụ**: khi một `video_id` lên top-1 ở nhiều query **khác trục**, nó hiện lên đầu với dấu `⚡` và nhấn tím. Đây là phần tử được thiết kế để nổi bật nhất trên toàn giao diện, vì nó là bằng chứng mạnh nhất có được trong 30 giây để dám nộp sớm ăn điểm cao. Nó hiếm khi xuất hiện — chính vì hiếm nên nó không bị lờ đi.

Ngay dưới dải hội tụ là `LANE INDEPENDENCE`: phần trăm khác biệt giữa query gần nhất của Q1/Q2 và mô tả ngắn hai lane đang dùng. Nếu hai query gần trùng, card chuyển amber và gợi ý một người đổi hướng; đây chỉ là cảnh báo mềm, không chặn chạy query. Purple vẫn chỉ dành cho convergence.

---

## 5. Màn hình VERIFIER (V1, V2)

**Không có ô nhập query. Cố tình.** Verifier bắt đầu tự search là đội mất một suất verify và được thêm một trục trùng.

Role `V1` và `V2` đổi trực tiếp từ HUD nhưng dùng cùng cấu trúc màn hình trong đặc tả này. Sau khi đổi, nhãn `AUTO CLAIM`, trạng thái `Locked for V1/V2` và dòng candidate đang bị peer giữ phải đổi theo role thực tế; dữ liệu queue/verdict không bị reset chỉ vì đổi role.

### 5.0 Chiến lược phân việc theo task

| Task | Chiến lược | Khi V1/V2 gặp cùng candidate |
|---|---|---|
| `KIS-TEXTUAL`, `KIS-VIDEO`, `VQA` | **Blind dual-review** | Có chủ đích: candidate có hai slot độc lập `V1` và `V2`; cả hai xem cùng evidence nhưng không thấy verdict của nhau cho tới khi cùng submit |
| `AVS` | **Split queue · exclusive claim** | Không cho trùng: mỗi candidate chỉ có một owner; người claim sau tự được chuyển sang item kế tiếp |

Verifier không chỉ thấy thumbnail. Workspace luôn có frame lớn, prompt/hint, filmstrip hoặc đoạn video quanh timestamp, khoảng `start/end`, và tool OCR/ASR/object. Cái bị ẩn trong blind review là **verdict/confidence của peer**, không phải evidence cần để chấm.

Claim phải được xử lý atomic ở backend; client không tự so danh sách và người dùng không kiểm tra trùng bằng mắt:

1. KIS/VQA tạo hai claim slot `(candidate_id, V1)` và `(candidate_id, V2)`. Một verifier không thể lấy cùng slot hai lần.
2. AVS dùng một exclusive lease cho `candidate_id`. Request đầu tiên thắng; request xung đột nhận item kế tiếp ngay, không hiện lỗi modal.
3. Lease có heartbeat và tự trả candidate về queue khi mất kết nối/hết hạn. Queue update qua kênh realtime.
4. UI luôn ghi rõ `INDEPENDENT REVIEW SLOT`, `PEER SLOT ACTIVE · YOUR SLOT OPEN` hoặc `EXCLUSIVE SLOT`; không để hai review có chủ đích trông giống lỗi trùng.
5. Sau `Save & claim next`, hệ thống ghi verdict, nhả slot và nạp thẳng candidate tiếp theo. Không có bước “kiểm tra xem người kia đã làm chưa”.

```
┌─ HUD ──────────────────────────────────────────────────────────────────────┐
├──────────────────┬─────────────────────────────────────────────────────────┤
│ HÀNG ĐỢI  280px  │ INSPECTOR (chiếm hết phần còn lại)                      │
│                  │                                                          │
│ ▸ V023 02:07  ⚡ │  ┌──────────────────────────────────────────────────┐   │
│   Q1,Q2          │  │                                                  │   │
│ ▸ V088 05:41     │  │           khung hình lớn / player                │   │
│   Q1             │  │                                                  │   │
│ 🔒 V011  (V2)    │  └──────────────────────────────────────────────────┘   │
│ ✗ V004  WRONG    │  ◄ ▪ ▪ ▪ ▪[▪]▪ ▪ ▪ ▪ ► filmstrip cùng video             │
│                  │  ├────────●══════════●─────────┤  12,150 → 14,900 ms    │
│ [⏎ nhận việc]    │                                                          │
│                  │  [🔍 zoom] [▣ object] [🔍 OCR] [🔊 ASR ±15s] [▶ 1×2×4×] │
│ ── ĐỀ BÀI ──     │                                                          │
│ 1. người áo trắng│  Kết luận:  [✓ Đúng]  [✗ Loại]  [? Chưa rõ]             │
│ 2. …blouse bác sĩ│  Chắc chắn: ○ ○ ○ ●     ghi chú […………]                  │
│ 3. hành lang BV  │                                                          │
└──────────────────┴─────────────────────────────────────────────────────────┘
```

### 5.1 Hàng đợi

| Nhập | Trả |
|---|---|
| `Enter` | **Nhận việc tự động**: lấy candidate chưa ai claim, cũ nhất trước; khoá lại; nạp thẳng vào Inspector |
| Click một dòng | Nhận đúng cái đó (nếu chưa bị khoá) |
| `Esc` | Trả lại, không kết luận |

Thứ tự `Claim next` phụ thuộc chiến lược ở §5.0: dual-review lấy slot riêng của role trên candidate ưu tiên cao nhất; split queue lấy candidate chưa có owner. Verifier không phải chọn, không phải nghĩ, không phải hỏi "ai đang làm cái nào". Một phím, có việc.

### 5.2 Panel ĐỀ BÀI (hint stack)

Mọi hint đã reveal, đánh số theo thứ tự thời gian, hint mới nhất **tự nhấn sáng 5 giây** khi vừa tới. Verifier tick từng ý khớp/không khớp — tick này đi kèm kết luận để Captain thấy *khớp ở đâu*, không chỉ khớp mấy điểm.

### 5.3 Inspector — chi tiết

| Điều khiển | Nhập | Trả |
|---|---|---|
| Filmstrip | `←` `→` | Trượt qua keyframe cùng video, cái đang chọn ở giữa; nhảy theo shot với `Shift+←/→` |
| Thanh khoảng | kéo hai đầu, hoặc `,` `.` mở rộng/thu hẹp | `start`/`end` tính bằng **ms**, hiện số. Điền sẵn theo biên shot |
| Zoom | `z`, hoặc lăn chuột | Phóng to frame gốc độ phân giải đầy đủ — để đọc chữ trên biển, số áo |
| Object overlay | `o` | Vẽ bbox + nhãn + **bảng đếm** ở góc |
| OCR overlay | `t` | Tô sáng vùng chữ, text hiện bên cạnh, phân biệt chyron/scene/ticker bằng màu viền |
| ASR | `a` | Transcript cuộn quanh mốc thời gian, cửa sổ chỉnh được |
| Player | `p`, `1/2/4` | Phát từ `pts − 5s`, tua nhanh |

### 5.4 Ô kết luận

| Nhập | Trả |
|---|---|
| `1` `2` `3` | Đúng / Loại / Chưa rõ |
| `Shift+0..3` | Mức chắc chắn 0–3 |
| Enter | Ghi kết luận + `start/end` đã chốt, nhả khoá, **tự nạp candidate tiếp theo** |

Định nghĩa mức chắc chắn phải in ra dán cạnh màn hình, thống nhất giữa V1 và V2:
`3` = có bằng chứng **cụ thể, độc nhất** (chữ trên biển, số, khuôn mặt) · `2` = khớp mọi ý trong hint nhưng không có bằng chứng độc nhất · `1` = trông giống, chưa loại được · `0` = loại.

---

## 6. Màn hình CAPTAIN

Captain không tìm, không verify. Màn hình này phục vụ **một quyết định**: nộp bây giờ hay đợi hint sau.

`CAP` là role hiển thị trên HUD. Riêng CAP có dropdown task để đổi giữa `KIS-TEXTUAL`, `KIS-VIDEO`, `AVS`, `VQA`; panel hướng dẫn, metric, bộ đếm basket, form submit và log phải đổi đồng bộ ngay. Q1/Q2/V1/V2 chỉ được nhìn task hiện tại, không có dropdown.

```
┌─ HUD ──────────────────────────────────────────────────────────────────────┐
├────────────────────────────────────┬───────────────────────────────────────┤
│ ỨNG VIÊN XẾP HẠNG                  │ NỘP BÀI                               │
│                                    │                                       │
│ ┌────────────────────────────────┐ │  ┌─────────────────────────────────┐ │
│ │ 1 [thumb] L01_V001  02:07.3    │ │  │ [thumb]  L01_V001               │ │
│ │   ⚡ 2 trục   V1:●●●● V2:●●●●  │ │  │ start  12,150 ms  ├──●───●──┤   │ │
│ │   ▓▓▓▓▓▓▓▓▓░  đồng thuận       │ │  │ end    14,900 ms                │ │
│ ├────────────────────────────────┤ │  │ đáp án [_______]  (chỉ VQA)     │ │
│ │ 2 [thumb] L01_V088  05:41.0    │ │  │                                 │ │
│ │   1 trục      V1:●○○○          │ │  │      [  NỘP BÀI   ⌘⏎  ]        │ │
│ │   ▓▓░░░░░░░░                   │ │  └─────────────────────────────────┘ │
│ └────────────────────────────────┘ │                                       │
│                                    │  ── HÀNG ĐỢI GỬI ──                  │
│ ── ỔN ĐỊNH ──                      │  ⧗ L01_V001 đang gửi (thử 1/5)       │
│ top-1 không đổi qua 3 hint  ✓      │  ── NHẬT KÝ ──                       │
│ ── ĐIỂM ──                         │  ✓ CORRECT  L01_V001  03:41          │
│ nộp ngay: 87   sau 60s: 74         │  ✗ WRONG    L01_V004  02:10          │
└────────────────────────────────────┴───────────────────────────────────────┘
```

| Nhập | Trả |
|---|---|
| `j` `k` | Chọn ứng viên |
| `Space` | Mở Inspector để tự nhìn lần cuối |
| `,` `.` | Nới / thu khoảng `start`–`end` trước khi nộp |
| gõ chữ số (VQA) | Ô đáp án, chặn ký tự không phải `0-9` |
| `⌘⏎` | Mở hộp xác nhận |
| `Y` trong hộp xác nhận | Đưa vào hàng đợi gửi |

**Hộp xác nhận** hiện đúng ba dòng — không dài hơn: `video · khoảng ms · đáp án`, cộng cảnh báo nếu shot này **đã từng nộp sai** hoặc **trùng video đã nộp** (ở AVS). Không có nút Huỷ to bằng nút Đồng ý; Huỷ là `Esc`.

**Ba khối dữ liệu quyết định** — đây là toàn bộ lý do màn hình này tồn tại:
1. **Đồng thuận** — mấy trục độc lập chỉ vào nó, hai verifier chấm bao nhiêu.
2. **Ổn định** — top-1 có đổi qua các hint gần đây không.
3. **Chi phí** — điểm nếu nộp ngay so với đợi, và attempt còn lại.

Ba khối này phải đọc được trong một liếc mắt, không cần cuộn, không cần click.

---

## 7. Overlay

| Overlay | Mở bằng | Nhập | Trả |
|---|---|---|---|
| **Inspector** | `Space` | như §5.3 | Trượt lên che 80% màn, `Esc` đóng. Có ở cả ba chế độ trạm |
| **Sketch Canvas** | nút `Open Sketch Canvas` hoặc `Ctrl+K` (chỉ KIS-Video) | chọn nhãn + màu rồi kéo rectangle trên khung 16:9; scene note tuỳ chọn | Sinh một spatial query axis, fuse/rerank với text/object query và đổ kết quả vào Result Canvas |
| **Confirm Submit** | `⌘⏎` (chỉ Captain) | `Y` / `Esc` | Ba dòng tóm tắt + cảnh báo trùng |
| **Settings** | `⚙` | format nộp dự phòng, ngưỡng conf OCR, cửa sổ ASR, phím tắt | Role đổi trực tiếp trên HUD, không giấu trong Settings. Các cấu hình retrieval nguy hiểm có thể khoá khi task đang chạy |
| **Command Palette** | `Ctrl+P` | gõ tên lệnh | Lối thoát cho thao tác hiếm mà không đáng chiếm một phím tắt |

### 7.1 Sketch Canvas — đặc tả triển khai

- Canvas cố định tỷ lệ `16:9`, có lưới 3×3 đậm và lưới phụ để mô tả quan hệ trái/giữa/phải, trên/giữa/dưới; đường horizon chỉ là mốc định hướng.
- Bảng nhãn tối thiểu: `Person`, `Vehicle`, `Building`, `Sky`, `Road`, `Text`, `Vegetation`, `Water`, `Other`. Bảng màu có 12 swatch. Tất cả label UI dùng tiếng Anh.
- Luồng thao tác: chọn label → chọn màu → kéo rectangle. Block phải hiện label; click block để xoá; có `Undo (Ctrl+Z)` và `Clear all`. Khu vực vẽ dùng Pointer Events để chuột/bút/cảm ứng có cùng hành vi.
- Scene note nhận mô tả quan hệ/chuyển động khó vẽ, ví dụ `person enters from the left, bright sign above`. Nút `Search this composition` tạo query axis, đóng overlay và giữ nguyên các query cũ.
- Trạng thái rỗng phải hướng dẫn `Drag to place an object`; footer nói rõ sketch phù hợp nhất với spatial layout, dominant color và distinctive object placement.

**Đánh giá retrieval cho KIS:** sketch có ích khi ký ức của người tìm là bố cục đặc trưng (vật đỏ bên trái, biển sáng phía trên, hai người hai bên) hoặc màu chủ đạo mà text embedding mô tả không ổn định. Nó yếu với semantics, hành động tinh tế, identity và scene phổ thông. Vì vậy sketch là **tín hiệu bổ sung**, không thay text/image embedding: backend nên encode layout/color rồi fuse hoặc rerank cùng `text:`, `obj:`, OCR/ASR và more-like-this. Không nộp chỉ dựa vào sketch score.

---

## 8. Cái gì đổi trên màn hình theo từng task

| | KIS-Textual | KIS-Video | AVS | VQA |
|---|---|---|---|---|
| **Panel query** | như mặc định | thêm nút mở Sketch, gợi ý dùng `s` (more-like-this) | như mặc định | thêm **ô Câu hỏi** cố định trên cùng, luôn hiện |
| **Result tile** | mặc định | mặc định | thêm **checkbox chọn nhiều**; tile của video đã có trong giỏ hiện `đã có` | hiện thêm **đáp án gợi ý + độ tin cậy** dưới thumbnail |
| **Bộ đếm giỏ** | `1/1` | `1/1` | `37 shot / 24 video` + cảnh báo đỏ khi trùng | `1 shot + đáp án` |
| **Màn Verifier** | verify sâu | verify sâu | đổi thành **thu hoạch**: grid thay cho Inspector, chia bucket video | **đọc đáp án mù** — không thấy đáp án của người kia cho tới khi cả hai nhập xong |
| **Phân việc verify** | blind dual-review, 2 slot/candidate | blind dual-review, 2 slot/candidate | split queue, exclusive atomic claim | blind dual-review; ẩn verdict/answer peer |
| **Màn Captain** | nộp một lần | nộp một lần | **nộp liên tục**, nhật ký là phần lớn màn hình, có nút `gom trùng: giữ tốt nhất mỗi video` | ô đáp án + chỉ báo hai verifier khớp hay lệch |

Đổi task **không được yêu cầu role khác thao tác gì**. UI tự chuyển khi nhận tín hiệu server hoặc khi CAP chọn task mới trên HUD.

---

## 9. Trạng thái rỗng, đang tải, lỗi

Viết theo giọng công cụ, nói rõ chuyện gì xảy ra và làm gì tiếp — không xin lỗi, không mơ hồ.

| Tình huống | Hiện | Không được hiện |
|---|---|---|
| Chưa gõ gì | `Describe anything, or use an optional search axis…` và autocomplete tiếng Anh | Logo, minh hoạ, `Welcome` |
| Đang chạy query | **Giữ nguyên kết quả cũ**, mờ đi 30%, thanh mảnh chạy ở đỉnh canvas | Xoá trắng canvas rồi hiện spinner |
| Không có kết quả | `0 results. Filter “OCR: Emergency Department” removes 100% — remove this filter?` kèm nút bỏ | `Nothing found` |
| Thumbnail chưa tải | Ô xám đúng kích thước, giữ chỗ | Ô co lại rồi bung ra |
| Backend không phản hồi | Giữ kết quả cũ, badge `●Retrying`, đếm số lần thử | Modal chặn màn hình |
| Mất kết nối đồng bộ | Badge `●Offline · search available, basket not synced` | Khoá UI |
| Nộp thất bại sau 5 lần | Đỏ trên hàng đợi gửi + nút `Retry` + `Copy payload` để nộp tay | Im lặng bỏ qua |

Nguyên tắc bao trùm: **lỗi không bao giờ được chặn việc tìm kiếm.** Chỉ nút Nộp mới có quyền chặn, và chỉ trong hộp xác nhận.

---

## 10. Bàn phím đầy đủ

| Phím | Ở đâu | Việc |
|---|---|---|
| `/` | Operator | Nhảy vào ô query |
| `Enter` | ô query | Thêm chip + chạy |
| `↑` `↓` | autocomplete | Di chuyển lựa chọn |
| `Tab` | autocomplete | Nhận lựa chọn đang focus |
| `1`–`9` | autocomplete khi input focus | Chọn nhanh gợi ý được đánh số |
| `Enter` | tile | Đẩy vào giỏ |
| `Enter` | hàng đợi Verifier | Nhận việc tiếp theo |
| `j` `k` `←→↑↓` | grid, danh sách | Di chuyển |
| `1`–`9` | grid | Nhảy tới ô thứ n |
| `Space` | mọi nơi | Mở/đóng Inspector |
| `s` | tile | More-like-this |
| `x` | tile | Ẩn khỏi lượt này |
| `g` | grid | Theo điểm ↔ gom theo video |
| `[` `]` | grid | Mật độ cột |
| `z` `o` `t` `a` `p` | Inspector | Zoom / object / OCR / ASR / player |
| `,` `.` | Inspector, Captain | Thu / nới khoảng nộp |
| `Shift+←→` | Inspector | Nhảy theo shot |
| `1` `2` `3` | Verifier | Đúng / Loại / Chưa rõ |
| `Shift+0..3` | Verifier | Mức chắc chắn |
| `Ctrl+Z` | Operator | Hoàn tác trạng thái query |
| `Ctrl+K` | KIS-Video | Sketch canvas |
| `Ctrl+Shift+R` | mọi nơi | Chuyển role `Q1 → Q2 → V1 → V2 → CAP` |
| `Ctrl+P` | mọi nơi | Command palette |
| `⌘⏎` | Captain | Nộp |
| `Esc` | mọi nơi | Lùi một cấp |

Không dùng phím đơn nào có thể gõ nhầm khi đang ở ô nhập liệu — mọi phím tắt tắt khi con trỏ nằm trong input, trừ `Esc` và `Ctrl+*`.

---

## 11. Hệ token thị giác

Định hướng: **bảng điều khiển sáng, rõ cấp bậc**, không phải dashboard trang trí. Nền xám xanh rất nhạt tách panel trắng; thumbnail vẫn là nội dung chính. Tương phản cao được dành cho phần đang cần quyết định để người dùng không nhầm giữa “đang focus”, “đã chọn”, “đã xác nhận” và “bị loại”.

### Màu

| Vai trò | Hex | Dùng ở đâu |
|---|---|---|
| Nền ứng dụng | `#EEF3F8` | Toàn màn, tạo khoảng thở giữa panel |
| Bề mặt panel | `#FFFFFF` | Panel, tile, HUD, overlay |
| Bề mặt phụ | `#F7F9FC` | Canvas chrome, filter card, nhóm control |
| Đường kẻ | `#DCE4EE` | Viền, chia vùng |
| Chữ chính | `#17243B` | Nội dung/ID chính |
| Chữ phụ | `#697890` | Nhãn, metadata |
| **Focus / đang chọn** | `#2368E8` | Viền/ring + thanh cạnh + badge `SELECTED` |
| **Đúng / đã vào giỏ / confirmed** | `#159567` | `IN BASKET`, verdict đúng, submit thành công |
| Sai / blocked | `#D8494E` | WRONG, reject, candidate không được nộp lại |
| Prompt hiện tại / hint mới / cần chú ý | `#BF7D12` | nền amber nhạt + viền đậm; không dùng nhấp nháy |
| **Hội tụ đa trục** | `#7953D2` | **Chỉ dùng cho `⚡`. Không dùng ở bất cứ chỗ nào khác.** |

Tím chỉ xuất hiện ở một chỗ duy nhất trong toàn ứng dụng. Đó là lý do khi nó xuất hiện, cả năm người đều thấy ngay. Màu để dành cho một việc là màu có sức mạnh; màu rải khắp nơi là màu chết.

### Phân cấp tương phản bắt buộc

- Tile đang focus/chọn: viền xanh dương rõ, outer ring, thanh 4px ở cạnh trên và badge `SELECTED` trong metadata; **không đặt badge che thumbnail**.
- Tile đã vào basket nhưng không focus: viền/ring xanh lá + badge `IN BASKET`. Nếu vừa focus vừa trong basket, focus vẫn xanh dương còn mép xác nhận giữ xanh lá để cả hai trạng thái cùng đọc được.
- Prompt/question hiện tại và hint mới: đặt trong container amber nhạt, header amber đậm, hint mới có viền/ring. Hint cũ lùi về trung tính.
- Candidate/queue row đang thao tác và ranked candidate CAP đang chọn: dùng thanh cạnh xanh dương, nền xanh rất nhạt và ring; không chỉ đổi màu chữ.
- Sai/blocked giảm saturation nhưng phải giữ nhãn `WRONG/REJECT`; không dùng opacity thấp tới mức mất ID/timestamp.
- Purple chỉ cho convergence. Không dùng purple cho autocomplete, filter, active role hay trang trí.
- Mọi control có `:focus-visible` ring xanh dương đủ rõ; trạng thái không được truyền đạt chỉ bằng màu, luôn kèm label/icon/shape.

### Chữ

| Vai | Font | Cỡ |
|---|---|---|
| Giao diện, nhãn, đề bài | **Be Vietnam Pro** | 13–15px |
| **Mọi ID, timestamp, ms, số đếm** | **JetBrains Mono** | 12–13px, canh cột |
| Đồng hồ HUD | JetBrains Mono | 22px, tabular |

Be Vietnam Pro giữ độ đọc tốt ở cỡ nhỏ và hỗ trợ đầy đủ dữ liệu OCR đa ngôn ngữ; UI copy vẫn dùng tiếng Anh. Mono cho số vì công việc chính của mắt trong 5 phút đó là **so hai chuỗi ID gần giống nhau**.

### Mật độ và kích thước

| | |
|---|---|
| Chiều cao dòng cơ sở | 4px grid |
| Thumbnail (6 cột) | 240×135, khe 8px |
| Đệm panel | 12px, không hơn |
| Vùng bấm nhỏ nhất | 32×32 |
| Bo góc | 7–12px theo cấp panel/control; nhất quán, không làm tile phình như card marketing |
| Chuyển động | ≤120ms, chỉ cho mờ dần và trượt overlay. Không có gì nảy, không có gì trượt chậm |

---

## 12. Bảng tổng: mọi thao tác → nhập gì → trả gì

| # | Thao tác | Người dùng nhập | UI trả về |
|---|---|---|---|
| 1 | Tìm bằng mô tả | Text + `Enter` | Chip mới · grid re-rank · số kết quả + độ trễ · dòng mới trên Query Board |
| 2 | Tìm bằng chữ trong hình | `ocr:` + text, chọn vùng, toggle bỏ dấu/fuzzy | Số khớp cập nhật khi gõ · grid lọc |
| 3 | Tìm bằng lời nói | `asr:` + text + cửa sổ giây | Grid lọc · transcript hiện trong Inspector |
| 4 | Lọc theo đối tượng | Lớp (autocomplete có số lượng) + toán tử + bucket | Số khớp · grid lọc · cảnh báo nếu về 0 |
| 5 | Lọc theo video | Khoảng ngày / kênh / tiêu đề | Số khớp · grid lọc |
| 6 | Tinh chỉnh truy vấn | Bật/tắt/xoá chip | Re-rank tức thì từ cache |
| 7 | Tìm ảnh tương tự | `s` trên tile | Query thay bằng chip ảnh, filter giữ nguyên |
| 8 | Vẽ bố cục (KIS-Video) | Khối màu + nhãn đối tượng trên khung 16:9 | Grid theo bố cục màu |
| 9 | Xem kỹ | `Space` | Inspector: frame lớn, filmstrip, thanh ms, overlay object/OCR/ASR, player |
| 10 | Chốt khoảng nộp | Kéo hai đầu hoặc `,` `.` | `start`/`end` ms, điền sẵn theo biên shot |
| 11 | Đẩy ứng viên | `Enter` trên tile | Vào giỏ chung, hiện trên cả năm máy, tile viền xanh |
| 12 | Nhận việc verify | `Enter` ở hàng đợi | Candidate được khoá, nạp vào Inspector, người khác thấy `🔒` |
| 13 | Kết luận | `1/2/3` + `Shift+0..3` + ghi chú | Ghi vào ứng viên, nhả khoá, tự nạp cái tiếp theo |
| 14 | Đọc đáp án VQA | Chuỗi chữ số | Chặn ký tự khác `0-9`; **ẩn đáp án người kia cho tới khi cả hai xong** |
| 15 | Nộp | `⌘⏎` → `Y` | Hộp xác nhận ba dòng → hàng đợi gửi → verdict badge trên nhật ký và trên tile |
| 16 | Chỉ trỏ cho cả đội | `Ctrl+.` trên tile | Ô đó nháy 3 giây trên cả năm máy |
| 17 | Đổi câu | — (tự động) | Toàn màn chớp một lần · task đổi · đồng hồ reset · giỏ dọn và lưu trữ |

---

## 13. Ba thứ dễ làm sai nhất trong lúc dựng UI này

1. **Xoá canvas khi query mới đang chạy.** Người dùng mất chỗ đang nhìn và phải quét lại từ đầu. Giữ kết quả cũ, mờ đi, thay khi có kết quả mới.
2. **Đưa ô search vào màn hình Verifier "cho tiện".** Nó phá vỡ phân vai trong 30 giây đầu tiên có áp lực, và đội mất trục độc lập — thứ giá trị nhất của việc có 5 người.
3. **Dùng màu tím ⚡ cho thứ khác vì thấy nó đẹp.** Chỉ cần một chỗ thứ hai dùng tím là tín hiệu hội tụ đa trục mất hết sức mạnh.
