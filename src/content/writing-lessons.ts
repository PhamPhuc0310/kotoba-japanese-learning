import type { Writing } from './types'
import { example } from './lesson-text'

type Prompt = [
  slug: string,
  level: Writing['level'],
  question: [jp: string, vi: string],
  samples: [[jp: string, vi: string], [jp: string, vi: string]],
  grammar: string,
  keywords: string[],
  checklist: string[],
]

const prompts: Prompt[] = [
  ['introduce-yourself', 'N5', ['{簡単|かんたん}に{自己紹介|じこしょうかい}をしてください。', 'Hãy giới thiệu ngắn gọn về bản thân.'], [
    ['はじめまして。{私|わたし}はリンです。{大学生|だいがくせい}です。よろしくお{願|ねが}いします。', 'Rất vui được gặp bạn. Tôi là Linh. Tôi là sinh viên đại học. Mong được giúp đỡ.'],
    ['はじめまして。ナムと{申|もう}します。ベトナムから{来|き}ました。よろしくお{願|ねが}いします。', 'Rất vui được gặp bạn. Tôi tên Nam. Tôi đến từ Việt Nam. Mong được giúp đỡ.'],
  ], 'Dùng tên + です để nêu tên. Tên + と申します là cách tự giới thiệu lịch sự hơn. から来ました nêu quê hoặc nơi xuất phát.', ['名前（なまえ）', '大学生（だいがくせい）', 'はじめまして'], ['Có tên và ít nhất một thông tin giới thiệu.', 'Dùng câu kết lịch sự.']],
  ['say-age', 'N5', ['{何歳|なんさい}ですか。', 'Bạn bao nhiêu tuổi?'], [
    ['{今年|ことし}、{二十歳|はたち}です。', 'Năm nay tôi hai mươi tuổi.'],
    ['{二十一歳|にじゅういっさい}です。', 'Tôi hai mươi mốt tuổi.'],
  ], 'Đáp bằng số tuổi + です. 二十歳 là cách đọc đặc biệt はたち, còn 二十一歳 đọc にじゅういっさい.', ['何歳（なんさい）', '二十歳（はたち）', '今年（ことし）'], ['Nêu một số tuổi cụ thể.', 'Dùng cách đọc và hậu tố tuổi phù hợp.']],
  ['hometown', 'N5', ['ご{出身|しゅっしん}はどちらですか。', 'Bạn quê ở đâu?'], [
    ['ベトナムのダナン{出身|しゅっしん}です。', 'Tôi quê ở Đà Nẵng, Việt Nam.'],
    ['{私|わたし}はカントーから{来|き}ました。', 'Tôi đến từ Cần Thơ.'],
  ], 'Tên nơi + 出身です nêu quê quán. Tên nơi + から来ました nêu nơi xuất phát.', ['出身（しゅっしん）', 'ベトナム', '来ました（きました）'], ['Có một địa danh cụ thể.', 'Dùng cấu trúc nêu xuất xứ.']],
  ['current-home', 'N5', ['{今|いま}、どこに{住|す}んでいますか。', 'Hiện bạn đang sống ở đâu?'], [
    ['{今|いま}はホーチミンに{住|す}んでいます。', 'Hiện tôi sống ở Thành phố Hồ Chí Minh.'],
    ['{今|いま}は{大学|だいがく}の{近|ちか}くに{住|す}んでいます。', 'Hiện tôi sống gần trường đại học.'],
  ], 'Địa điểm + に + 住んでいます diễn tả nơi cư trú hiện nay. の近く chỉ ở gần một nơi.', ['住む（すむ）', '近く（ちかく）', '今（いま）'], ['Nêu nơi ở hiện tại.', 'Dùng に trước 住んでいます.']],
  ['university', 'N5', ['どこの{大学|だいがく}で{勉強|べんきょう}していますか。', 'Bạn đang học ở trường đại học nào?'], [
    ['エフピーティー{大学|だいがく}で{勉強|べんきょう}しています。', 'Tôi đang học ở Đại học FPT.'],
    ['ホーチミンにある{大学|だいがく}で{勉強|べんきょう}しています。', 'Tôi đang học tại một trường đại học ở Thành phố Hồ Chí Minh.'],
  ], 'Dùng で cho nơi thực hiện việc học. Có thể nêu tên trường hoặc mô tả trường nằm ở đâu.', ['大学（だいがく）', '勉強する（べんきょうする）', '学生（がくせい）'], ['Nêu tên trường hoặc xác định trường bằng địa điểm.', 'Dùng で để chỉ nơi học.']],
  ['major', 'N5', ['{大学|だいがく}で{何|なに}を{勉強|べんきょう}していますか。', 'Bạn đang học ngành gì ở trường đại học?'], [
    ['ソフトウェア{工学|こうがく}を{勉強|べんきょう}しています。', 'Tôi đang học kỹ thuật phần mềm.'],
    ['{情報|じょうほう}{技術|ぎじゅつ}を{勉強|べんきょう}しています。プログラミングが{好|す}きです。', 'Tôi đang học công nghệ thông tin. Tôi thích lập trình.'],
  ], 'Chuyên ngành + を勉強しています nêu nội dung theo học. Có thể thêm một lĩnh vực mình thích.', ['ソフトウェア工学（こうがく）', '情報技術（じょうほうぎじゅつ）', 'プログラミング'], ['Nêu được một ngành hoặc lĩnh vực học.', 'Dùng を勉強しています hoặc một cấu trúc tương đương.']],
  ['family-size', 'N5', ['ご{家族|かぞく}は{何人|なんにん}ですか。', 'Gia đình bạn có bao nhiêu người?'], [
    ['{四人|よにん}です。{父|ちち}と{母|はは}と{姉|あね}と{私|わたし}です。', 'Có bốn người. Bố, mẹ, chị tôi và tôi.'],
    ['{三人|さんにん}です。{母|はは}と{弟|おとうと}と{私|わたし}です。', 'Có ba người. Mẹ, em trai tôi và tôi.'],
  ], 'Dùng số đếm người + です. Khi liệt kê thành viên, nối các danh từ bằng と.', ['家族（かぞく）', '何人（なんにん）', '四人（よにん）'], ['Nêu đúng số người muốn nói.', 'Nếu liệt kê, số người trong danh sách khớp với con số đã nêu.']],
  ['hobbies', 'N5', ['{趣味|しゅみ}は{何|なん}ですか。', 'Sở thích của bạn là gì?'], [
    ['{趣味|しゅみ}は{読書|どくしょ}です。{夜|よる}、{家|いえ}で{本|ほん}を{読|よ}みます。', 'Sở thích của tôi là đọc sách. Buổi tối tôi đọc sách ở nhà.'],
    ['{音楽|おんがく}を{聞|き}くのが{好|す}きです。バスの{中|なか}でよく{聞|き}きます。', 'Tôi thích nghe nhạc. Tôi thường nghe trên xe buýt.'],
  ], 'Dùng 趣味は…です với danh từ hoặc thể từ điển + のが好きです với hành động.', ['趣味（しゅみ）', '読書（どくしょ）', '音楽（おんがく）'], ['Nêu rõ một sở thích.', 'Nếu bổ sung chi tiết, nối chi tiết đó với sở thích đã nêu.']],
  ['morning-routine', 'N5', ['{朝|あさ}は{何時|なんじ}に{起|お}きますか。その{後|あと}、{何|なに}をしますか。', 'Buổi sáng bạn dậy lúc mấy giờ? Sau đó bạn làm gì?'], [
    ['{六時|ろくじ}に{起|お}きます。その{後|あと}、{朝|あさ}ご{飯|はん}を{食|た}べます。', 'Tôi thức dậy lúc sáu giờ. Sau đó tôi ăn sáng.'],
    ['{七時|しちじ}に{起|お}きます。{水|みず}を{飲|の}んで、{少|すこ}し{歩|ある}きます。', 'Tôi thức dậy lúc bảy giờ. Tôi uống nước rồi đi bộ một lát.'],
  ], 'Giờ + に + 起きます nêu giờ thức dậy. その後 hoặc thể て giúp thể hiện thứ tự.', ['起きる（おきる）', '朝ご飯（あさごはん）', 'その後（そのあと）'], ['Có giờ thức dậy.', 'Nêu ít nhất một việc làm sau khi dậy.']],
  ['usual-weekend', 'N5', ['{週末|しゅうまつ}はいつも{何|なに}をしますか。', 'Cuối tuần bạn thường làm gì?'], [
    ['{週末|しゅうまつ}は{友達|ともだち}とサッカーをします。', 'Cuối tuần tôi chơi bóng đá cùng bạn.'],
    ['{家|いえ}で{映画|えいが}を{見|み}たり、{公園|こうえん}を{散歩|さんぽ}したりします。', 'Tôi thường làm những việc như xem phim ở nhà và đi dạo trong công viên.'],
  ], 'Dùng động từ lịch sự ます để nói về thói quen. Dùng たり～たりします khi muốn nêu vài việc điển hình.', ['週末（しゅうまつ）', '映画（えいが）', '散歩（さんぽ）'], ['Nêu hoạt động thường làm cuối tuần.', 'Dùng cấu trúc thói quen hoặc liệt kê đúng.']],
  ['school-travel', 'N5', ['{大学|だいがく}へどうやって{行|い}きますか。', 'Bạn đến trường đại học bằng cách nào?'], [
    ['バスで{大学|だいがく}に{行|い}きます。{二十分|にじゅっぷん}ぐらいかかります。', 'Tôi đi xe buýt đến trường. Mất khoảng hai mươi phút.'],
    ['{大学|だいがく}まで{歩|ある}いて{行|い}きます。{家|いえ}から{近|ちか}いです。', 'Tôi đi bộ đến trường. Trường gần nhà tôi.'],
  ], 'Phương tiện + で chỉ cách di chuyển bằng phương tiện. 歩いて行きます dùng khi đi bộ.', ['バス', '歩く（あるく）', 'かかる'], ['Nêu cách di chuyển đến trường.', 'Dùng で nếu nêu phương tiện hoặc 歩いて nếu đi bộ.']],
  ['favorite-food', 'N5', ['{好|す}きな{食|た}べ{物|もの}は{何|なん}ですか。', 'Món ăn bạn thích là gì?'], [
    ['フォーが{好|す}きです。ときどき{家族|かぞく}と{食|た}べます。', 'Tôi thích phở. Thỉnh thoảng tôi ăn phở cùng gia đình.'],
    ['{好|す}きな{食|た}べ{物|もの}はカレーです。{休|やす}みの{日|ひ}に{家|いえ}で{作|つく}ります。', 'Món tôi thích là cà ri. Ngày nghỉ tôi nấu ở nhà.'],
  ], 'Món ăn + が好きです nêu đối tượng yêu thích. Tính từ な 好き cần な khi đi trực tiếp trước 食べ物.', ['食べ物（たべもの）', '好き（すき）', '作る（つくる）'], ['Nêu được món ăn.', 'Dùng đúng một cấu trúc với 好き.']],
  ['yesterday-evening', 'N5', ['{昨日|きのう}の{夜|よる}、{何|なに}をしましたか。', 'Bạn làm gì vào tối hôm qua?'], [
    ['{昨日|きのう}の{夜|よる}は{宿題|しゅくだい}をしました。{十一時|じゅういちじ}に{寝|ね}ました。', 'Tối qua tôi làm bài tập. Tôi đi ngủ lúc mười một giờ.'],
    ['{友達|ともだち}と{電話|でんわ}で{話|はな}しました。その{後|あと}、{本|ほん}を{読|よ}みました。', 'Tôi nói chuyện qua điện thoại với bạn. Sau đó tôi đọc sách.'],
  ], 'Dùng dạng ました khi kể việc đã làm. で có thể chỉ phương tiện như điện thoại.', ['昨日（きのう）', '宿題（しゅくだい）', '電話（でんわ）'], ['Nêu ít nhất một việc đã làm tối qua.', 'Chia động từ ở quá khứ.']],
  ['japanese-goal-simple', 'N5', ['{日本語|にほんご}で{何|なに}をしたいですか。', 'Bạn muốn làm gì bằng tiếng Nhật?'], [
    ['{日本語|にほんご}で{友達|ともだち}と{話|はな}したいです。', 'Tôi muốn nói chuyện với bạn bè bằng tiếng Nhật.'],
    ['{日本語|にほんご}の{本|ほん}を{読|よ}みたいです。', 'Tôi muốn đọc sách tiếng Nhật.'],
  ], 'Thân ます + たいです nêu mong muốn. で có thể chỉ ngôn ngữ dùng để nói hoặc viết.', ['話す（はなす）', '読む（よむ）', '日本語（にほんご）'], ['Nêu một mục tiêu dùng tiếng Nhật.', 'Chia đúng động từ trước たいです.']],
  ['computer-skill-basic', 'N5', ['パソコンで{何|なに}ができますか。', 'Bạn có thể làm gì bằng máy tính?'], [
    ['パソコンでメールを{書|か}くことができます。', 'Tôi có thể viết email bằng máy tính.'],
    ['{簡単|かんたん}なウェブページを{作|つく}ることができます。', 'Tôi có thể làm trang web đơn giản.'],
  ], 'Thể từ điển + ことができます dùng để nêu một khả năng. で nêu công cụ.', ['パソコン', 'メール', 'ウェブページ'], ['Nêu một kỹ năng có thể thực hiện trên máy tính.', 'Dùng đúng thể từ điển trước ことができます.']],
  ['japanese-reason', 'N4', ['どうして{日本語|にほんご}を{勉強|べんきょう}しているんですか。', 'Vì sao bạn học tiếng Nhật?'], [
    ['{日本|にほん}の{会社|かいしゃ}で{働|はたら}きたいからです。{仕事|しごと}で{日本語|にほんご}を{使|つか}いたいです。', 'Vì tôi muốn làm việc ở một công ty Nhật. Tôi muốn dùng tiếng Nhật trong công việc.'],
    ['{日本|にほん}の{友達|ともだち}ともっと{話|はな}したいので、{毎日|まいにち}{勉強|べんきょう}しています。', 'Vì muốn trò chuyện nhiều hơn với bạn bè Nhật, tôi học mỗi ngày.'],
  ], 'Dùng ～たいからです để trả lời trực tiếp bằng lý do hoặc nêu lý do trước ので rồi thêm việc mình làm.', ['会社（かいしゃ）', '仕事（しごと）', '話す（はなす）'], ['Nêu lý do cụ thể học tiếng Nhật.', 'Chọn からです hoặc ので phù hợp với cấu trúc câu.']],
  ['after-graduation', 'N4', ['{卒業|そつぎょう}したら、{何|なに}をするつもりですか。', 'Sau khi tốt nghiệp, bạn định làm gì?'], [
    ['{卒業|そつぎょう}したら、プログラマーとして{働|はたら}くつもりです。', 'Sau khi tốt nghiệp, tôi định làm lập trình viên.'],
    ['まず{日本語|にほんご}の{試験|しけん}を{受|う}けるつもりです。その{後|あと}、{会社|かいしゃ}で{働|はたら}きたいです。', 'Trước hết tôi định dự thi tiếng Nhật. Sau đó tôi muốn làm việc ở một công ty.'],
  ], '卒業したら đặt mốc sau khi tốt nghiệp. Dùng thể từ điển + つもりです để diễn đạt dự định.', ['卒業（そつぎょう）', '働く（はたらく）', 'つもり'], ['Nêu dự định cụ thể sau khi tốt nghiệp.', 'Giữ thứ tự rõ ràng nếu có nhiều dự định.']],
  ['wanted-job', 'N4', ['どんな{仕事|しごと}をしたいですか。{理由|りゆう}も{教|おし}えてください。', 'Bạn muốn làm công việc như thế nào? Hãy nêu cả lý do.'], [
    ['アプリを{作|つく}る{仕事|しごと}をしたいです。{人|ひと}の{生活|せいかつ}に{役|やく}に{立|た}つものを{作|つく}りたいからです。', 'Tôi muốn làm công việc tạo ứng dụng vì muốn tạo ra thứ có ích cho cuộc sống của mọi người.'],
    ['テストの{仕事|しごと}をしたいです。{間違|まちが}いを{見|み}つけるのが{好|す}きだからです。', 'Tôi muốn làm công việc kiểm thử vì tôi thích tìm ra lỗi.'],
  ], 'Động từ thể từ điển có thể bổ nghĩa cho 仕事. Chốt lý do bằng からです, với tính từ な dùng だからです.', ['仕事（しごと）', '役に立つ（やくにたつ）', '間違い（まちがい）'], ['Nêu loại công việc muốn làm.', 'Thêm lý do phù hợp với công việc.']],
  ['internship-plan', 'N4', ['{実習|じっしゅう}では、{何|なに}を{学|まな}びたいですか。', 'Bạn muốn học điều gì trong kỳ thực tập?'], [
    ['チームでプログラムを{作|つく}る{方法|ほうほう}を{学|まな}びたいです。{先輩|せんぱい}の{話|はなし}をよく{聞|き}くつもりです。', 'Tôi muốn học cách xây dựng chương trình theo nhóm. Tôi định lắng nghe kỹ những gì người đi trước nói.'],
    ['テストのやり{方|かた}を{学|まな}びたいです。{分|わ}からないことがあれば{質問|しつもん}します。', 'Tôi muốn học cách kiểm thử. Nếu có điều chưa hiểu, tôi sẽ đặt câu hỏi.'],
  ], '～を学びたいです nêu mục tiêu học. ～があれば là mệnh đề điều kiện để nêu cách xử lý.', ['実習（じっしゅう）', '方法（ほうほう）', '質問（しつもん）'], ['Nêu kỹ năng hoặc kiến thức sẽ học trong kỳ thực tập.', 'Giữ sắc thái mong muốn hoặc dự định.']],
  ['learning-experience', 'N4', ['チームで{何|なに}かを{作|つく}ったことがありますか。', 'Bạn đã từng làm một sản phẩm theo nhóm chưa?'], [
    ['はい、{授業|じゅぎょう}で{友達|ともだち}とウェブサイトを{作|つく}ったことがあります。{私|わたし}はページの{一部|いちぶ}を{作|つく}りました。', 'Có, tôi từng làm trang web với bạn trong một môn học. Tôi phụ trách làm một phần của trang.'],
    ['いいえ、まだありません。でも、{来学期|らいがっき}はチームでアプリを{作|つく}る{予定|よてい}です。', 'Chưa, tôi chưa từng. Nhưng học kỳ tới tôi dự kiến làm ứng dụng theo nhóm.'],
  ], 'Dùng たことがあります khi đã từng làm. Nếu chưa từng, có thể nói まだありません và bổ sung dự định.', ['授業（じゅぎょう）', '一部（いちぶ）', '来学期（らいがっき）'], ['Trả lời rõ đã từng hoặc chưa từng.', 'Nếu kể kinh nghiệm, nêu việc đã làm hoặc vai trò của mình.']],
  ['academic-difficulty', 'N4', ['{日本語|にほんご}を{勉強|べんきょう}するとき、{何|なに}がいちばん{難|むずか}しいですか。', 'Khi học tiếng Nhật, điều gì khó nhất với bạn?'], [
    ['{漢字|かんじ}の{読|よ}み{方|かた}がいちばん{難|むずか}しいです。{短|みじか}い{文|ぶん}を{毎日|まいにち}{読|よ}むようにしています。', 'Cách đọc kanji là phần khó nhất. Tôi cố đọc câu ngắn mỗi ngày.'],
    ['{速|はや}い{会話|かいわ}を{聞|き}き{取|と}るのが{難|むずか}しいです。{同|おな}じ{音声|おんせい}を{何度|なんど}も{聞|き}いています。', 'Tôi thấy khó nghe ra lời trong các đoạn hội thoại nhanh. Tôi nghe lại cùng một đoạn âm thanh nhiều lần.'],
  ], 'Đặt kỹ năng khó trước が難しいです. Dùng động từ thể từ điển + の để biến một hành động thành đối tượng được đánh giá.', ['漢字（かんじ）', '会話（かいわ）', '聞き取る（ききとる）'], ['Nêu một khó khăn cụ thể.', 'Nếu mô tả cách luyện, chọn hoạt động phù hợp với khó khăn.']],
  ['workday-late', 'N4', ['{会社|かいしゃ}に{遅|おく}れるかもしれないとき、どうしますか。', 'Khi có thể đến công ty muộn, bạn sẽ làm gì?'], [
    ['すぐ{会社|かいしゃ}に{電話|でんわ}します。{理由|りゆう}と{着|つ}く{時間|じかん}を{伝|つた}えます。', 'Tôi sẽ gọi ngay cho công ty. Tôi sẽ báo lý do và giờ đến.'],
    ['チームの{先輩|せんぱい}にメッセージを{送|おく}ります。{時間|じかん}がまだ{分|わ}からなければ、あとでもう{一度|いちど}{連絡|れんらく}します。', 'Tôi sẽ gửi tin nhắn cho người hướng dẫn trong nhóm. Nếu vẫn chưa biết giờ đến, tôi sẽ liên lạc lại sau.'],
  ], 'Dùng ～とき nêu hoàn cảnh. ～なければ nêu điều kiện phủ định nếu cần thêm bước xử lý.', ['連絡する（れんらくする）', '理由（りゆう）', '伝える（つたえる）'], ['Nêu sẽ thông báo cho ai và bằng cách nào.', 'Nhắc đến lý do, giờ đến hoặc kế hoạch cập nhật.']],
  ['help-with-work', 'N4', ['{実習|じっしゅう}で{仕事|しごと}が{分|わ}からなかったら、どうしますか。', 'Nếu không hiểu công việc trong kỳ thực tập, bạn sẽ làm gì?'], [
    ['まず{説明|せつめい}のメモを{読|よ}みます。それでも{分|わ}からなかったら、{先輩|せんぱい}に{聞|き}きます。', 'Trước hết tôi đọc ghi chú giải thích. Nếu vẫn chưa hiểu, tôi sẽ hỏi người hướng dẫn.'],
    ['{何|なに}が{分|わ}からないか{書|か}いてから、チームの{人|ひと}に{質問|しつもん}します。', 'Tôi sẽ ghi ra chỗ chưa hiểu rồi hỏi một người trong nhóm.'],
  ], '～なかったら tạo giả định phủ định. ～てから cho biết làm xong bước đầu rồi thực hiện bước sau.', ['説明（せつめい）', '質問する（しつもんする）', 'まず'], ['Nêu ít nhất một cách xử lý khi chưa hiểu việc.', 'Giữ thứ tự hợp lý nếu có nhiều bước.']],
  ['study-improvement', 'N4', ['{最近|さいきん}、{日本語|にほんご}で{何|なに}ができるようになりましたか。', 'Gần đây bạn đã làm được việc gì bằng tiếng Nhật?'], [
    ['{短|みじか}いメールが{読|よ}めるようになりました。まだ{難|むずか}しい{漢字|かんじ}は{辞書|じしょ}で{調|しら}べます。', 'Tôi đã đọc được email ngắn. Tôi vẫn tra những chữ kanji khó trong từ điển.'],
    ['{自分|じぶん}の{仕事|しごと}について{簡単|かんたん}に{話|はな}せるようになりました。', 'Tôi đã có thể nói đơn giản về công việc của mình.'],
  ], 'Thể khả năng + ようになりました diễn tả một khả năng mới hình thành. 読む → 読める và 話す → 話せる.', ['読める（よめる）', '話せる（はなせる）', '辞書（じしょ）'], ['Nêu kỹ năng mới đạt được gần đây.', 'Dùng thể khả năng kèm dấu hiệu thay đổi hoặc diễn đạt tương đương.']],
  ['personal-study-plan', 'N4', ['{試験|しけん}のために、{毎日|まいにち}{何|なに}をするようにしていますか。', 'Bạn đang cố làm việc gì hằng ngày để chuẩn bị cho kỳ thi?'], [
    ['{毎日|まいにち}、{新|あたら}しい{言葉|ことば}を{五|いつ}つ{覚|おぼ}えるようにしています。{寝|ね}る{前|まえ}に{復習|ふくしゅう}します。', 'Mỗi ngày tôi cố học năm từ mới. Tôi ôn lại trước khi đi ngủ.'],
    ['{朝|あさ}、{日本語|にほんご}の{短|みじか}い{文章|ぶんしょう}を{一|ひと}つ{読|よ}むようにしています。', 'Buổi sáng tôi cố đọc một đoạn ngắn bằng tiếng Nhật.'],
  ], 'Thể từ điển + ようにしています nêu một nỗ lực đang duy trì. ～のために chỉ mục đích.', ['試験（しけん）', '覚える（おぼえる）', '復習（ふくしゅう）'], ['Nêu một việc làm thường xuyên để ôn thi.', 'Thời gian hoặc lượng học có thể thay đổi theo thực tế.']],
  ['study-advice', 'N4', ['{日本語|にほんご}を{始|はじ}めた{友達|ともだち}に、どんなアドバイスをしますか。', 'Bạn sẽ khuyên gì một người bạn mới bắt đầu học tiếng Nhật?'], [
    ['{毎日|まいにち}{少|すこ}しずつ{勉強|べんきょう}したほうがいいです。{最初|さいしょ}はひらがなを{覚|おぼ}えるといいです。', 'Bạn nên học từng chút một mỗi ngày. Ban đầu nên học thuộc hiragana.'],
    ['{短|みじか}い{音声|おんせい}を{聞|き}いて、{声|こえ}に{出|だ}して{練習|れんしゅう}するといいです。', 'Bạn nên nghe một đoạn âm thanh ngắn rồi luyện thành tiếng.'],
  ], 'Thể た + ほうがいいです hoặc thể từ điển + といいです đều có thể đưa lời khuyên phù hợp.', ['少しずつ（すこしずつ）', '声に出す（こえにだす）', '練習（れんしゅう）'], ['Nêu một lời khuyên có thể áp dụng.', 'Giữ sắc thái khuyên nhẹ nhàng.']],
  ['practice-change', 'N4', ['{会議|かいぎ}の{前|まえ}に、{何|なに}をしておきますか。', 'Bạn sẽ chuẩn bị việc gì trước buổi họp?'], [
    ['{資料|しりょう}を{読|よ}んで、{質問|しつもん}をノートに{書|か}いておきます。', 'Tôi sẽ đọc tài liệu rồi ghi sẵn câu hỏi vào vở.'],
    ['パソコンを{使|つか}うので、{会議室|かいぎしつ}で{一度|いちど}{動|うご}くか{確認|かくにん}しておきます。', 'Vì sẽ dùng máy tính, tôi sẽ kiểm tra trước một lần ở phòng họp xem máy có hoạt động không.'],
  ], 'Thể て + おきます nói về làm trước để sẵn sàng. Dùng ～か trong câu ở mẫu 確認する để diễn đạt điều cần kiểm tra.', ['資料（しりょう）', '質問（しつもん）', '確認する（かくにんする）'], ['Nêu rõ một việc có thể chuẩn bị trước cuộc họp.', 'Diễn đạt được ý chuẩn bị sẵn.']],
  ['asking-colleague', 'N4', ['{先輩|せんぱい}にレポートを{見|み}てほしいです。{何|なん}と{言|い}いますか。', 'Bạn muốn nhờ người hướng dẫn xem báo cáo. Bạn sẽ nói gì?'], [
    ['すみません。このレポートを{見|み}てもらえませんか。', 'Xin phép, anh/chị có thể xem giúp em bản báo cáo này được không?'],
    ['お{時間|じかん}があれば、レポートを{確認|かくにん}していただけませんか。', 'Nếu anh/chị có thời gian, anh/chị có thể xem giúp em bản báo cáo được không?'],
  ], 'てもらえませんか là cách nhờ lịch sự. ていただけませんか lịch sự hơn trong lời nhờ người đi trước.', ['レポート', '確認（かくにん）', 'すみません'], ['Nêu rõ đối tượng nhờ xem là báo cáo.', 'Dùng lời nhờ lịch sự với người đi trước.']],
  ['small-mistake', 'N4', ['{勉強|べんきょう}や{実習|じっしゅう}で{失敗|しっぱい}したことがありますか。その{後|あと}、どうしましたか。', 'Bạn đã từng mắc lỗi khi học hoặc thực tập chưa? Sau đó bạn đã xử lý thế nào?'], [
    ['{宿題|しゅくだい}を{出|だ}す{日|ひ}を{忘|わす}れてしまいました。その{後|あと}、{予定|よてい}をカレンダーに{書|か}くようにしました。', 'Tôi lỡ quên ngày nộp bài tập. Sau đó tôi tập thói quen ghi các mốc dự kiến vào lịch cá nhân.'],
    ['メールに{資料|しりょう}を{付|つ}け{忘|わす}れました。すぐ{謝|あやま}って、{資料|しりょう}を{送|おく}り{直|なお}しました。', 'Tôi quên đính kèm tài liệu vào email. Tôi xin lỗi ngay rồi gửi lại tài liệu.'],
  ], 'てしまいました diễn đạt việc lỡ làm. その後 hoặc thể て nêu bước xử lý sau đó.', ['失敗（しっぱい）', '忘れる（わすれる）', '送り直す（おくりなおす）'], ['Nêu lỗi cụ thể hoặc nói chưa từng gặp và cách sẽ xử lý.', 'Nêu hành động sửa lỗi hoặc ngăn lỗi lặp lại.']],
  ['collaboration-opinion', 'N4', ['チームで{働|はたら}くとき、{何|なに}が{大切|たいせつ}だと{思|おも}いますか。', 'Theo bạn, khi làm việc nhóm, điều gì quan trọng?'], [
    ['{分|わ}からないことを{早|はや}めに{聞|き}くことが{大切|たいせつ}だと{思|おも}います。みんなで{問題|もんだい}を{考|かんが}えられるからです。', 'Tôi nghĩ hỏi sớm những điều chưa hiểu là quan trọng, vì cả nhóm có thể cùng xem xét vấn đề.'],
    ['{自分|じぶん}の{仕事|しごと}がどこまで{終|お}わったか{伝|つた}えることが{大切|たいせつ}だと{思|おも}います。', 'Tôi nghĩ điều quan trọng là báo cho nhóm biết công việc của mình đã tiến đến đâu.'],
  ], 'Động từ thể từ điển + こと có thể làm chủ ngữ. Danh từ hoặc tính từ な làm vị ngữ ở hiện tại khẳng định cần だ trước と思います.', ['大切（たいせつ）', '問題（もんだい）', '伝える（つたえる）'], ['Nêu một việc cụ thể quan trọng khi làm nhóm.', 'Dùng と思います hoặc cách diễn đạt quan điểm tương đương.']],
]

export const writings: Writing[] = prompts.map(([slug, level, [jp, vi], samples, grammar, keywords, checklist]) => ({
  id: 'w-' + slug,
  level,
  prompt: example(jp, vi),
  samples: samples.map(([sampleJp, sampleVi]) => example(sampleJp, sampleVi)),
  grammar,
  keywords,
  checklist,
}))
