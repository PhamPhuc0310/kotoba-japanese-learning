import type { Grammar } from './types'
import { example } from './lesson-text'

type Practice = [
  prompt: string,
  options: [string, string, string, string],
  answer: number,
  why: string,
]

type Pattern = [
  slug: string,
  level: Grammar['level'],
  title: string,
  formula: string,
  meaning: string,
  usage: string,
  mistake: string,
  examples: [[string, string], [string, string]],
  practice: Practice,
]

const patterns: Pattern[] = [
  ['wa', 'N5', 'は · Chủ đề', 'Chủ đề + は + nhận định', 'Đưa người hoặc sự vật ra làm chủ đề của câu.', 'Dùng khi giới thiệu điều đang nói đến hoặc đặt hai chủ đề cạnh nhau để đối chiếu.', 'Trợ từ は đọc là わ. Trong 私は, đọc わたしわ.', [
    ['{私|わたし}は{大学生|だいがくせい}です。', 'Tôi là sinh viên.'],
    ['{大学|だいがく}は{駅|えき}の{近|ちか}くです。', 'Trường đại học ở gần ga.'],
  ], ['{私|わたし}（　）{学生|がくせい}です。', ['で', 'は', 'を', 'へ'], 1, 'は nêu 私 làm chủ đề của lời giới thiệu.']],
  ['ga', 'N5', 'が · Chủ ngữ', 'Chủ ngữ + が + vị ngữ', 'Xác định ai hoặc cái gì làm, có hoặc mang đặc điểm được nói đến.', 'Thường dùng trong câu chỉ sự xuất hiện, tồn tại hoặc khi chủ ngữ chính là thông tin mới cần xác định.', 'Với câu hỏi 誰が, dùng が để trả lời ai là người thực hiện.', [
    ['{雨|あめ}が{降|ふ}っています。', 'Trời đang mưa.'],
    ['{田中|たなか}さんが{来|き}ました。', 'Anh Tanaka đã đến.'],
  ], ['{誰|だれ}（　）{来|き}ましたか。', ['を', 'が', 'に', 'へ'], 1, 'が đánh dấu chủ ngữ cần xác định, tức người đã đến.']],
  ['wo', 'N5', 'を · Tân ngữ', 'Danh từ + を + ngoại động từ', 'Đánh dấu đối tượng trực tiếp của hành động.', 'Dùng với các động từ như 食べる, 読む và 見る khi nêu thứ được ăn, đọc hoặc xem.', 'を trong vai trò trợ từ được phát âm là お.', [
    ['{本|ほん}を{読|よ}みます。', 'Tôi đọc sách.'],
    ['{朝|あさ}ご{飯|はん}を{食|た}べました。', 'Tôi đã ăn sáng.'],
  ], ['{水|みず}（　）{飲|の}みます。', ['へ', 'を', 'で', 'の'], 1, 'Nước là đối tượng trực tiếp của hành động uống, nên dùng を.']],
  ['ni', 'N5', 'に · Đích hoặc mốc thời gian', 'Địa điểm / mốc giờ + に + động từ thích hợp', 'Chỉ đích đến, vị trí tồn tại hoặc mốc thời gian cụ thể.', 'Dùng に với giờ, ngày cụ thể và đích của 行く, 来る, 帰る. Với ある và いる, に đánh dấu nơi tồn tại.', 'Thông thường きょう, あした và まいにち không cần に khi chỉ thời gian.', [
    ['{七時|しちじ}に{起|お}きます。', 'Tôi thức dậy lúc bảy giờ.'],
    ['{図書館|としょかん}に{行|い}きます。', 'Tôi đi đến thư viện.'],
  ], ['{三時|さんじ}（　）{会|あ}いましょう。', ['を', 'で', 'に', 'の'], 2, '三時 là mốc giờ cụ thể của cuộc gặp nên dùng に.']],
  ['de', 'N5', 'で · Nơi hành động và phương tiện', 'Nơi / công cụ / phương tiện + で + hành động', 'Nêu nơi làm việc gì hoặc phương tiện dùng để làm việc đó.', 'Phân biệt nơi diễn ra hành động dùng で với nơi tồn tại dùng に trong các câu thông thường.', 'Trong 図書館で勉強します, địa điểm gắn với hành động học nên dùng で.', [
    ['{図書館|としょかん}で{勉強|べんきょう}します。', 'Tôi học ở thư viện.'],
    ['バスで{学校|がっこう}に{行|い}きます。', 'Tôi đi đến trường bằng xe buýt.'],
  ], ['「Ăn ở nhà」{家|いえ}（　）{食|た}べます。', ['で', 'を', 'に', 'が'], 0, '家 là nơi diễn ra hành động 食べる, nên dùng で.']],
  ['e', 'N5', 'へ · Hướng đi', 'Địa điểm + へ + động từ di chuyển', 'Chỉ hướng đến một địa điểm.', 'Hay đi với 行く, 来る và 帰る. Nhiều câu di chuyển cũng có thể dùng に để nhấn vào đích đến.', 'Trợ từ へ đọc là え.', [
    ['{駅|えき}へ{行|い}きます。', 'Tôi đi về phía ga.'],
    ['{午後|ごご}は{家|いえ}へ{帰|かえ}ります。', 'Buổi chiều tôi về nhà.'],
  ], ['{来年|らいねん}、{日本|にほん}（　）{行|い}きます。', ['で', 'へ', 'が', 'の'], 1, 'へ đánh dấu Nhật Bản là hướng đến của 行きます.']],
  ['to', 'N5', 'と · Và, cùng với', 'Danh từ A + と + danh từ B / người + と + hành động', 'Liệt kê các danh từ hoặc nêu người cùng tham gia.', 'Dùng と giữa các mục khi nêu trọn danh sách được nói đến, hoặc sau người cùng làm một việc.', 'Trong nghĩa “và”, と nối danh từ. Không dùng nó để nối hai hành động độc lập.', [
    ['{友達|ともだち}と{昼|ひる}ご{飯|はん}を{食|た}べます。', 'Tôi ăn trưa cùng bạn.'],
    ['パンと{牛乳|ぎゅうにゅう}を{買|か}います。', 'Tôi mua bánh mì và sữa.'],
  ], ['{父|ちち}（　）{一緒|いっしょ}に{行|い}きます。', ['と', 'で', 'を', 'が'], 0, 'と đánh dấu người đi cùng, được nhấn mạnh thêm bằng 一緒に.']],
  ['no', 'N5', 'の · Quan hệ giữa danh từ', 'Danh từ bổ nghĩa + の + danh từ chính', 'Nêu sở hữu, xuất xứ, nhóm hoặc quan hệ giữa hai danh từ.', 'Danh từ đứng sau là thứ đang được miêu tả. Danh từ đứng trước giúp xác định đó là của ai, ở đâu hoặc thuộc loại gì.', '「学校の先生」 nói về giáo viên. 「先生の学校」 nói về trường của giáo viên.', [
    ['これは{姉|あね}のかばんです。', 'Đây là túi của chị tôi.'],
    ['{日本語|にほんご}の{本|ほん}を{借|か}ります。', 'Tôi mượn sách tiếng Nhật.'],
  ], ['これは{私|わたし}（　）{机|つくえ}です。', ['が', 'も', 'の', 'へ'], 2, 'の nối người sở hữu 私 và đồ vật 机.']],
  ['mo', 'N5', 'も · Cũng', 'Thành phần được thêm vào + も', 'Cho biết một người, vật hoặc sự việc cũng thuộc cùng nhóm đã nêu.', 'も thường thay cho は, が hoặc を. Với nhiều trợ từ khác, も có thể đứng sau chúng, chẳng hạn にも.', 'Trong mẫu cơ bản “tôi cũng”, dùng 私も.', [
    ['わたしも{学生|がくせい}です。', 'Tôi cũng là sinh viên.'],
    ['{妹|いもうと}も{魚|さかな}を{食|た}べます。', 'Em gái tôi cũng ăn cá.'],
  ], ['{山田|やまだ}さんは{学生|がくせい}です。{私|わたし}（　）{学生|がくせい}です。', ['を', 'の', 'が', 'も'], 3, 'も thêm người nói vào nhóm sinh viên đã được nhắc đến.']],
  ['desu', 'N5', 'です · Câu lịch sự', 'Danh từ / tính từ + です', 'Kết thúc câu nhận định bằng cách nói lịch sự.', '「学生です」 dùng với danh từ, 「元気です」 dùng với tính từ な, và 「高いです」 dùng với tính từ い.', 'Quá khứ của 高いです là 高かったです, vì tính từ い tự chia quá khứ.', [
    ['{今日|きょう}は{月曜日|げつようび}です。', 'Hôm nay là thứ Hai.'],
    ['この{店|みせ}は{安|やす}いです。', 'Cửa hàng này có giá rẻ.'],
  ], ['{昨日|きのう}は{暑|あつ}（　）。', ['いでした', 'かったです', 'くでした', 'いです'], 1, '暑い đổi thành 暑かった ở dạng quá khứ rồi thêm です.']],
  ['masu', 'N5', 'ます · Động từ lịch sự', 'Thân ます + ます / ません / ました / ませんでした', 'Diễn đạt hành động trong văn nói lịch sự.', 'ます có thể chỉ thói quen hoặc tương lai. ました chỉ quá khứ và ませんでした là phủ định quá khứ.', '食べました có nghĩa đã ăn; chưa ăn hoặc không ăn trong quá khứ dùng 食べませんでした tùy ngữ cảnh.', [
    ['{毎朝|まいあさ}コーヒーを{飲|の}みます。', 'Sáng nào tôi cũng uống cà phê.'],
    ['{昨夜|ゆうべ}はテレビを{見|み}ませんでした。', 'Tối qua tôi không xem ti vi.'],
  ], ['{昨日|きのう}、{宿題|しゅくだい}をし（　）。', ['ます', 'ました', 'ません', 'でした'], 1, '昨日 đặt sự việc vào quá khứ. Động từ する có dạng lịch sự quá khứ là しました.']],
  ['aru', 'N5', 'あります · Tồn tại của vật', 'Nơi + に + vật / sự kiện + が + あります', 'Nói có đồ vật, cây cối hoặc sự kiện.', 'Dùng với đồ vật, cây cối và cả một số sự kiện như buổi họp. Với sự kiện, có thể dùng で để chỉ nơi tổ chức.', 'Trong câu nói vật đặt ở đâu, dùng に thay cho で.', [
    ['{机|つくえ}の{上|うえ}に{本|ほん}があります。', 'Có một cuốn sách trên bàn.'],
    ['{明日|あした}は{会議|かいぎ}があります。', 'Ngày mai có cuộc họp.'],
  ], ['かばんの{中|なか}に{鍵|かぎ}が（　）。', ['です', 'います', 'あります', 'します'], 2, '鍵 là đồ vật nên dùng あります để nói nó có trong túi.']],
  ['iru', 'N5', 'います · Tồn tại của người và động vật', 'Nơi + に + người / con vật + が + います', 'Nói có người hoặc động vật ở một nơi.', 'Dùng いる cho người và động vật. Khi đã biết đối tượng, có thể nói đối tượng + は + địa điểm + にいます.', 'Trong công thức này, địa điểm dùng に.', [
    ['{教室|きょうしつ}に{先生|せんせい}がいます。', 'Có giáo viên trong lớp.'],
    ['{犬|いぬ}は{庭|にわ}にいます。', 'Con chó ở ngoài vườn.'],
  ], ['{公園|こうえん}に{子|こ}どもが（　）。', ['います', 'あります', 'します', 'です'], 0, '子ども chỉ người, nên dùng います.']],
  ['dictionary', 'N5', '辞書形 · Thể từ điển', 'Nhóm 1 kết thúc bằng âm hàng う · nhóm 2 bằng る · する / 来る', 'Dạng cơ bản để tra từ và kết hợp nhiều mẫu ngữ pháp.', 'Khi đi với ことができます hoặc 前に, chuyển động từ từ dạng lịch sự về dạng từ điển như 読む, 食べる, する.', 'Không thể chỉ bỏ ます. 読みます đổi thành 読む.', [
    ['{夜|よる}、{本|ほん}を{読|よ}む。', 'Tối tôi đọc sách.'],
    ['{寝|ね}る{前|まえ}に{水|みず}を{飲|の}みます。', 'Tôi uống nước trước khi ngủ.'],
  ], ['Dạng từ điển của {書|か}きます là gì?', ['{書|か}き', '{書|か}く', '{書|か}いた', '{書|か}け'], 1, '書く là động từ nhóm 1. Chuyển âm き của thân ます sang âm く cùng hàng.']],
  ['te', 'N5', 'て形 · Nối hành động', 'Động từ thể て + hành động tiếp theo', 'Nối các hành động trong cùng câu và làm cơ sở cho nhiều mẫu.', 'Nhóm 2 bỏ る rồi thêm て. Nhóm 1 đổi đuôi theo từng nhóm âm, như 読む → 読んで và 書く → 書いて. する → して, 来る → 来て.', '行く là ngoại lệ, đổi thành 行って.', [
    ['{手|て}を{洗|あら}って、{昼|ひる}ご{飯|はん}を{食|た}べます。', 'Tôi rửa tay rồi ăn trưa.'],
    ['{駅|えき}へ{行|い}って、バスに{乗|の}ります。', 'Tôi đến ga rồi lên xe buýt.'],
  ], ['{友達|ともだち}に{手紙|てがみ}を（　）、{郵便局|ゆうびんきょく}へ{行|い}きます。', ['{書|か}く', '{書|か}きます', '{書|か}いて', '{書|か}いた'], 2, '書く đổi thành 書いて để nối hành động viết thư với hành động đến bưu điện.']],
  ['nai', 'N5', 'ない形 · Phủ định của động từ', 'Nhóm 1 chuyển sang hàng あ + ない · nhóm 2 bỏ る + ない', 'Diễn đạt phủ định hiện tại hoặc tương lai ở thể thường.', 'Các ví dụ gồm 読まない, 食べない, しない và 来ない. Động từ đuôi う dùng わ như 買わない.', '来ない đọc là こない. Phủ định thể thường của ある là ない.', [
    ['{朝|あさ}はコーヒーを{飲|の}まない。', 'Buổi sáng tôi không uống cà phê.'],
    ['{日曜日|にちようび}は{早|はや}く{起|お}きない。', 'Chủ nhật tôi không dậy sớm.'],
  ], ['Dạng ない của {買|か}う là gì?', ['{買|か}いない', '{買|か}あない', '{買|か}うない', '{買|か}わない'], 3, 'Nhóm 1 đuôi う chuyển sang わ trước ない.']],
  ['ta', 'N5', 'た形 · Quá khứ thể thường', 'Đổi đuôi thể て từ て / で thành た / だ', 'Diễn tả hành động đã xảy ra, ở thể thường.', 'Chia theo quy tắc của thể て rồi đổi âm cuối. して → した, 飲んで → 飲んだ.', 'Nhiều động từ dùng だ thay cho た, ví dụ 読んだ.', [
    ['{昨日|きのう}、{映画|えいが}を{見|み}た。', 'Hôm qua tôi đã xem phim.'],
    ['もう{宿題|しゅくだい}をした。', 'Tôi đã làm bài tập rồi.'],
  ], ['Dạng た của {飲|の}む là gì?', ['{飲|の}んだ', '{飲|の}みた', '{飲|の}った', '{飲|の}むた'], 0, '飲む có thể て là 飲んで, đổi で thành だ để có 飲んだ.']],
  ['te-kudasai', 'N5', 'てください · Lời yêu cầu', 'Động từ thể て + ください', 'Nhờ hoặc hướng dẫn ai làm một việc.', 'Phù hợp với lời hướng dẫn và yêu cầu thông thường. Có thể mở đầu bằng すみません để thu hút sự chú ý một cách lịch sự.', 'Với động từ, đổi sang thể て trước ください.', [
    ['ここに{名前|なまえ}を{書|か}いてください。', 'Vui lòng viết tên vào đây.'],
    ['もう{一度|いちど}{言|い}ってください。', 'Xin hãy nói lại một lần nữa.'],
  ], ['ここで{少|すこ}し（　）ください。', ['{待|ま}つ', '{待|ま}って', '{待|ま}った', '{待|ま}ち'], 1, '待つ đổi thành 待って trước ください.']],
  ['te-mo', 'N5', 'てもいいです · Xin phép', 'Động từ thể て + もいいです（か）', 'Hỏi xem có được làm gì hoặc cho phép thực hiện một việc.', 'Thêm か để xin phép. Hạ giọng ở cuối てもいいです khi cho phép.', 'Dùng いいです trong cả câu hỏi xin phép. Dạng てはいけません biểu thị điều bị cấm.', [
    ['ここに{座|すわ}ってもいいですか。', 'Tôi ngồi đây được không?'],
    ['もう{帰|かえ}ってもいいです。', 'Bạn có thể về rồi.'],
  ], ['{写真|しゃしん}を（　）いいですか。', ['{撮|と}るが', '{撮|と}っては', '{撮|と}っても', '{撮|と}ったの'], 2, '撮ってもいいですか hỏi phép chụp ảnh.']],
  ['te-wa', 'N5', 'てはいけません · Cấm', 'Động từ thể て + はいけません', 'Cho biết một hành động không được phép.', 'Thường gặp trong quy định và lời nhắc. Để nhờ ai đừng làm một việc, dùng thể ない + でください.', 'はいけません gắn sau thể て, ví dụ 入ってはいけません.', [
    ['ここで{写真|しゃしん}を{撮|と}ってはいけません。', 'Không được chụp ảnh ở đây.'],
    ['{教室|きょうしつ}で{走|はし}ってはいけません。', 'Không được chạy trong lớp.'],
  ], ['「Không được vào」ここに（　）いけません。', ['{入|はい}るも', '{入|はい}っては', '{入|はい}ったら', '{入|はい}り'], 1, '入る đổi thành 入って, sau đó dùng はいけません để nêu điều cấm.']],
  ['nakereba', 'N5', 'なければなりません · Nghĩa vụ', 'Động từ thể ない bỏ い + ければなりません', 'Diễn đạt việc phải làm.', 'Dùng để nêu nghĩa vụ hoặc điều cần thiết. Phủ định nằm trong cấu trúc nên toàn câu có nghĩa khẳng định “phải làm”.', '食べない đổi thành 食べなければなりません.', [
    ['{明日|あした}は{早|はや}く{起|お}きなければなりません。', 'Ngày mai tôi phải dậy sớm.'],
    ['{金曜日|きんようび}までに{宿題|しゅくだい}を{出|だ}さなければなりません。', 'Tôi phải nộp bài tập chậm nhất vào thứ Sáu.'],
  ], ['「Phải về」{帰|かえ}らな（　）なりません。', ['いと', 'かったら', 'ければ', 'くても'], 2, 'Cấu trúc nghĩa vụ đầy đủ là 帰らなければなりません.']],
  ['tai', 'N5', 'たいです · Mong muốn làm', 'Thân ます + たいです', 'Nói việc bản thân muốn làm hoặc hỏi người nghe muốn làm gì.', 'Bỏ ます rồi thêm たい. Với nhiều động từ, đối tượng có thể đi với を hoặc が, ví dụ 寿司が食べたいです.', 'Không thêm たい trực tiếp vào thể từ điển. 行く đổi thành 行きたい.', [
    ['{日本|にほん}へ{行|い}きたいです。', 'Tôi muốn đi Nhật.'],
    ['{何|なに}を{食|た}べたいですか。', 'Bạn muốn ăn gì?'],
  ], ['{新|あたら}しい{本|ほん}を（　）たいです。', ['{読|よ}み', '{読|よ}む', '{読|よ}んで', '{読|よ}んだ'], 0, 'Thân ます của 読む là 読み, tạo thành 読みたいです.']],
  ['dekiru', 'N5', 'ことができます · Khả năng', 'Động từ thể từ điển + ことができます', 'Nói có khả năng hoặc có điều kiện để làm một việc.', 'Đặt động từ nguyên dạng trước こと. Dùng khi giới thiệu kỹ năng hoặc nói một hoạt động có thể thực hiện được.', 'Không giữ ます trước ことができます.', [
    ['ひらがなを{読|よ}むことができます。', 'Tôi có thể đọc hiragana.'],
    ['ここで{切符|きっぷ}を{買|か}うことができます。', 'Có thể mua vé ở đây.'],
  ], ['{自転車|じてんしゃ}に（　）ことができます。', ['{乗|の}り', '{乗|の}った', '{乗|の}ります', '{乗|の}る'], 3, 'Dùng thể từ điển 乗る trước ことができます.']],
  ['ta-koto', 'N5', 'たことがあります · Kinh nghiệm', 'Động từ thể た + ことがあります', 'Nói đã từng trải qua một việc.', 'Dùng khi hỏi hoặc kể về kinh nghiệm tính đến hiện tại. Dạng phủ định là たことがありません.', 'Khi chỉ kể việc xảy ra hôm qua, dùng thể quá khứ thông thường.', [
    ['{日本|にほん}に{行|い}ったことがあります。', 'Tôi đã từng đi Nhật.'],
    ['{納豆|なっとう}を{食|た}べたことがありません。', 'Tôi chưa từng ăn nattō.'],
  ], ['{船|ふね}に（　）ことがありますか。', ['{乗|の}った', '{乗|の}る', '{乗|の}って', '{乗|の}ります'], 0, 'Dùng thể た trong câu hỏi về trải nghiệm đi tàu.']],
  ['tari', 'N5', 'たり～たりします · Liệt kê hoạt động', 'Động từ thể た + り、động từ thể た + りします', 'Kể một số hành động tiêu biểu trong số nhiều hoạt động.', 'Mỗi hành động được nêu ở dạng たり. Chia thì và mức lịch sự ở する cuối câu.', 'Đừng bỏ します ở cuối câu mẫu たり～たりします.', [
    ['{休|やす}みの{日|ひ}は{本|ほん}を{読|よ}んだり、{散歩|さんぽ}したりします。', 'Ngày nghỉ tôi làm những việc như đọc sách và đi dạo.'],
    ['{昨日|きのう}は{買|か}い{物|もの}をしたり、{映画|えいが}を{見|み}たりしました。', 'Hôm qua tôi đi mua sắm, xem phim và làm vài việc khác.'],
  ], ['{音楽|おんがく}を{聞|き}いたり、{歌|うた}を（　）します。', ['{歌|うた}うと', '{歌|うた}ったり', '{歌|うた}って', '{歌|うた}います'], 1, 'Vế thứ hai cũng dùng động từ thể た + り, thành 歌ったり.']],
  ['kara', 'N5', 'から · Điểm bắt đầu và lý do', 'Mốc + から / lý do + から + kết quả', 'Có nghĩa “từ” khi đặt sau mốc, hoặc “vì” khi đặt sau một mệnh đề.', 'Dùng với mốc giờ, địa điểm hoặc sau cụm chỉ nguyên nhân. Sắc thái nguyên nhân thường trực tiếp.', '「九時から」 nghĩa là “từ chín giờ”, còn 「寒いから」 nghĩa là “vì lạnh”.', [
    ['{授業|じゅぎょう}は{九時|くじ}からです。', 'Buổi học bắt đầu lúc chín giờ.'],
    ['{寒|さむ}いから、まどを{閉|し}めます。', 'Vì trời lạnh nên tôi đóng cửa sổ.'],
  ], ['「Bắt đầu từ tám giờ」{八時|はちじ}（　）{始|はじ}まります。', ['よりも', 'だけ', 'から', 'まで'], 2, 'から dùng để chỉ mốc bắt đầu.']],
  ['made', 'N5', 'まで · Điểm kết thúc', 'Mốc thời gian / địa điểm + まで', 'Chỉ giới hạn cuối của thời gian hoặc đường đi.', 'Dùng まで cho hành động kéo dài đến mốc. Dùng までに nếu hành động chỉ cần xảy ra trước hoặc chậm nhất tại hạn.', '「五時まで働く」 là làm đến năm giờ. 「五時までに出す」 là nộp chậm nhất lúc năm giờ.', [
    ['{五時|ごじ}まで{働|はたら}きます。', 'Tôi làm việc đến năm giờ.'],
    ['{駅|えき}まで{歩|ある}きます。', 'Tôi đi bộ đến ga.'],
  ], ['「Học đến chín giờ」{九時|くじ}（　）{勉強|べんきょう}します。', ['から', 'まで', 'で', 'までに'], 1, 'まで đánh dấu thời điểm kết thúc hoạt động kéo dài.']],
  ['yori', 'N5', 'より · Mốc so sánh', 'A は B より + tính từ', 'Nói A có đặc điểm nào đó hơn B.', 'B đứng trước より và là mốc so sánh. Tính từ ở cuối cho biết phương diện so sánh.', '「バスは電車より安い」 nói xe buýt rẻ hơn tàu điện.', [
    ['きょうは{昨日|きのう}より{暑|あつ}いです。', 'Hôm nay nóng hơn hôm qua.'],
    ['このかばんはあのかばんより{軽|かる}いです。', 'Cái túi này nhẹ hơn cái túi kia.'],
  ], ['{兄|あに}は{私|わたし}（　）{背|せ}が{高|たか}いです。', ['まで', 'へ', 'より', 'を'], 2, 'Người nói là mốc so sánh chiều cao, nên 私 đi với より.']],
  ['houga', 'N5', 'ほうが · Bên được chọn khi so sánh', 'A より B のほうが + tính từ', 'Nêu B hơn A về đặc điểm nào đó hoặc là lựa chọn người nói thích hơn.', 'Có thể hỏi A と B と、どちらのほうが… để so sánh hai lựa chọn.', '「B のほうが」 đặt B ở phía có mức độ cao hơn theo tính từ ở cuối.', [
    ['{犬|いぬ}より{猫|ねこ}のほうが{好|す}きです。', 'Tôi thích mèo hơn chó.'],
    ['{電車|でんしゃ}のほうが{速|はや}いです。', 'Tàu điện nhanh hơn.'],
  ], ['{夏|なつ}より{冬|ふゆ}（　）{好|す}きです。', ['には', 'のほうが', 'だけを', 'から'], 1, '「冬のほうが好き」 xác định mùa đông là lựa chọn được thích hơn.']],
  ['masenka', 'N5', 'ませんか · Lời mời', 'Thân ます + ませんか', 'Mời người nghe cùng làm một việc một cách nhẹ nhàng.', 'Đây là câu hỏi có dạng phủ định, nhưng khi đề xuất một hoạt động chung thì được hiểu là lời mời.', 'Khi mời, thường nêu thời gian hoặc dùng 一緒に để làm rõ ý.', [
    ['{一緒|いっしょ}に{昼|ひる}ご{飯|はん}を{食|た}べませんか。', 'Bạn ăn trưa cùng tôi nhé?'],
    ['{土曜日|どようび}にサッカーをしませんか。', 'Thứ Bảy chơi bóng đá cùng nhau nhé?'],
  ], ['{一緒|いっしょ}に{映画|えいが}を（　）。', ['{見|み}ませんでした', '{見|み}ないで', '{見|み}たことがあります', '{見|み}ませんか'], 3, 'ませんか tạo lời mời khi người nói đề xuất làm cùng nhau.']],
  ['mashou', 'N5', 'ましょう · Đề xuất cùng làm', 'Thân ます + ましょう', 'Đề xuất cùng làm một việc hoặc đồng ý với lời mời.', 'Phù hợp khi cả hai bên có thể cùng thực hiện hành động. ましょうか cũng có thể là lời đề nghị giúp đỡ.', 'Bỏ ます trước khi thêm ましょう.', [
    ['{少|すこ}し{休|やす}みましょう。', 'Chúng ta nghỉ một lát nhé.'],
    ['{駅|えき}で{会|あ}いましょう。', 'Gặp nhau ở ga nhé.'],
  ], ['{一緒|いっしょ}に（　）。', ['{帰|かえ}りましょう', '{帰|かえ}りました', '{帰|かえ}りたいでした', '{帰|かえ}ってはいけません'], 0, '帰りましょう đề xuất cùng về.']],
  ['te-iru', 'N5', 'ています · Đang làm hoặc trạng thái', 'Động từ thể て + います', 'Diễn đạt hành động đang diễn ra, thói quen hoặc trạng thái còn duy trì.', 'Với 食べる, thường chỉ việc đang ăn. Với 住む hoặc 結婚する, thường chỉ trạng thái đang tồn tại.', '「住んでいます」 thường được hiểu là “đang sống” tại một nơi.', [
    ['{今|いま}、{昼|ひる}ご{飯|はん}を{食|た}べています。', 'Bây giờ tôi đang ăn trưa.'],
    ['{大阪|おおさか}に{住|す}んでいます。', 'Tôi đang sống ở Osaka.'],
  ], ['{今|いま}、{電話|でんわ}で（　）います。', ['{話|はな}す', '{話|はな}した', '{話|はな}して', '{話|はな}し'], 2, '話す đổi thành 話して trước います.']],
  ['suki', 'N5', 'が好きです · Sở thích', 'Người + は + đối tượng + が + 好きです', 'Nói người nào thích một vật hoặc hoạt động.', 'Khi nói thích làm một hành động, có thể dùng động từ thể từ điển + のが好きです.', '好き là tính từ な. Khi bổ nghĩa danh từ, dùng 好きな, ví dụ 好きな食べ物.', [
    ['{私|わたし}は{音楽|おんがく}が{好|す}きです。', 'Tôi thích âm nhạc.'],
    ['{料理|りょうり}をするのが{好|す}きです。', 'Tôi thích nấu ăn.'],
  ], ['{私|わたし}は{犬|いぬ}（　）{好|す}きです。', ['を', 'が', 'に', 'へ'], 1, 'Đối tượng của sở thích trong mẫu cơ bản đi với が.']],
  ['mae', 'N5', '前に · Trước khi', 'Động từ thể từ điển + 前に / danh từ + の前に', 'Diễn đạt thứ tự, việc ở mệnh đề chính diễn ra trước mốc hoặc việc được nêu.', 'Động từ đứng trước 前に vẫn ở thể từ điển ngay cả khi hành động chính đã xảy ra.', 'Danh từ cần の trước 前に, ví dụ 授業の前に.', [
    ['{寝|ね}る{前|まえ}に{歯|は}を{磨|みが}きます。', 'Tôi đánh răng trước khi ngủ.'],
    ['{授業|じゅぎょう}の{前|まえ}に{名前|なまえ}を{書|か}きました。', 'Tôi đã viết tên trước buổi học.'],
  ], ['{家|いえ}を（　）{前|まえ}に、{鍵|かぎ}を{探|さが}します。', ['{出|で}た', '{出|で}ます', '{出|で}て', '{出|で}る'], 3, 'Dùng thể từ điển 出る trước 前に.']],
]

const n4Patterns: Pattern[] = [
  ['to-omou', 'N4', 'と思います · Nêu suy nghĩ', 'Mệnh đề thể thường + と思います', 'Trình bày nhận định hoặc dự đoán của người nói.', 'Trước と, dùng thể thường. Danh từ và tính từ な ở dạng khẳng định hiện tại lấy だ.', '「便利だと思います」 có だ trước と.', [
    ['{明日|あした}は{雨|あめ}が{降|ふ}ると{思|おも}います。', 'Tôi nghĩ ngày mai trời sẽ mưa.'],
    ['このアプリは{便利|べんり}だと{思|おも}います。', 'Tôi nghĩ ứng dụng này tiện lợi.'],
  ], ['この{方法|ほうほう}は{簡単|かんたん}（　）と{思|おも}います。', ['な', 'に', 'だ', 'で'], 2, '簡単 là tính từ な. Khi nhận định ở thể thường, dùng 簡単だ.']],
  ['n-desu', 'N4', 'んです · Giải thích bối cảnh', 'Thể thường + んです / danh từ, tính từ な + なんです', 'Giải thích nguyên nhân, bối cảnh hoặc hỏi thêm thông tin.', 'Dùng khi câu nói gắn với một tình huống đã được quan sát hoặc đang được thảo luận. のです là cách nói đầy đủ.', 'Với danh từ và tính từ な ở hiện tại khẳng định, dùng なんです.', [
    ['バスが{遅|おく}れたんです。', 'Là vì xe buýt đến muộn.'],
    ['きょうは{休|やす}みなんです。', 'Hôm nay là ngày nghỉ ấy mà.'],
  ], ['「Hôm nay vì rảnh mà」きょうは{暇|ひま}（　）です。', ['ん', 'だん', 'なん', 'のん'], 2, '暇 là tính từ な nên dùng 暇なんです.']],
  ['te-shimau', 'N4', 'てしまう · Hoàn tất hoặc tiếc nuối', 'Động từ thể て + しまう', 'Nói một việc đã hoàn tất hoặc xảy ra ngoài ý muốn.', 'Tùy ngữ cảnh, mẫu này có thể nhấn mạnh làm xong hoặc biểu thị cảm giác tiếc, bối rối. Chia thì ở しまう.', 'Dạng てしまいました vẫn cần thể て của động từ chính.', [
    ['{財布|さいふ}を{忘|わす}れてしまいました。', 'Tôi lỡ quên ví mất rồi.'],
    ['レポートを{全部|ぜんぶ}{書|か}いてしまいます。', 'Tôi sẽ viết hết bản báo cáo.'],
  ], ['{電車|でんしゃ}で{傘|かさ}を（　）しまいました。', ['{忘|わす}れる', '{忘|わす}れた', '{忘|わす}れて', '{忘|わす}れない'], 2, '忘れてしまいました diễn đạt việc lỡ quên ô.']],
  ['te-oku', 'N4', 'ておく · Làm sẵn', 'Động từ thể て + おく', 'Chuẩn bị trước hoặc giữ nguyên một trạng thái để dùng sau.', 'Hay xuất hiện với mục đích được nêu bằng ～のために hoặc một mốc chuẩn bị bằng 前に.', '「開けておく」 là mở rồi để mở. 「開ける」 chỉ nêu hành động mở.', [
    ['{会議|かいぎ}の{前|まえ}に{資料|しりょう}を{読|よ}んでおきます。', 'Tôi sẽ đọc trước tài liệu trước buổi họp.'],
    ['あとで{使|つか}うので、パソコンをつけておきます。', 'Vì lát nữa sẽ dùng nên tôi để máy tính bật sẵn.'],
  ], ['「Chuẩn bị vé trước」{切符|きっぷ}を{買|か}って（　）。', ['みます', 'います', 'おきます', 'いますか'], 2, '買っておきます diễn đạt việc chủ động mua vé trước.']],
  ['te-miru', 'N4', 'てみる · Thử làm', 'Động từ thể て + みる', 'Nêu việc thực sự làm thử để biết kết quả.', 'Dùng khi muốn thử một món, một cách làm hoặc một trải nghiệm mới.', 'Trong mẫu này, みる có nghĩa thử, thường được viết bằng kana.', [
    ['このアプリを{使|つか}ってみます。', 'Tôi sẽ thử dùng ứng dụng này.'],
    ['{新|あたら}しい{店|みせ}で{食|た}べてみました。', 'Tôi đã ăn thử tại cửa hàng mới.'],
  ], ['「Hãy thử gọi điện」{電話|でんわ}して（　）ください。', ['みて', 'から', 'いる', 'いた'], 0, '電話してみてください là lời đề nghị thử gọi điện.']],
  ['nagara', 'N4', 'ながら · Vừa làm vừa làm', 'Động từ A thân ます + ながら + động từ B', 'Nói một người thực hiện song song hai hành động.', 'Hành động chính nằm ở cuối câu. A thường là hoạt động phụ đi kèm.', 'Hai hành động trong mẫu này thường có cùng chủ ngữ.', [
    ['{音楽|おんがく}を{聞|き}きながら{勉強|べんきょう}します。', 'Tôi vừa nghe nhạc vừa học.'],
    ['{歩|ある}きながら{友達|ともだち}と{話|はな}しました。', 'Tôi vừa đi bộ vừa nói chuyện với bạn.'],
  ], ['お{茶|ちゃ}を（　）ながら{読|よ}みます。', ['{飲|の}んで', '{飲|の}む', '{飲|の}み', '{飲|の}んだ'], 2, 'Dùng thân ます 飲み trước ながら.']],
  ['sou-look', 'N4', 'そうです · Có vẻ', 'Thân ます / gốc tính từ + そうです', 'Suy đoán từ dấu hiệu có thể quan sát trực tiếp.', 'Bỏ い ở tính từ い và bỏ な ở tính từ な. Với động từ, dùng thân ます. いい đổi thành よさそう.', '「おいしそう」 đoán qua vẻ ngoài. 「おいしいそう」 thuật lại điều nghe nói.', [
    ['このケーキはおいしそうです。', 'Cái bánh này trông ngon.'],
    ['{雨|あめ}が{降|ふ}りそうです。', 'Có vẻ trời sắp mưa.'],
  ], ['「Trông vui đấy」{楽|たの}し（　）です。', ['いそう', 'そう', 'なそう', 'だそう'], 1, 'Bỏ い trong 楽しい trước khi thêm そう để diễn đạt vẻ ngoài.']],
  ['sou-hear', 'N4', 'そうです · Nghe nói', 'Mệnh đề thể thường + そうです', 'Truyền lại thông tin nghe hoặc đọc được.', 'Có thể mở đầu bằng ～によると để nêu nguồn. Giữ nguyên dạng thể thường, kể cả だ của danh từ và tính từ な.', '「雨が降るそうです」 là nghe nói trời mưa. 「雨が降りそうです」 là đoán trời sắp mưa.', [
    ['{天気|てんき}{予報|よほう}によると、{明日|あした}は{雪|ゆき}が{降|ふ}るそうです。', 'Theo dự báo thời tiết, nghe nói ngày mai sẽ có tuyết.'],
    ['{友達|ともだち}の{話|はなし}では、この{店|みせ}は{有名|ゆうめい}だそうです。', 'Theo lời bạn tôi, cửa hàng này nổi tiếng.'],
  ], ['「Nghe nói phòng yên tĩnh」あの{部屋|へや}は{静|しず}か（　）そうです。', ['に', 'な', 'で', 'だ'], 3, '静か ở thể thường khẳng định là 静かだ trước そうです thuật tin.']],
  ['you-ni-naru', 'N4', 'ようになる · Thay đổi khả năng hoặc thói quen', 'Động từ thể từ điển / thể ない + ようになる', 'Nói về sự thay đổi theo thời gian, đến mức có thể làm, thường làm hoặc không còn làm nữa.', 'Khi nhấn mạnh khả năng mới, thường dùng thể khả năng trước ようになる.', '「読めるようになった」 nói đã đọc được sau một quá trình thay đổi.', [
    ['{日本語|にほんご}のメールが{読|よ}めるようになりました。', 'Tôi đã có thể đọc email tiếng Nhật.'],
    ['{毎朝|まいあさ}{走|はし}るようになりました。', 'Tôi đã hình thành thói quen chạy mỗi sáng.'],
  ], ['「Đã có thể nói một chút tiếng Nhật」{日本語|にほんご}が{少|すこ}し（　）ようになりました。', ['{話|はな}せる', '{話|はな}しました', '{話|はな}して', '{話|はな}し'], 0, '話せる là thể khả năng, kết hợp với ようになりました để nêu sự tiến bộ.']],
  ['tsumori', 'N4', 'つもりです · Dự định', 'Động từ thể từ điển / thể ない + つもりです', 'Nói về ý định đã hình thành của bản thân.', 'Dùng thể từ điển cho việc định làm và thể ない cho việc định không làm.', '「行かないつもり」 rõ nghĩa “định không đi”.', [
    ['{卒業|そつぎょう}したら、{会社|かいしゃ}で{働|はたら}くつもりです。', 'Sau khi tốt nghiệp, tôi định làm việc ở một công ty.'],
    ['きょうは{何|なに}も{買|か}わないつもりです。', 'Hôm nay tôi định không mua gì.'],
  ], ['{来年|らいねん}、{日本語|にほんご}を（　）つもりです。', ['{勉強|べんきょう}した', '{勉強|べんきょう}して', '{勉強|べんきょう}する', '{勉強|べんきょう}します'], 2, 'Dùng 勉強する trước つもりです để diễn tả dự định học.']],
  ['yotei', 'N4', '予定です · Lịch và kế hoạch', 'Động từ thể từ điển + 予定です / danh từ + の予定です', 'Nói một việc đã được lên lịch hoặc dự kiến.', 'Thường có thời gian cụ thể hoặc kế hoạch đã sắp xếp. Có thể dùng cho cả sự kiện và người.', 'Danh từ cần の trong mẫu danh từ + の予定です.', [
    ['{来月|らいげつ}から{実習|じっしゅう}を{始|はじ}める{予定|よてい}です。', 'Tôi dự kiến bắt đầu thực tập từ tháng sau.'],
    ['{午後|ごご}は{会議|かいぎ}の{予定|よてい}です。', 'Buổi chiều dự kiến có cuộc họp.'],
  ], ['{研修|けんしゅう}は{月曜日|げつようび}に（　）{予定|よてい}です。', ['{始|はじ}まります', '{始|はじ}まる', '{始|はじ}まった', '{始|はじ}まって'], 1, '始まる ở thể từ điển kết hợp với 予定です để nêu lịch dự kiến.']],
  ['ta-houga', 'N4', 'たほうがいいです · Lời khuyên', 'Động từ thể た / thể ない + ほうがいいです', 'Khuyên nên hoặc không nên làm một việc.', 'Dùng thể た khi khuyên nên làm và ない khi khuyên tránh một việc. Thể た ở đây không biểu thị quá khứ.', 'Khi khuyên đừng uống, dùng 飲まないほうがいいです.', [
    ['{疲|つか}れたときは{早|はや}く{寝|ね}たほうがいいです。', 'Khi mệt thì nên đi ngủ sớm.'],
    ['この{川|かわ}では{泳|およ}がないほうがいいです。', 'Không nên bơi ở con sông này.'],
  ], ['「Bạn nên đến bệnh viện」{病院|びょういん}に（　）ほうがいいです。', ['{行|い}った', '{行|い}かない', '{行|い}って', '{行|い}きます'], 0, 'Lời khuyên nên đi dùng 行ったほうがいいです.']],
  ['kamoshirenai', 'N4', 'かもしれません · Có thể', 'Mệnh đề thể thường + かもしれません', 'Nêu một khả năng chưa chắc chắn.', 'Dùng để đoán một tình huống có thể xảy ra. Danh từ và tính từ な ở hiện tại khẳng định nối trực tiếp, bỏ だ.', 'Nói 雨かもしれません thay cho 雨だかもしれません.', [
    ['{明日|あした}は{雨|あめ}かもしれません。', 'Ngày mai có thể trời mưa.'],
    ['{電車|でんしゃ}が{遅|おく}れるかもしれません。', 'Tàu điện có thể đến muộn.'],
  ], ['あの{人|ひと}は{先生|せんせい}（　）しれません。', ['だかも', 'かも', 'でも', 'にかも'], 1, 'Danh từ 先生 nối trực tiếp với かもしれません.']],
  ['node', 'N4', 'ので · Vì, do', 'Thể thường + ので / danh từ, tính từ な + なので', 'Nêu nguyên nhân hoặc hoàn cảnh dẫn đến kết quả.', 'Thường dùng khi giải thích lý do với sắc thái nhẹ nhàng, chẳng hạn trong lời xin phép hoặc thông báo.', '「休みなので」 có な trước ので khi lý do là danh từ.', [
    ['{電車|でんしゃ}が{遅|おく}れたので、{授業|じゅぎょう}に{遅|おく}れました。', 'Vì tàu điện đến muộn nên tôi đến lớp trễ.'],
    ['きょうは{休|やす}みなので、{家|いえ}にいます。', 'Vì hôm nay là ngày nghỉ nên tôi ở nhà.'],
  ], ['「Vì tiện lợi nên tôi dùng mỗi ngày」{便利|べんり}（　）、{毎日|まいにち}{使|つか}います。', ['だので', 'いので', 'なので', 'なのでした'], 2, '便利 là tính từ な, nên dùng 便利なので trước mệnh đề kết quả.']],
  ['noni', 'N4', 'のに · Mặc dù', 'Thể thường + のに / danh từ, tính từ な + なのに', 'Nêu kết quả trái với điều thường kỳ vọng.', 'Có thể biểu thị ngạc nhiên hoặc tiếc nuối. Sự việc ở hai vế phải tạo được quan hệ tương phản.', 'Ở hiện tại khẳng định, tính từ な dùng なのに.', [
    ['たくさん{寝|ね}たのに、まだ{眠|ねむ}いです。', 'Dù đã ngủ nhiều, tôi vẫn buồn ngủ.'],
    ['{休日|きゅうじつ}なのに、{早|はや}く{起|お}きました。', 'Dù là ngày nghỉ, tôi vẫn dậy sớm.'],
  ], ['{外|そと}は{暑|あつ}い（　）、{部屋|へや}の{中|なか}は{寒|さむ}いです。', ['から', 'ので', 'ために', 'のに'], 3, 'Nóng bên ngoài và lạnh bên trong tạo tương phản, phù hợp với のに.']],
  ['nara', 'N4', 'なら · Nếu là trường hợp đã nêu', 'Danh từ / mệnh đề thể thường + なら', 'Dựa vào một chủ đề hoặc dự định đã có để đưa lời khuyên, nhận xét.', 'Thường dùng khi phản hồi điều người nghe vừa nói. Hành động ở vế sau có thể cần làm trước điều kiện.', '「日本に行くなら、先に予約」 vẫn hợp lý vì đặt trước là khâu chuẩn bị cho chuyến đi.', [
    ['{京都|きょうと}へ{行|い}くなら、バスが{便利|べんり}です。', 'Nếu đi Kyoto thì xe buýt tiện đấy.'],
    ['{日本語|にほんご}の{本|ほん}なら、あの{店|みせ}にあります。', 'Nếu là sách tiếng Nhật thì cửa hàng kia có.'],
  ], ['A「{本|ほん}を{買|か}います。」B「{本|ほん}（　）、この{店|みせ}が{安|やす}いですよ。」', ['のに', 'なら', 'まで', 'だけで'], 1, 'なら bắt lại chủ đề 本 và giới thiệu nơi mua thích hợp.']],
  ['tara', 'N4', 'たら · Nếu hoặc khi', 'Dạng quá khứ thể thường + ら', 'Nêu điều kiện giả định hoặc việc xảy ra sau khi một việc hoàn tất.', 'Dùng rộng rãi với lời mời, yêu cầu hoặc dự định ở mệnh đề sau.', 'Dạng た ở đây là thành phần tạo điều kiện, nên có thể nói về tương lai.', [
    ['{駅|えき}に{着|つ}いたら、{電話|でんわ}してください。', 'Khi đến ga, hãy gọi điện cho tôi.'],
    ['{雨|あめ}だったら、{家|いえ}で{勉強|べんきょう}します。', 'Nếu trời mưa thì tôi học ở nhà.'],
  ], ['{家|いえ}に（　）、{連絡|れんらく}してください。', ['{着|つ}いても', '{着|つ}くのに', '{着|つ}いたら', '{着|つ}くまで'], 2, '着いたら đặt việc liên lạc sau thời điểm đã về tới nhà.']],
  ['ba', 'N4', 'ば · Điều kiện giả định', 'Nhóm 1 đổi sang hàng え + ば · nhóm 2 bỏ る + れば · tính từ い bỏ い + ければ', 'Nêu điều kiện để có một kết quả hoặc để đạt được điều gì.', 'する → すれば, 来る → 来れば, いい → よければ. Với danh từ và tính từ な, dạng điều kiện thường dùng なら hoặc であれば.', 'Dùng 行けば chứ không dùng 行きば.', [
    ['{駅|えき}に{行|い}けば、{地図|ちず}があります。', 'Nếu đến ga thì sẽ có bản đồ.'],
    ['{時間|じかん}があれば、{手伝|てつだ}います。', 'Nếu có thời gian tôi sẽ giúp.'],
  ], ['{高|たか}（　）、{買|か}いません。', ['かった', 'くて', 'ければ', 'くなる'], 2, 'Tính từ い 高い đổi い thành ければ để tạo điều kiện.']],
  ['to-conditional', 'N4', 'と · Kết quả thường xảy ra', 'Động từ thể từ điển / phủ định + と + kết quả', 'Nêu kết quả tự nhiên, tự động hoặc lặp lại khi một điều kiện xảy ra.', 'Hay dùng cho máy móc, chỉ đường và quy luật. Với lời yêu cầu sau điều kiện, thường dùng たら.', '「ボタンを押すと、ドアが開きます」 cho biết nút bấm dẫn đến cửa mở.', [
    ['このボタンを{押|お}すと、ドアが{開|あ}きます。', 'Hễ bấm nút này thì cửa mở.'],
    ['{春|はる}になると、{花|はな}が{咲|さ}きます。', 'Cứ đến mùa xuân là hoa nở.'],
  ], ['Nêu quy luật bằng と: この{道|みち}をまっすぐ（　）、{駅|えき}があります。', ['{行|い}って', '{行|い}くと', '{行|い}き', '{行|い}くので'], 1, '行くと dẫn đến kết quả gặp nhà ga khi đi thẳng con đường này.']],
  ['potential', 'N4', '可能形 · Thể khả năng', 'Nhóm 1 đổi sang hàng え + る · nhóm 2 bỏ る + られる · する → できる', 'Nói có khả năng hoặc có điều kiện làm một việc.', 'Ví dụ 書く → 書ける, 食べる → 食べられる, 来る → 来られる. Đối tượng thường có thể đi với が.', 'Mẫu chuẩn của 見る là 見られる. Dạng 見れる xuất hiện trong khẩu ngữ.', [
    ['ひらがなが{書|か}けます。', 'Tôi có thể viết hiragana.'],
    ['きょうは{早|はや}く{帰|かえ}れます。', 'Hôm nay tôi có thể về sớm.'],
  ], ['「Có thể ăn」dùng dạng lịch sự nào?', ['{食|た}べられます', '{食|た}べさせます', '{食|た}べました', '{食|た}べています'], 0, '食べる thuộc nhóm 2, dạng khả năng chuẩn lịch sự là 食べられます.']],
  ['passive', 'N4', '受身形 · Thể bị động', 'Nhóm 1 hàng あ + れる · nhóm 2 bỏ る + られる · する → される', 'Nói sự việc từ góc nhìn của người hoặc vật chịu tác động.', 'Mẫu cơ bản là bên chịu tác động + は + người thực hiện + に + động từ bị động. 来る → 来られる.', 'Động từ nhóm 1 đuôi う đổi sang わ trước れる, ví dụ 言う → 言われる.', [
    ['{私|わたし}は{先生|せんせい}にほめられました。', 'Tôi được giáo viên khen.'],
    ['{弟|おとうと}は{母|はは}に{注意|ちゅうい}されました。', 'Em trai tôi bị mẹ nhắc nhở.'],
  ], ['「Bị bạn cười」{友達|ともだち}に（　）。', ['{笑|わら}わせました', '{笑|わら}いました', '{笑|わら}われました', '{笑|わら}えました'], 2, '笑う → 笑われる là thể bị động của động từ nhóm 1 đuôi う.']],
  ['causative', 'N4', '使役形 · Thể sai khiến', 'Nhóm 1 hàng あ + せる · nhóm 2 bỏ る + させる · する → させる', 'Diễn đạt cho phép hoặc yêu cầu ai thực hiện một hành động.', '来る → 来させる. Với hành động có tân ngữ dùng を, người thực hiện thường đi với に.', '食べさせる là khiến hoặc cho ăn. 食べられる có thể là khả năng hoặc bị động tùy câu.', [
    ['{先生|せんせい}は{学生|がくせい}に{作文|さくぶん}を{書|か}かせました。', 'Giáo viên yêu cầu sinh viên viết bài luận.'],
    ['{母|はは}は{子|こ}どもを{外|そと}で{遊|あそ}ばせました。', 'Mẹ cho con chơi ở ngoài.'],
  ], ['{先生|せんせい}は{学生|がくせい}に{本|ほん}を（　）。', ['{読|よ}まれました', '{読|よ}めました', '{読|よ}みました', '{読|よ}ませました'], 3, '読む → 読ませる biểu thị yêu cầu người khác đọc sách.']],
  ['te-kureru', 'N4', 'てくれる · Làm giúp mình', 'Người giúp + が / は + động từ thể て + くれる', 'Nói ai đó làm một việc có ích cho người nói hoặc người thuộc phía người nói.', 'Có thể nêu người hưởng lợi bằng 私に. Trong hội thoại, thành phần này thường được lược bỏ khi đã rõ.', 'Câu chủ động do người nói giúp người khác thường dùng ～てあげる.', [
    ['{友達|ともだち}が{宿題|しゅくだい}を{手伝|てつだ}ってくれました。', 'Bạn tôi đã giúp tôi làm bài tập.'],
    ['{姉|あね}がご{飯|はん}を{作|つく}ってくれました。', 'Chị tôi đã nấu cơm cho tôi.'],
  ], ['「Bạn đã giúp tôi」{友達|ともだち}が{手伝|てつだ}って（　）。', ['くれました', 'もらいました', 'あげます', 'いますか'], 0, '友達 là người giúp và người nói nhận sự giúp đỡ, nên dùng てくれました.']],
  ['te-morau', 'N4', 'てもらう · Nhờ và nhận giúp đỡ', 'Người hưởng lợi + は + người giúp + に + động từ thể て + もらう', 'Nói mình được ai làm giúp một việc hoặc đã nhờ làm một việc.', 'Chủ ngữ là người nhận giúp đỡ. Người làm giúp đi với に hoặc, trong nhiều ngữ cảnh, から.', 'Đặt người giúp sau に khi dùng mẫu 私は～に～てもらいました.', [
    ['{先輩|せんぱい}にメールを{見|み}てもらいました。', 'Tôi đã nhờ đàn anh xem giúp email.'],
    ['{兄|あに}に{駅|えき}まで{送|おく}ってもらいました。', 'Tôi được anh trai đưa đến ga.'],
  ], ['{私|わたし}は{先生|せんせい}（　）{説明|せつめい}してもらいました。', ['を', 'が', 'に', 'まで'], 2, '先生 là người làm giúp, nên đánh dấu bằng に.']],
  ['sugiru', 'N4', 'すぎる · Quá mức', 'Thân ます / gốc tính từ + すぎる', 'Nói một hành động hoặc tính chất vượt mức phù hợp.', 'Bỏ い của tính từ い và bỏ な ở tính từ な, rồi nối với すぎる. Ví dụ 長すぎる và 静かすぎる.', 'Không thêm nguyên dạng 高い trước すぎる. Dùng 高すぎる.', [
    ['{昨日|きのう}は{食|た}べすぎました。', 'Hôm qua tôi ăn nhiều quá.'],
    ['この{荷物|にもつ}は{重|おも}すぎます。', 'Hành lý này nặng quá.'],
  ], ['{値段|ねだん}が{高|たか}（　）ので、{買|か}いません。', ['いすぎる', 'すぎる', 'なすぎる', 'すぎますだ'], 1, '高い bỏ い thành 高, rồi thêm すぎる.']],
  ['yasu-niku', 'N4', 'やすい / にくい · Dễ hoặc khó làm', 'Thân ます + やすい / にくい', 'Miêu tả mức độ dễ hoặc khó thực hiện một hành động.', 'Dạng kết hợp hoạt động như tính từ い. Có thể dùng để nói về thiết kế, đặc điểm của vật hoặc điều kiện thực hiện.', '「読みやすい」 dùng thân 読み, không dùng thể từ điển 読む.', [
    ['この{本|ほん}は{読|よ}みやすいです。', 'Cuốn sách này dễ đọc.'],
    ['この{字|じ}は{小|ちい}さくて{見|み}えにくいです。', 'Chữ này nhỏ nên khó nhìn.'],
  ], ['「Khó hiểu」{分|わ}かり（　）です。', ['にくい', 'やすい', 'すぎ', 'ますい'], 0, 'にくい nghĩa là khó thực hiện, nên 分かりにくい là khó hiểu.']],
  ['you-ni-suru', 'N4', 'ようにする · Cố gắng duy trì', 'Động từ thể từ điển / thể ない + ようにする', 'Chủ động cố gắng tạo hoặc giữ một thói quen.', 'Dùng ようにしています khi nói đang cố gắng thường xuyên. Thể ない diễn đạt nỗ lực tránh làm điều gì.', '「読むようにしています」 là cố gắng đọc thường xuyên. 「読めるようになりました」 là đã đọc được.', [
    ['{毎日|まいにち}{少|すこ}し{歩|ある}くようにしています。', 'Tôi cố đi bộ một chút mỗi ngày.'],
    ['{夜|よる}はコーヒーを{飲|の}まないようにしています。', 'Tôi cố tránh uống cà phê vào buổi tối.'],
  ], ['「Tôi cố ôn bài mỗi tối」{毎晩|まいばん}{復習|ふくしゅう}するように（　）。', ['なりました', 'しています', 'なりませんでした', 'あります'], 1, 'ようにしています nói về nỗ lực được duy trì.']],
  ['tame-ni', 'N4', 'ために · Để đạt mục đích', 'Động từ thể từ điển + ために / danh từ + のために', 'Nêu mục đích của một hành động có chủ ý.', 'Trong mẫu động từ, hành động ở vế trước là mục đích và vế sau là việc chủ ngữ thực hiện để đạt mục đích đó.', 'Danh từ cần の, ví dụ 試験のために.', [
    ['{日本|にほん}で{働|はたら}くために、{日本語|にほんご}を{勉強|べんきょう}します。', 'Tôi học tiếng Nhật để làm việc ở Nhật.'],
    ['{試験|しけん}のために、{毎日|まいにち}{練習|れんしゅう}します。', 'Tôi luyện tập mỗi ngày để chuẩn bị cho kỳ thi.'],
  ], ['{車|くるま}を{買|か}う（　）、お{金|かね}をためています。', ['ところ', 'までに', 'のに', 'ために'], 3, 'Mua xe là mục đích của việc tiết kiệm, nên dùng ために.']],
]

export const grammar: Grammar[] = [...patterns, ...n4Patterns].map(
  ([slug, level, title, formula, meaning, usage, mistake, examples, practice]) => {
    const [prompt, options, answer, explanation] = practice
    return {
      id: 'g-' + slug,
      level,
      title,
      formula,
      meaning,
      usage,
      mistake,
      examples: examples.map(([jp, vi]) => example(jp, vi)),
      exercise: { id: 'g-' + slug + '-q1', prompt, options, answer, explanation },
    }
  },
)
