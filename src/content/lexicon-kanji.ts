import type { Kanji, Level } from './types'

// Stroke counts checked against Kanji alive, CC BY 4.0.
// https://github.com/kanjialive/kanji-data-media/blob/master/language-data/ka_data.csv
// Radicals follow Unicode Unihan 17.0 kRSUnicode, written with familiar Japanese forms.
// https://www.unicode.org/reports/tr38/#kRSUnicode

function characters(level: Level, text: string): Kanji[] {
  return text.trim().split('\n').map((line) => {
    const [jp, hanViet, vi, on, kun, count, radical, mnemonic, ...compoundParts] = line.split(/\|(?![^{}]*\})/)
    const compounds = []
    for (let index = 0; index < compoundParts.length; index += 3) {
      compounds.push({ jp: compoundParts[index], reading: compoundParts[index + 1], vi: compoundParts[index + 2] })
    }
    return { id: 'k-' + jp.codePointAt(0)!.toString(16), level, jp, vi, hanViet, on, kun, strokes: Number(count), radical, mnemonic, compounds }
  })
}

export const kanji: Kanji[] = [
  ...characters('N5', `
一|Nhất|một|イチ・イツ|ひと・ひとつ|1|一|Một nét ngang là số một.|{一月|いちがつ}|いちがつ|tháng Một|{一人|ひとり}|ひとり|một người
二|Nhị|hai|ニ|ふた・ふたつ|2|二|Hai nét ngang, nét dưới dài hơn.|{二月|にがつ}|にがつ|tháng Hai|{二人|ふたり}|ふたり|hai người
三|Tam|ba|サン|み・みっつ|3|一|Đếm ba nét ngang để nhận ra số ba.|{三月|さんがつ}|さんがつ|tháng Ba|{三|みっ}つ|みっつ|ba cái
四|Tứ|bốn|シ|よ・よん・よっつ|5|囗|Khung ngoài có bốn cạnh, gợi số bốn.|{四月|しがつ}|しがつ|tháng Tư|{四人|よにん}|よにん|bốn người
五|Ngũ|năm|ゴ|いつ・いつつ|4|二|Liên tưởng đến số năm ở giữa bảng số từ một đến chín.|{五月|ごがつ}|ごがつ|tháng Năm|{五|いつ}つ|いつつ|năm cái
六|Lục|sáu|ロク|む・むっつ|4|八|Hình dung hai nét bên dưới là chân bàn số sáu.|{六月|ろくがつ}|ろくがつ|tháng Sáu|{六|むっ}つ|むっつ|sáu cái
七|Thất|bảy|シチ|なな・ななつ・なの|2|一|Ghi nhớ nét gập của số bảy khác nét dọc của 十.|{七月|しちがつ}|しちがつ|tháng Bảy|{七日|なのか}|なのか|ngày mùng bảy
八|Bát|tám|ハチ|や・やっつ・よう|2|八|Hai nét tách ra như hai nửa của hình số tám mở rộng.|{八月|はちがつ}|はちがつ|tháng Tám|{八日|ようか}|ようか|ngày mùng tám
九|Cửu|chín|キュウ・ク|ここの・ここのつ|2|乙|Nét móc vươn lên gợi chiếc đuôi của số chín.|{九月|くがつ}|くがつ|tháng Chín|{九|ここの}つ|ここのつ|chín cái
十|Thập|mười|ジュウ・ジッ|とお・と|2|十|Hai nét cắt nhau như đánh dấu mốc mười.|{十時|じゅうじ}|じゅうじ|mười giờ|{十日|とおか}|とおか|ngày mùng mười
百|Bách|trăm|ヒャク|—|6|白|Bảng giá ghi 100 yên bằng 百円.|{百円|ひゃくえん}|ひゃくえん|một trăm yên|{三百|さんびゃく}|さんびゃく|ba trăm
千|Thiên|nghìn|セン|ち|3|十|Thêm nét trên 十 để nhớ bậc lớn hơn là 千.|{千円|せんえん}|せんえん|một nghìn yên|{三千|さんぜん}|さんぜん|ba nghìn
万|Vạn|mười nghìn|マン・バン|—|3|一|Nhớ đơn vị đếm bằng tờ 一万円 có giá trị mười nghìn yên.|{一万円|いちまんえん}|いちまんえん|mười nghìn yên|{万年筆|まんねんひつ}|まんねんひつ|bút máy
円|Viên|yên, tròn|エン|まるい|4|冂|Hình dung một đồng yên nằm trong khung cửa.|{円|まる}い|まるい|tròn|{五百円|ごひゃくえん}|ごひゃくえん|năm trăm yên
日|Nhật|mặt trời, ngày|ニチ・ジツ|ひ・か|4|日|Hình mặt trời được vẽ vuông với một nét ngang ở giữa.|{日本|にほん}|にほん|Nhật Bản|{休日|きゅうじつ}|きゅうじつ|ngày nghỉ
月|Nguyệt|mặt trăng, tháng|ゲツ・ガツ|つき|4|月|Nét cong bên trái gợi vầng trăng khuyết.|{月曜日|げつようび}|げつようび|thứ Hai|{今月|こんげつ}|こんげつ|tháng này
火|Hỏa|lửa|カ|ひ・ほ|4|火|Hai nét nhỏ bên trên gợi tia lửa.|{火曜日|かようび}|かようび|thứ Ba|{火事|かじ}|かじ|hỏa hoạn
水|Thủy|nước|スイ|みず|4|水|Dòng nước chính ở giữa tách ra thành các nhánh nhỏ.|{水曜日|すいようび}|すいようび|thứ Tư|{水道|すいどう}|すいどう|hệ thống nước máy
木|Mộc|cây, gỗ|モク・ボク|き・こ|4|木|Nét dọc làm thân cây, còn hai nét chéo làm cành.|{木曜日|もくようび}|もくようび|thứ Năm|{木|き}の{下|した}|きのした|dưới gốc cây
金|Kim|vàng, tiền|キン・コン|かね・かな|8|金|Liên tưởng đến vàng được cất dưới mái nhà.|{金曜日|きんようび}|きんようび|thứ Sáu|お{金|かね}|おかね|tiền
土|Thổ|đất|ド・ト|つち|3|土|Nét ngang dài phía dưới gợi mặt đất.|{土曜日|どようび}|どようび|thứ Bảy|{土|つち}の{上|うえ}|つちのうえ|trên mặt đất
年|Niên|năm|ネン|とし|6|干|Ghi nhớ chữ này ở cuối các mốc năm như 二〇二六年.|{来年|らいねん}|らいねん|năm sau|{今年|ことし}|ことし|năm nay
時|Thời|giờ, lúc|ジ|とき|10|日|Bên trái là 日 để gợi ngày giờ, cả chữ có trong 時計.|{時間|じかん}|じかん|thời gian|{時計|とけい}|とけい|đồng hồ
分|Phân|phút, phần, hiểu|ブン・フン・ブ|わかる・わける|4|刀|刀 là dao dùng để chia một vật thành nhiều phần.|{五分|ごふん}|ごふん|năm phút|{分|わ}かる|わかる|hiểu
半|Bán|một nửa|ハン|なかば|5|十|Nét dọc ở giữa gợi đường chia đôi.|{半分|はんぶん}|はんぶん|một nửa|{九時半|くじはん}|くじはん|chín giờ rưỡi
今|Kim|bây giờ, hiện tại|コン・キン|いま|4|人|Gắn chữ này với câu 今、何時ですか khi hỏi giờ hiện tại.|{今週|こんしゅう}|こんしゅう|tuần này|{今日|きょう}|きょう|hôm nay
毎|Mỗi|mỗi, hằng|マイ|—|6|毋|Mỗi lần gặp 毎, nhìn chữ phía sau để biết chu kỳ lặp lại.|{毎日|まいにち}|まいにち|hằng ngày|{毎朝|まいあさ}|まいあさ|mỗi sáng
週|Chu|tuần|シュウ|—|11|辵|辶 gợi đường một vòng qua bảy ngày trong tuần.|{来週|らいしゅう}|らいしゅう|tuần sau|{毎週|まいしゅう}|まいしゅう|mỗi tuần
午|Ngọ|buổi trưa|ゴ|—|4|十|Buổi trưa là mốc giữa 午前 và 午後.|{午前|ごぜん}|ごぜん|buổi sáng|{午後|ごご}|ごご|buổi chiều
前|Tiền|trước|ゼン|まえ|9|刀|Bạn đứng trước cửa là ドアの前.|{名前|なまえ}|なまえ|tên|{午前|ごぜん}|ごぜん|trước buổi trưa
後|Hậu|sau|ゴ・コウ|あと・うしろ・のち|9|彳|彳 gợi bước chân của người đi sau.|{午後|ごご}|ごご|buổi chiều|{後|うし}ろ|うしろ|phía sau
間|Gian|khoảng, giữa|カン・ケン|あいだ・ま|12|門|Ánh sáng 日 lọt qua khoảng giữa cửa 門.|{時間|じかん}|じかん|thời gian|{間|ま}に{合|あ}う|まにあう|kịp giờ
人|Nhân|người|ジン・ニン|ひと|2|人|Hai nét dựa nhau như hai chân một người.|{日本人|にほんじん}|にほんじん|người Nhật|{外国人|がいこくじん}|がいこくじん|người nước ngoài
男|Nam|nam giới|ダン・ナン|おとこ|7|田|Hình dung người dùng sức 力 làm việc trên ruộng 田.|{男|おとこ}の{人|ひと}|おとこのひと|người đàn ông|{男子|だんし}|だんし|nam sinh, nam giới
女|Nữ|nữ giới|ジョ・ニョ・ニョウ|おんな・め|3|女|Nhớ nét đan chéo của 女 khi gặp từ 女の人.|{女|おんな}の{人|ひと}|おんなのひと|người phụ nữ|{女子|じょし}|じょし|nữ sinh, nữ giới
子|Tử|con, trẻ nhỏ|シ・ス|こ|3|子|Hình dung em bé dang tay ngang.|{子供|こども}|こども|trẻ em|{男|おとこ}の{子|こ}|おとこのこ|bé trai
父|Phụ|bố|フ|ちち|4|父|Nhớ chữ 父 qua dịp 父の日.|{父|ちち}の{日|ひ}|ちちのひ|Ngày của Cha|お{父|とう}さん|おとうさん|bố
母|Mẫu|mẹ|ボ|はは|5|毋|Nhớ chữ 母 qua dịp 母の日.|{母|はは}の{日|ひ}|ははのひ|Ngày của Mẹ|お{母|かあ}さん|おかあさん|mẹ
友|Hữu|bạn|ユウ|とも|4|又|Tưởng tượng hai bàn tay đưa ra giúp đỡ nhau.|{友達|ともだち}|ともだち|bạn bè|{友人|ゆうじん}|ゆうじん|người bạn
先|Tiên|trước, đi trước|セン|さき|6|儿|Liên tưởng đến người thầy đi trước dẫn đường.|{先生|せんせい}|せんせい|thầy cô|{先週|せんしゅう}|せんしゅう|tuần trước
生|Sinh|sống, sinh ra, thô|セイ・ショウ|いきる・うまれる・なま|5|生|Hình dung chồi mới mọc lên khỏi mặt đất.|{学生|がくせい}|がくせい|học sinh, sinh viên|{生|う}まれる|うまれる|sinh ra
学|Học|học, việc học|ガク|まなぶ|8|子|Hình dung đứa trẻ 子 ngồi học dưới mái trường.|{学生|がくせい}|がくせい|học sinh, sinh viên|{学校|がっこう}|がっこう|trường học
校|Hiệu|trường học|コウ|—|10|木|Hình dung học sinh gặp nhau ở cạnh cây 木 trong sân trường.|{学校|がっこう}|がっこう|trường học|{高校|こうこう}|こうこう|trường trung học phổ thông
本|Bản|sách, gốc|ホン|もと|5|木|Nét ngang ở sát gốc cây 木 đánh dấu phần gốc.|{本屋|ほんや}|ほんや|hiệu sách|{日本|にほん}|にほん|Nhật Bản
名|Danh|tên|メイ・ミョウ|な|6|口|Hình dung dùng miệng 口 gọi tên bạn vào buổi tối 夕.|{名前|なまえ}|なまえ|tên|{有名|ゆうめい}|ゆうめい|nổi tiếng
語|Ngữ|ngôn ngữ, kể|ゴ|かたる|14|言|言 gợi lời nói trong các từ chỉ ngôn ngữ.|{日本語|にほんご}|にほんご|tiếng Nhật|{単語|たんご}|たんご|từ vựng
国|Quốc|nước, quốc gia|コク|くに|8|囗|Khung bên ngoài gợi biên giới của một nước.|{外国|がいこく}|がいこく|nước ngoài|{中国|ちゅうごく}|ちゅうごく|Trung Quốc
山|Sơn|núi|サン|やま|3|山|Ba nét đứng trông như ba đỉnh núi.|{富士山|ふじさん}|ふじさん|núi Phú Sĩ|{山|やま}の{上|うえ}|やまのうえ|trên núi
川|Xuyên|sông|セン|かわ|3|川|Ba nét dọc gợi ba dòng nước chảy song song.|{川|かわ}の{水|みず}|かわのみず|nước sông|{川|かわ}の{近|ちか}く|かわのちかく|gần sông
田|Điền|ruộng lúa|デン|た|5|田|Ô lớn chia thành bốn thửa ruộng nhỏ.|{田|た}んぼ|たんぼ|ruộng lúa|{水田|すいでん}|すいでん|ruộng nước
空|Không|bầu trời, trống|クウ|そら・あく・から|8|穴|Hình dung bầu trời nhìn qua một khoảng trống.|{空港|くうこう}|くうこう|sân bay|{青空|あおぞら}|あおぞら|bầu trời xanh
雨|Vũ|mưa|ウ|あめ・あま|8|雨|Bốn chấm nhỏ như bốn giọt mưa dưới mây.|{大雨|おおあめ}|おおあめ|mưa lớn|{雨|あめ}の{日|ひ}|あめのひ|ngày mưa
天|Thiên|trời|テン|あめ・あま|4|大|Nét ngang nằm trên đầu người 大 gợi bầu trời phía trên.|{天気|てんき}|てんき|thời tiết|{天国|てんごく}|てんごく|thiên đường
気|Khí|khí, tinh thần|キ・ケ|—|6|气|Nhớ 気 khi hỏi sức khỏe với 元気ですか.|{元気|げんき}|げんき|khỏe mạnh, đầy sức sống|{天気|てんき}|てんき|thời tiết
電|Điện|điện|デン|—|13|雨|Phần trên là 雨, gợi tia chớp trong cơn mưa.|{電車|でんしゃ}|でんしゃ|tàu điện|{電話|でんわ}|でんわ|điện thoại
車|Xa|xe|シャ|くるま|7|車|Nét dọc giữa có thể gợi trục xe.|{電車|でんしゃ}|でんしゃ|tàu điện|{自転車|じてんしゃ}|じてんしゃ|xe đạp
駅|Dịch|ga, nhà ga|エキ|—|14|馬|馬 gợi điểm dừng chân trên một tuyến đường.|{駅前|えきまえ}|えきまえ|trước ga|{東京駅|とうきょうえき}|とうきょうえき|ga Tokyo
道|Đạo|đường, lối|ドウ・トウ|みち|12|辵|辶 gợi chuyển động dọc theo một con đường.|{道|みち}を{聞|き}く|みちをきく|hỏi đường|{水道|すいどう}|すいどう|hệ thống nước máy
東|Đông|phía đông|トウ|ひがし|8|木|Liên tưởng mặt trời 日 ló lên phía sau cây vào buổi sáng.|{東京|とうきょう}|とうきょう|Tokyo|{東口|ひがしぐち}|ひがしぐち|cửa phía đông
西|Tây|phía tây|セイ・サイ|にし|6|襾|Nhớ chữ này trên biển 西口 ở ga.|{西口|にしぐち}|にしぐち|cửa phía tây|{西日本|にしにほん}|にしにほん|miền tây Nhật Bản
南|Nam|phía nam|ナン・ナ|みなみ|9|十|Gắn hình chữ với biển chỉ lối 南口.|{南口|みなみぐち}|みなみぐち|cửa phía nam|{南|みなみ}の{町|まち}|みなみのまち|thị trấn ở phía nam
北|Bắc|phía bắc|ホク|きた|5|匕|Hai phần trông như hai người quay lưng, nhắc đến hướng bắc.|{北口|きたぐち}|きたぐち|cửa phía bắc|{北海道|ほっかいどう}|ほっかいどう|Hokkaido
上|Thượng|trên, lên|ジョウ|うえ・あがる・のぼる|3|一|Dấu ngắn nằm bên trên đường ngang làm mốc.|{上手|じょうず}|じょうず|giỏi, khéo|{机|つくえ}の{上|うえ}|つくえのうえ|trên bàn
下|Hạ|dưới, xuống|カ・ゲ|した・さがる・くだる|3|一|Dấu ngắn nằm bên dưới đường ngang làm mốc.|{下手|へた}|へた|kém, vụng|{地下鉄|ちかてつ}|ちかてつ|tàu điện ngầm
中|Trung|giữa, trong|チュウ・ジュウ|なか|4|丨|Nét dọc xuyên qua chính giữa khung.|{中学校|ちゅうがっこう}|ちゅうがっこう|trường trung học cơ sở|{家|いえ}の{中|なか}|いえのなか|trong nhà
外|Ngoại|ngoài|ガイ・ゲ|そと・はずす|5|夕|Nhìn chữ 外 trong cấu trúc 家の外 để nhớ vị trí bên ngoài.|{外国|がいこく}|がいこく|nước ngoài|{外|そと}へ{出|で}る|そとへでる|đi ra ngoài
左|Tả|bên trái|サ|ひだり|5|工|左 có 工 ở dưới, đọc ひだり khi chỉ hướng.|{左手|ひだりて}|ひだりて|tay trái|{左|ひだり}に{曲|ま}がる|ひだりにまがる|rẽ trái
右|Hữu|bên phải|ウ・ユウ|みぎ|5|口|右 có 口 ở dưới, đọc みぎ khi chỉ hướng.|{右手|みぎて}|みぎて|tay phải|{右|みぎ}に{曲|ま}がる|みぎにまがる|rẽ phải
大|Đại|lớn|ダイ・タイ|おおきい|3|大|Người dang rộng hai tay để diễn tả một vật lớn.|{大学|だいがく}|だいがく|đại học|{大|おお}きい|おおきい|to, lớn
小|Tiểu|nhỏ|ショウ|ちいさい・こ・お|3|小|Hai nét nhỏ ở hai bên một nét dọc ở giữa.|{小学校|しょうがっこう}|しょうがっこう|trường tiểu học|{小|ちい}さい|ちいさい|nhỏ
高|Cao|cao, đắt|コウ|たかい|10|高|Hình dung một tòa tháp cao có nhiều tầng.|{高校|こうこう}|こうこう|trường trung học phổ thông|{高|たか}い|たかい|cao, đắt
安|An|rẻ, yên tâm|アン|やすい|6|宀|Hình dung ở dưới mái nhà thì cảm thấy an tâm.|{安|やす}い|やすい|rẻ|{安心|あんしん}|あんしん|yên tâm
長|Trường, Trưởng|dài, người đứng đầu|チョウ|ながい|8|長|Nét kéo dài phía dưới gợi chiều dài.|{長|なが}い|ながい|dài|{社長|しゃちょう}|しゃちょう|giám đốc
新|Tân|mới|シン|あたらしい・あらた|13|斤|Hình dung dùng rìu 斤 chẻ gỗ để làm đồ mới.|{新聞|しんぶん}|しんぶん|báo|{新|あたら}しい|あたらしい|mới
古|Cổ|cũ, xưa|コ|ふるい|5|口|Nhớ 古 qua những câu chuyện cũ được kể bằng miệng 口.|{古|ふる}い|ふるい|cũ|{中古|ちゅうこ}|ちゅうこ|đã qua sử dụng
白|Bạch|trắng|ハク・ビャク|しろ・しろい|5|白|Hình dung một tờ giấy trắng có ô chữ 白 ở giữa.|{白|しろ}い|しろい|trắng|{白|しろ}い{紙|かみ}|しろいかみ|giấy trắng
赤|Xích|đỏ|セキ・シャク|あか・あかい|7|赤|Liên tưởng màu đỏ của đèn giao thông khi cần dừng.|{赤|あか}い|あかい|đỏ|{赤|あか}ちゃん|あかちゃん|em bé
青|Thanh|xanh lam, xanh|セイ・ショウ|あお・あおい|8|青|Ghi nhớ 青 qua bầu trời xanh 青空.|{青|あお}い|あおい|xanh lam|{青空|あおぞら}|あおぞら|trời xanh
見|Kiến|nhìn, xem|ケン|みる・みえる・みせる|7|見|目 là mắt được đặt trên hai chân đang đứng nhìn.|{見|み}る|みる|xem, nhìn|{見|み}せる|みせる|cho xem
聞|Văn|nghe, hỏi|ブン・モン|きく・きこえる|14|耳|耳 là tai đang lắng nghe qua cửa 門.|{新聞|しんぶん}|しんぶん|báo|{聞|き}く|きく|nghe, hỏi
読|Độc|đọc|ドク・トク・トウ|よむ|14|言|言 gợi chữ và lời trong hoạt động đọc.|{読|よ}む|よむ|đọc|{読書|どくしょ}|どくしょ|việc đọc sách
書|Thư|viết|ショ|かく|10|曰|Hình dung một bàn tay đưa bút để viết lên trang giấy.|{書|か}く|かく|viết|{辞書|じしょ}|じしょ|từ điển
話|Thoại|nói, câu chuyện|ワ|はなす・はなし|13|言|言 là lời nói, 舌 là lưỡi giúp phát âm.|{電話|でんわ}|でんわ|điện thoại|{話|はな}す|はなす|nói, trò chuyện
言|Ngôn|nói, lời|ゲン・ゴン|いう・こと|7|言|Các nét phía trên 口 gợi lời phát ra từ miệng.|{言葉|ことば}|ことば|từ, lời nói|{言|い}う|いう|nói
行|Hành|đi, thực hiện|コウ・ギョウ・アン|いく・ゆく・おこなう|6|行|Hình dung người đang đi qua ngã đường.|{銀行|ぎんこう}|ぎんこう|ngân hàng|{行|い}く|いく|đi
来|Lai|đến, sắp tới|ライ|くる|7|木|Nhớ 来 bằng tuần sắp đến 来週.|{来|く}る|くる|đến|{来週|らいしゅう}|らいしゅう|tuần sau
帰|Quy|trở về|キ|かえる・かえす|10|巾|Liên tưởng đến bước chân dừng lại trước cửa nhà khi trở về.|{帰|かえ}る|かえる|trở về|{帰|かえ}り{道|みち}|かえりみち|đường về
食|Thực|ăn, đồ ăn|ショク・ジキ|たべる・くう|9|食|Hình dung một chiếc lồng bàn đậy đồ ăn.|{食|た}べる|たべる|ăn|{食堂|しょくどう}|しょくどう|nhà ăn
飲|Ẩm|uống|イン|のむ|12|食|Bên trái gợi đồ ăn, bên phải gợi miệng mở để uống.|{飲|の}む|のむ|uống|{飲|の}み{物|もの}|のみもの|đồ uống
買|Mãi|mua|バイ|かう|12|貝|貝 gợi tiền để trả khi mua đồ.|{買|か}う|かう|mua|{買|か}い{物|もの}|かいもの|việc mua sắm
入|Nhập|vào, bỏ vào|ニュウ|はいる・いれる|2|入|Hai nét chụm lại như lối vào hẹp.|{入口|いりぐち}|いりぐち|lối vào|{入|はい}る|はいる|đi vào
出|Xuất|ra, đưa ra|シュツ・スイ|でる・だす|5|凵|Hình dung vật nhô lên khỏi khung để đi ra.|{出口|でぐち}|でぐち|lối ra|{出|で}る|でる|đi ra
休|Hưu|nghỉ|キュウ|やすむ|6|人|Người 亻 tựa vào cây 木 để nghỉ.|{休日|きゅうじつ}|きゅうじつ|ngày nghỉ|{休|やす}む|やすむ|nghỉ
会|Hội|gặp, hội họp|カイ・エ|あう|6|人|Tưởng tượng nhiều người gặp nhau dưới một mái nhà.|{会社|かいしゃ}|かいしゃ|công ty|{会|あ}う|あう|gặp
社|Xã|công ty, hội, đền|シャ|やしろ|7|示|Ghi nhớ hai chữ 会 và 社 đi cùng nhau trong 会社.|{会社|かいしゃ}|かいしゃ|công ty|{社長|しゃちょう}|しゃちょう|giám đốc
店|Điếm|cửa hàng|テン|みせ|8|广|Mái che 广 gợi nơi bày hàng để bán.|{店員|てんいん}|てんいん|nhân viên cửa hàng|{店|みせ}の{前|まえ}|みせのまえ|trước cửa hàng
花|Hoa|hoa|カ|はな|7|艸|艹 gợi cây cỏ có thể nở hoa.|{花見|はなみ}|はなみ|ngắm hoa anh đào|{花屋|はなや}|はなや|cửa hàng hoa
何|Hà|gì, mấy, bao nhiêu|カ|なに・なん|7|人|Hình dung một người 亻 đang hỏi một câu với 何.|{何時|なんじ}|なんじ|mấy giờ|{何人|なんにん}|なんにん|bao nhiêu người
口|Khẩu|miệng, cửa|コウ・ク|くち|3|口|Khung nhỏ khép kín trông như miệng người.|{出口|でぐち}|でぐち|lối ra|{入口|いりぐち}|いりぐち|lối vào
目|Mục|mắt|モク・ボク|め・ま|5|目|Hai nét trong khung gợi phần trong của con mắt.|{目|め}の{前|まえ}|めのまえ|ngay trước mắt|{一日目|いちにちめ}|いちにちめ|ngày thứ nhất
耳|Nhĩ|tai|ジ|みみ|6|耳|Hình dung vành tai ở cạnh nét dọc bên phải.|{右耳|みぎみみ}|みぎみみ|tai phải|{耳|みみ}が{痛|いた}い|みみがいたい|đau tai
手|Thủ|tay|シュ|て・た|4|手|Các nét ngang gợi những ngón tay.|{手紙|てがみ}|てがみ|thư tay|{上手|じょうず}|じょうず|giỏi, khéo
足|Túc|chân, đủ|ソク|あし・たりる・たす|7|足|Nhớ nét cuối mở rộng như một bước chân.|{足|た}りる|たりる|đủ|{足|あし}が{痛|いた}い|あしがいたい|đau chân
立|Lập|đứng, dựng|リツ・リュウ|たつ・たてる|5|立|Hình dung một người đứng vững trên nét ngang cuối.|{立|た}つ|たつ|đứng|{国立|こくりつ}|こくりつ|quốc lập
`),
  ...characters('N4', `
作|Tác|làm, tạo|サク・サ|つくる|7|人|Người 亻 tự tay làm ra một vật.|{作|つく}る|つくる|làm, tạo|{作文|さくぶん}|さくぶん|bài văn
使|Sử|dùng, sai phái|シ|つかう|8|人|Hình dung người 亻 đang dùng một dụng cụ.|{使|つか}う|つかう|dùng|{使|つか}い{方|かた}|つかいかた|cách dùng
送|Tống|gửi, tiễn|ソウ|おくる|9|辵|辶 gợi hành trình của thư được gửi đi.|{送|おく}る|おくる|gửi, tiễn|{送料|そうりょう}|そうりょう|phí gửi hàng
持|Trì|cầm, mang, có|ジ|もつ|9|手|扌 là bàn tay dùng để cầm một vật.|{持|も}つ|もつ|cầm, mang|{気持|きも}ち|きもち|cảm giác, tâm trạng
待|Đãi|đợi|タイ|まつ|9|彳|So với chữ 持, bên trái của 待 là 彳, gợi người dừng bước để đợi.|{待|ま}つ|まつ|đợi|{待|ま}ち{合|あ}わせ|まちあわせ|cuộc hẹn gặp
転|Chuyển|xoay, chuyển, ngã|テン|ころぶ・ころがる|11|車|車 gợi bánh xe xoay khi di chuyển.|{自転車|じてんしゃ}|じてんしゃ|xe đạp|{運転|うんてん}|うんてん|lái xe
運|Vận|vận chuyển, vận động|ウン|はこぶ|12|辵|辶 gợi đường vận chuyển đồ vật từ nơi này sang nơi khác.|{運動|うんどう}|うんどう|vận động|{運|はこ}ぶ|はこぶ|chuyên chở
動|Động|chuyển động|ドウ|うごく・うごかす|11|力|Cần dùng sức 力 để di chuyển vật nặng 重.|{動|うご}く|うごく|chuyển động|{動物|どうぶつ}|どうぶつ|động vật
働|Động|làm việc|ドウ|はたらく|13|人|Người 亻 hoạt động 動 để làm việc.|{働|はたら}く|はたらく|làm việc|{労働|ろうどう}|ろうどう|lao động
仕|Sĩ|phụng sự, làm việc|シ・ジ|つかえる|5|人|Nhớ 仕 trong từ 仕事 dùng để nói về công việc.|{仕事|しごと}|しごと|công việc|{仕方|しかた}|しかた|cách làm
事|Sự|việc, sự việc|ジ・ズ|こと|8|亅|Các từ 仕事 và 食事 đều chỉ một việc cụ thể.|{仕事|しごと}|しごと|công việc|{食事|しょくじ}|しょくじ|bữa ăn, việc ăn uống
始|Thủy|bắt đầu|シ|はじまる・はじめる|8|女|Gắn 始 với thời điểm bắt đầu tiết học.|{始|はじ}まる|はじまる|bắt đầu, tự động từ|{始|はじ}める|はじめる|bắt đầu, tha động từ
終|Chung|kết thúc|シュウ|おわる・おえる|11|糸|Tưởng tượng đi đến đầu cuối của sợi chỉ 糸.|{終|お}わる|おわる|kết thúc|{終点|しゅうてん}|しゅうてん|điểm cuối tuyến
勉|Miễn|gắng sức, học hành|ベン|—|10|力|力 gợi sức lực cần bỏ ra để học.|{勉強|べんきょう}|べんきょう|việc học|{勉強|べんきょう}する|べんきょうする|học
強|Cường|mạnh|キョウ・ゴウ|つよい・つよまる|11|弓|弓 là cây cung cần lực mạnh để kéo.|{強|つよ}い|つよい|mạnh|{勉強|べんきょう}|べんきょう|việc học
教|Giáo|dạy, chỉ bảo|キョウ|おしえる・おそわる|11|攴|Ghi nhớ 教 qua việc thầy cô dạy trong 教室.|{教|おし}える|おしえる|dạy, chỉ|{教室|きょうしつ}|きょうしつ|phòng học
習|Tập|luyện tập, học|シュウ|ならう|11|羽|Hình dung chim non dùng đôi cánh 羽 tập bay.|{習|なら}う|ならう|học từ thầy, cô|{練習|れんしゅう}|れんしゅう|luyện tập
考|Khảo|suy nghĩ, cân nhắc|コウ|かんがえる|6|老|Trước khi trả lời câu hỏi, nhớ 考える là suy nghĩ.|{考|かんが}える|かんがえる|suy nghĩ|{考|かんが}え{方|かた}|かんがえかた|cách suy nghĩ
思|Tư|nghĩ, cảm thấy|シ|おもう|9|心|心 ở dưới gợi suy nghĩ và cảm xúc trong lòng.|{思|おも}う|おもう|nghĩ, cảm thấy|{思|おも}い{出|で}|おもいで|kỷ niệm
意|Ý|ý nghĩ, ý định|イ|—|13|心|心 là lòng, gợi ý nghĩ được giữ trong lòng.|{意味|いみ}|いみ|ý nghĩa|{意見|いけん}|いけん|ý kiến
味|Vị|vị, ý nghĩa|ミ|あじ・あじわう|8|口|口 gợi việc dùng miệng để nếm vị.|{味|あじ}|あじ|vị|{意味|いみ}|いみ|ý nghĩa
問|Vấn|hỏi, câu hỏi|モン|とう・とい|11|口|Miệng 口 trong cửa 門 đang hỏi ai ở ngoài.|{問題|もんだい}|もんだい|vấn đề, bài tập|{質問|しつもん}|しつもん|câu hỏi
答|Đáp|trả lời|トウ|こたえる・こたえ|12|竹|Hình dung câu trả lời khớp 合 với câu hỏi.|{答|こた}える|こたえる|trả lời|{答|こた}え|こたえ|đáp án
住|Trụ|sống, cư trú|ジュウ|すむ・すまう|7|人|Người 亻 gắn bó với nơi mình sinh sống.|{住|す}む|すむ|sống, cư trú|{住所|じゅうしょ}|じゅうしょ|địa chỉ
所|Sở|nơi, chỗ|ショ|ところ|8|戸|戸 là cánh cửa, gợi vị trí của một nơi.|{住所|じゅうしょ}|じゅうしょ|địa chỉ|{台所|だいどころ}|だいどころ|nhà bếp
場|Trường|nơi, địa điểm|ジョウ|ば|12|土|土 gợi một khu đất dùng cho một hoạt động.|{場所|ばしょ}|ばしょ|địa điểm|{工場|こうじょう}|こうじょう|nhà máy
室|Thất|phòng|シツ|むろ|9|宀|宀 là mái nhà che các căn phòng bên dưới.|{教室|きょうしつ}|きょうしつ|phòng học|{会議室|かいぎしつ}|かいぎしつ|phòng họp
院|Viện|viện, cơ sở|イン|—|10|阜|Nhớ 院 qua nơi quen thuộc nhất là 病院.|{病院|びょういん}|びょういん|bệnh viện|{入院|にゅういん}|にゅういん|nhập viện
病|Bệnh|bệnh, ốm|ビョウ・ヘイ|やむ・やまい|10|疒|疒 gợi người bị ốm nằm nghỉ.|{病気|びょうき}|びょうき|bệnh, bị ốm|{病院|びょういん}|びょういん|bệnh viện
薬|Dược|thuốc|ヤク|くすり|16|艸|艹 gợi các loài cây có thể dùng làm thuốc.|{薬|くすり}を{飲|の}む|くすりをのむ|uống thuốc|{薬屋|くすりや}|くすりや|hiệu thuốc
体|Thể|cơ thể|タイ・テイ|からだ|7|人|Người 亻 và 本 gợi cơ thể là nền tảng của con người.|{体|からだ}|からだ|cơ thể|{体温|たいおん}|たいおん|thân nhiệt
近|Cận|gần|キン|ちかい|7|辵|辶 gợi đi một đoạn đường ngắn thì đến nơi gần.|{近|ちか}い|ちかい|gần|{近所|きんじょ}|きんじょ|khu lân cận
遠|Viễn|xa|エン・オン|とおい|13|辵|So với 近, 遠 gợi phải đi quãng đường dài hơn.|{遠|とお}い|とおい|xa|{遠足|えんそく}|えんそく|chuyến đi tham quan
早|Tảo|sớm|ソウ・サッ|はやい・はやまる|6|日|Mặt trời 日 vừa mọc gợi giờ sớm.|{早|はや}い|はやい|sớm|{早起|はやお}き|はやおき|dậy sớm
旅|Lữ|chuyến đi|リョ|たび|10|方|Hình dung chọn một phương hướng 方 rồi lên đường.|{旅行|りょこう}|りょこう|du lịch|{旅館|りょかん}|りょかん|nhà trọ kiểu Nhật
用|Dụng|việc, mục đích, dùng|ヨウ|もちいる|5|用|Ghi nhớ 用事 là việc cần làm và 用意 là chuẩn bị.|{用事|ようじ}|ようじ|việc cần làm|{用意|ようい}|ようい|sự chuẩn bị
`),
]
