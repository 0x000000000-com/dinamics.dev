/* What the chat bots say. Every entry is [zh, en, ms, th], same order as the website's words. */
export const LANGS = ['zh', 'en', 'ms', 'th'];
const IX = { zh: 0, en: 1, ms: 2, th: 3 };

export const WEEK = {
  zh: ['周一', '周二', '周三', '周四', '周五', '周六', '周日'],
  en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  ms: ['Isn', 'Sel', 'Rab', 'Kha', 'Jum', 'Sab', 'Ahd'],
  th: ['จ.', 'อ.', 'พ.', 'พฤ.', 'ศ.', 'ส.', 'อา.'],
};
export const MONTH = {
  zh: null,
  en: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
  ms: ['Jan', 'Feb', 'Mac', 'Apr', 'Mei', 'Jun', 'Jul', 'Ogo', 'Sep', 'Okt', 'Nov', 'Dis'],
  th: ['ม.ค.', 'ก.พ.', 'มี.ค.', 'เม.ย.', 'พ.ค.', 'มิ.ย.', 'ก.ค.', 'ส.ค.', 'ก.ย.', 'ต.ค.', 'พ.ย.', 'ธ.ค.'],
};
export const LANG_NAME = { zh: '中文', en: 'English', ms: 'Melayu', th: 'ไทย' };

export const W = {
  /* first contact */
  hello: ['你好，这里是 MaiRor（不用等）。曼谷要排队的名店，我们的排队员替你排，快轮到了才叫你出门。',
    "Hi, this is MaiRor. At Bangkok's places with a standing queue, our queuer lines up for you and tells you when to set off.",
    'Hai, ini MaiRor. Di restoran Bangkok yang sentiasa ada barisan, wakil kami beratur untuk anda dan beritahu bila perlu bertolak.',
    'สวัสดี นี่คือ MaiRor (ไม่รอ) ร้านดังในกรุงเทพฯ ที่ต้องต่อคิว ทีมงานของเราต่อคิวแทนคุณ ใกล้ถึงคิวแล้วค่อยออกเดินทาง'],
  how: ['发一句话就能订，例如：', 'Book with one message, for example:', 'Tempah dengan satu mesej, contohnya:', 'พิมพ์ข้อความเดียวก็จองได้ เช่น'],
  example: ['明天晚上7点半 Thipsamai 4位', 'Thipsamai tomorrow 7:30pm for 4', 'Thipsamai esok 7.30 malam 4 orang', 'ทิพย์สมัย พรุ่งนี้ ทุ่มครึ่ง 4 คน'],
  or_tap: ['也可以点下面的按钮，一步一步来。', 'Or tap a button below and go step by step.', 'Atau tekan butang di bawah, langkah demi langkah.', 'หรือแตะปุ่มด้านล่าง ทำทีละขั้น'],
  b_shops: ['看能订的店', 'Places to book', 'Restoran dibuka', 'ร้านที่จองได้'],
  b_my: ['我的订单', 'My bookings', 'Tempahan saya', 'การจองของฉัน'],
  b_lang: ['Language 语言', 'Language 语言', 'Bahasa / Language', 'ภาษา / Language'],
  lang_set: ['好的，接下来用中文。', 'OK, English from now on.', 'Baik, Bahasa Melayu mulai sekarang.', 'ได้เลย ต่อจากนี้ใช้ภาษาไทย'],
  lang_pick: ['选一种语言：', 'Choose a language:', 'Pilih bahasa:', 'เลือกภาษา'],
  not_get: ['这句我没看懂。', "I didn't catch that.", 'Maaf, saya kurang faham.', 'ขออภัย ไม่เข้าใจข้อความนี้'],
  err: ['出了点问题，请过一会儿再试。', 'Something went wrong. Please try again in a moment.', 'Ada masalah. Sila cuba sebentar lagi.', 'เกิดข้อผิดพลาด โปรดลองใหม่อีกครั้ง'],

  /* shops */
  shops_t: ['现在能订的店：', 'You can book these now:', 'Boleh ditempah sekarang:', 'ร้านที่จองได้ตอนนี้'],
  shops_none: ['现在还没有开放代排的店。开放以后，在这里就能订。', 'No restaurant is open for queueing yet. Once one opens, you can book it here.',
    'Belum ada restoran yang dibuka untuk beratur. Bila dibuka, anda boleh tempah di sini.', 'ยังไม่มีร้านที่เปิดให้ต่อคิวแทน เมื่อเปิดแล้วจองที่นี่ได้เลย'],
  more: ['更多', 'More', 'Lagi', 'เพิ่มเติม'],
  pick_one: ['选一家', 'Choose one', 'Pilih satu', 'เลือกร้าน'],
  which: ['你说的是哪一家？', 'Which one do you mean?', 'Yang mana satu?', 'หมายถึงร้านไหน'],
  not_found: ['没找到这家店。下面这些现在能订：', 'I could not find that restaurant. These can be booked now:', 'Restoran itu tidak dijumpai. Yang ini boleh ditempah sekarang:', 'ไม่พบร้านนี้ ร้านที่จองได้ตอนนี้'],
  which_shop: ['想去哪一家？', 'Which restaurant?', 'Restoran mana?', 'อยากไปร้านไหน'],
  not_open: ['{n} 还没开放代排。我们在实地核对它怎么发号、要排多久，开放了就能在这里订。', '{n} is not open for queueing yet. We are checking on site how its queue works.',
    '{n} belum dibuka untuk beratur. Kami sedang menyemak cara barisannya di lokasi.', '{n} ยังไม่เปิดให้ต่อคิวแทน เรากำลังตรวจสอบระบบคิวของร้านที่หน้าร้าน'],
  paused: ['{n} 这几天暂停代排。', '{n} has paused queueing for now.', '{n} menghentikan perkhidmatan beratur buat sementara.', '{n} หยุดรับต่อคิวชั่วคราว'],
  refuse: ['{n} 店方公开表示过不欢迎雇人排队，这家我们不接。', '{n} has said publicly that it does not welcome paid queuers, so we do not queue there.',
    '{n} telah menyatakan secara terbuka bahawa ia tidak mengalu-alukan orang upahan beratur, jadi kami tidak beratur di sana.', '{n} แจ้งต่อสาธารณะว่าไม่ต้อนรับการจ้างต่อคิว เราจึงไม่รับร้านนี้'],
  card_price: ['代排一桌 {p}', 'Queueing: {p} per table', 'Beratur: {p} semeja', 'ค่าต่อคิว {p} ต่อโต๊ะ'],
  card_night: ['深夜时段另加 {p}', 'Late-night slots +{p}', 'Slot lewat malam +{p}', 'รอบดึก +{p}'],
  card_meal: ['餐费到店付给店家。', 'You pay the restaurant for the meal.', 'Bayaran makan dibuat di restoran.', 'ค่าอาหารชำระที่ร้าน'],
  card_queue: ['常年排队（{s}）', 'Regularly has a queue ({s})', 'Sentiasa ada barisan ({s})', 'มีคิวเป็นประจำ ({s})'],
  card_station: ['离 {st} {m}', '{m} from {st}', '{m} dari {st}', 'ห่าง {st} {m}'],
  halal_self: ['清真 · 未认证，请向店家确认', 'Halal · not certified. Please confirm with the restaurant.', 'Halal · tiada sijil. Sila sahkan dengan restoran.', 'ฮาลาล · ยังไม่รับรอง โปรดสอบถามร้าน'],
  halal_ok: ['清真 · CICOT 认证', 'Halal · CICOT certified', 'Halal · disahkan CICOT', 'ฮาลาล · รับรองโดย สกอท.'],
  all_present: ['这家要全员到齐才入座，我们会提早叫你。', 'This place seats you only when everyone has arrived, so we will call you earlier.',
    'Restoran ini hanya memberi tempat duduk apabila semua sudah tiba, jadi kami akan panggil anda lebih awal.', 'ร้านนี้ให้เข้าโต๊ะเมื่อมาครบทุกคน เราจะเรียกคุณเร็วขึ้น'],
  b_book: ['订这家', 'Book here', 'Tempah di sini', 'จองร้านนี้'],
  b_page: ['看店页', 'Restaurant page', 'Halaman restoran', 'หน้าร้าน'],
  b_map: ['Google 地图：照片、评价', 'Google Maps: photos, reviews', 'Google Maps: foto, ulasan', 'Google Maps: รูป รีวิว'],
  b_route: ['怎么去（Google 地图）', 'Directions (Google Maps)', 'Arah (Google Maps)', 'เส้นทาง (Google Maps)'],
  b_other: ['换一家', 'Another place', 'Restoran lain', 'ร้านอื่น'],

  /* booking, one question at a time (same five steps as the website) */
  step: ['第 {n} 步，共 5 步', 'Step {n} of 5', 'Langkah {n} daripada 5', 'ขั้นที่ {n} จาก 5'],
  q_day: ['哪天吃？', 'Which day?', 'Hari apa?', 'วันไหน'],
  q_time: ['想几点吃？', 'What time to eat?', 'Pukul berapa?', 'กี่โมง'],
  q_party: ['几位？', 'How many people?', 'Berapa orang?', 'กี่ท่าน'],
  q_party_max: ['这家一桌最多 {n} 位。', 'This restaurant seats up to {n} at one table.', 'Restoran ini menerima sehingga {n} orang semeja.', 'ร้านนี้รับได้สูงสุด {n} ท่านต่อโต๊ะ'],
  q_name: ['订位写什么名字？交接时排队员会叫这个名字。', 'What name for the booking? The queuer will ask for it at the handover.',
    'Nama untuk tempahan? Wakil akan memanggil nama ini semasa serah giliran.', 'จองในชื่ออะไร ทีมงานจะเรียกชื่อนี้ตอนส่งคิว'],
  q_name_type: ['直接打字发名字也行。', 'Or just type a name.', 'Atau taip nama.', 'หรือพิมพ์ชื่อมาเลย'],
  b_use_name: ['用「{n}」', 'Use "{n}"', 'Guna "{n}"', 'ใช้ชื่อ "{n}"'],
  q_check: ['看一眼，没问题就付款：', 'Check, then pay:', 'Semak, kemudian bayar:', 'ตรวจดู แล้วชำระเงิน'],
  got: ['已选：{x}', 'So far: {x}', 'Dipilih: {x}', 'เลือกแล้ว: {x}'],
  ppl: ['{n} 位', '{n} people', '{n} orang', '{n} ท่าน'],
  ppl1: ['{n} 位', '1 person', '{n} orang', '{n} ท่าน'],
  night_tag: ['夜间 +{p}', 'night +{p}', 'malam +{p}', 'ดึก +{p}'],
  today: ['今天', 'Today', 'Hari ini', 'วันนี้'],
  tomorrow: ['明天', 'Tomorrow', 'Esok', 'พรุ่งนี้'],
  l_shop: ['店', 'Restaurant', 'Restoran', 'ร้าน'],
  l_when: ['时间', 'When', 'Bila', 'เวลา'],
  l_party: ['人数', 'People', 'Orang', 'จำนวน'],
  l_name: ['名字', 'Name', 'Nama', 'ชื่อ'],
  l_fee: ['代排服务费', 'Queueing fee', 'Caj beratur', 'ค่าบริการต่อคิว'],
  l_night: ['夜间加收', 'Night surcharge', 'Caj malam', 'ค่าบริการช่วงกลางคืน'],
  l_coupon: ['九折券', '10% voucher', 'Baucar 10%', 'คูปองส่วนลด 10%'],
  l_total: ['合计', 'Total', 'Jumlah', 'รวม'],
  q_start: ['排队员 {t} 开始排。', 'Your queuer starts at {t}.', 'Wakil mula beratur pada {t}.', 'ทีมงานเริ่มต่อคิว {t}'],
  coupon_used: ['你的九折券已经用上了。', 'Your 10% voucher is applied.', 'Baucar 10% anda telah digunakan.', 'ใช้คูปองส่วนลด 10% ให้แล้ว'],
  b_pay: ['去付款 {p}', 'Pay {p}', 'Bayar {p}', 'ชำระ {p}'],
  b_change: ['改一下', 'Change something', 'Tukar', 'แก้ไข'],
  b_stop: ['不订了', 'Stop', 'Tidak jadi', 'ไม่จองแล้ว'],
  change_what: ['改哪一项？', 'What would you like to change?', 'Apa yang hendak ditukar?', 'แก้ไขข้อไหน'],
  b_c_day: ['日子', 'Day', 'Hari', 'วัน'],
  b_c_time: ['时间', 'Time', 'Masa', 'เวลา'],
  b_c_party: ['人数', 'People', 'Orang', 'จำนวน'],
  b_c_name: ['名字', 'Name', 'Nama', 'ชื่อ'],
  b_c_shop: ['换一家', 'Restaurant', 'Restoran', 'ร้าน'],
  stopped: ['好的，没订。想订的时候再发一句话就行。', 'OK, nothing booked. Send a message whenever you want to book.', 'Baik, tiada tempahan. Hantar mesej bila-bila masa untuk tempah.', 'ได้เลย ยังไม่ได้จอง อยากจองเมื่อไหร่ส่งข้อความมาได้เลย'],

  /* why a choice does not work */
  w_closed_day: ['那天这家不排。', 'We do not queue there that day.', 'Kami tidak beratur di sana pada hari itu.', 'วันนั้นร้านนี้ไม่รับต่อคิว'],
  w_too_far: ['最多能订 {n} 天以内的。', 'You can book up to {n} days ahead.', 'Boleh tempah sehingga {n} hari lebih awal.', 'จองล่วงหน้าได้ไม่เกิน {n} วัน'],
  w_past: ['那天已经过了。', 'That day has passed.', 'Hari itu sudah berlalu.', 'วันนั้นผ่านไปแล้ว'],
  w_too_soon: ['{t} 来不及排了：要在开排前 {h} 小时下单。', '{t} is too soon: we need {h} hours before the queue starts.', '{t} terlalu awal: kami perlukan {h} jam sebelum barisan bermula.', '{t} ไม่ทันแล้ว ต้องจองก่อนเริ่มต่อคิว {h} ชั่วโมง'],
  w_full: ['{t} 已经满了。', '{t} is full.', '{t} sudah penuh.', '{t} เต็มแล้ว'],
  w_no_slot: ['这家没有 {t} 这个时段。', 'There is no {t} slot here.', 'Tiada slot {t} di sini.', 'ร้านนี้ไม่มีรอบ {t}'],
  w_day_full: ['那天已经订满了。', 'That day is fully booked.', 'Hari itu sudah penuh.', 'วันนั้นเต็มแล้ว'],
  w_party: ['这家一桌最多 {n} 位。', 'This restaurant seats up to {n} at one table.', 'Restoran ini menerima sehingga {n} orang semeja.', 'ร้านนี้รับได้สูงสุด {n} ท่านต่อโต๊ะ'],
  w_no_days: ['接下来 {n} 天都订满了，过几天再来看看。', 'The next {n} days are fully booked. Please check again in a few days.', '{n} hari akan datang sudah penuh. Sila semak semula dalam beberapa hari.', '{n} วันข้างหน้าเต็มหมดแล้ว ลองกลับมาดูใหม่ในอีกไม่กี่วัน'],
  w_holds: ['你有 {n} 张还没付款的单。先付款，或等它们过期再订。', 'Unpaid bookings waiting: {n}. Pay one, or let it lapse, then book again.',
    'Anda ada {n} tempahan belum dibayar. Bayar dahulu, atau tunggu ia tamat, kemudian tempah semula.', 'คุณมีการจองที่ยังไม่ชำระ {n} รายการ ชำระก่อน หรือรอให้หมดเวลาแล้วจองใหม่'],
  pick_day: ['选一天：', 'Pick a day:', 'Pilih hari:', 'เลือกวัน'],
  pick_time: ['选一个时间：', 'Pick a time:', 'Pilih masa:', 'เลือกเวลา'],

  /* payment */
  held: ['位子先留到 {t}，付了款才算订好。', 'Your slot is held until {t}. It is booked once you pay.', 'Slot anda ditahan hingga {t}. Tempahan siap selepas bayaran.', 'ล็อกรอบไว้ถึง {t} ชำระแล้วจึงจองสำเร็จ'],
  b_card: ['刷卡付款 {p}', 'Pay by card {p}', 'Bayar kad {p}', 'ชำระด้วยบัตร {p}'],
  b_transfer: ['转账付款', 'Pay by transfer', 'Pindahan bank', 'โอนชำระ'],
  or_transfer: ['也可以转账付款：', 'Or pay by bank transfer:', 'Atau bayar melalui pindahan bank:', 'หรือโอนชำระ'],
  transfer_t: ['转账付款 {p}：', 'Pay {p} by transfer:', 'Bayar {p} melalui pindahan:', 'โอนชำระ {p}'],
  transfer_wait: ['收到转账后我们会确认，确认了这里会告诉你。', 'We confirm once the transfer arrives, and tell you here.', 'Kami sahkan sebaik sahaja pindahan diterima, dan beritahu anda di sini.', 'เมื่อได้รับเงินโอนแล้ว เราจะยืนยันและแจ้งที่นี่'],
  transfer_none: ['转账方式我们会在这里发给你。', 'We will send you the transfer details here.', 'Kami akan hantar butiran pindahan di sini.', 'เราจะส่งรายละเอียดการโอนให้ที่นี่'],
  order_page: ['订单页（进度、照片都在这里，链接要留好）：', 'Your booking page (progress and photos; keep this link):', 'Halaman tempahan (kemajuan dan foto; simpan pautan ini):', 'หน้าการจอง (ความคืบหน้าและรูป เก็บลิงก์นี้ไว้)'],
  b_order: ['看订单', 'View booking', 'Lihat tempahan', 'ดูการจอง'],

  /* my bookings */
  my_none: ['你在这里还没有订单。', 'No bookings here yet.', 'Belum ada tempahan di sini.', 'ยังไม่มีการจองที่นี่'],
  my_t: ['你的订单：', 'Your bookings:', 'Tempahan anda:', 'การจองของคุณ'],
  b_cancel: ['取消订单', 'Cancel booking', 'Batalkan tempahan', 'ยกเลิกการจอง'],
  cancel_ask: ['现在取消，退 {p}。确定吗？', 'Cancel now and get {p} back?', 'Batal sekarang, {p} dipulangkan. Pasti?', 'ยกเลิกตอนนี้ได้คืน {p} ยืนยันไหม'],
  cancel_ask0: ['现在取消不退款。确定吗？', 'Cancelling now gives no refund. Are you sure?', 'Batal sekarang tiada bayaran balik. Pasti?', 'ยกเลิกตอนนี้ไม่ได้เงินคืน ยืนยันไหม'],
  cancel_ask_unpaid: ['取消这张还没付款的单？', 'Cancel this unpaid booking?', 'Batalkan tempahan yang belum dibayar ini?', 'ยกเลิกการจองที่ยังไม่ชำระนี้ไหม'],
  b_cancel_yes: ['确认取消', 'Confirm cancellation', 'Sahkan pembatalan', 'ยืนยันการยกเลิก'],
  b_keep: ['不取消', 'Keep it', 'Kekalkan', 'ไม่ยกเลิก'],
  kept: ['好的，订单还在。', 'OK, your booking stays.', 'Baik, tempahan anda kekal.', 'ได้เลย การจองยังอยู่'],
  cant_cancel: ['这张单现在不能取消了。', 'This booking can no longer be cancelled.', 'Tempahan ini tidak boleh dibatalkan lagi.', 'การจองนี้ยกเลิกไม่ได้แล้ว'],

  /* order status, as on the booking page */
  st_hold: ['等你付款', 'Waiting for payment', 'Menunggu bayaran', 'รอชำระเงิน'],
  st_paid: ['已付款，正在安排排队员', 'Paid, assigning your queuer', 'Dibayar, wakil sedang diatur', 'ชำระแล้ว กำลังจัดทีมงาน'],
  st_assigned: ['排队员安排好了', 'Your queuer is set', 'Wakil anda telah ditetapkan', 'จัดทีมงานแล้ว'],
  st_accepted: ['排队员安排好了', 'Your queuer is set', 'Wakil anda telah ditetapkan', 'จัดทีมงานแล้ว'],
  st_queuing: ['正在排', 'In the queue', 'Sedang beratur', 'กำลังต่อคิว'],
  st_ready: ['现在出发', 'Leave now', 'Bertolak sekarang', 'ออกเดินทางได้เลย'],
  st_seated: ['入座了', 'Seated', 'Sudah duduk', 'ได้โต๊ะแล้ว'],
  st_failed: ['没排到，已退款', 'Not secured, refunded', 'Tidak berjaya, dipulangkan', 'ต่อคิวไม่สำเร็จ คืนเงินแล้ว'],
  st_late: ['号已经过了', 'Your number has passed', 'Nombor anda sudah berlalu', 'เลยคิวไปแล้ว'],
  st_cancelled: ['已取消', 'Cancelled', 'Dibatalkan', 'ยกเลิกแล้ว'],
  st_expired: ['没付款，位子已经放掉', 'Not paid, slot released', 'Tidak dibayar, slot dilepaskan', 'ไม่ได้ชำระ รอบถูกปล่อย'],

  /* linking a booking made on the website */
  linked: ['好了，这张订单的进度会发到这里。', 'Done. Updates for this booking will come here.', 'Siap. Kemas kini tempahan ini akan dihantar ke sini.', 'เรียบร้อย ความคืบหน้าของการจองนี้จะส่งมาที่นี่'],
  link_bad: ['这个链接用不了。请回到订单页，再点一次「在聊天里收进度」。', 'This link does not work. Please go back to your booking page and tap the chat button again.',
    'Pautan ini tidak berfungsi. Sila kembali ke halaman tempahan dan tekan butang sembang sekali lagi.', 'ลิงก์นี้ใช้ไม่ได้ โปรดกลับไปที่หน้าการจองแล้วแตะปุ่มแชทอีกครั้ง'],

  /* updates on the day (also the text the WeChat desk copies) */
  n_confirmed: ['✅ 付款收到了，订好了。\n{when}\n排队员会在 {t} 开始排，到时这里会告诉你。', '✅ Payment received. You are booked.\n{when}\nYour queuer starts at {t}; we will update you here.',
    '✅ Bayaran diterima. Tempahan anda siap.\n{when}\nWakil mula beratur pada {t}; kemas kini akan dihantar di sini.', '✅ ได้รับเงินแล้ว จองสำเร็จ\n{when}\nทีมงานจะเริ่มต่อคิว {t} มีอะไรจะแจ้งที่นี่'],
  n_assigned: ['排队员 {name} 负责你这一单，{t} 到店开始排。', 'Your queuer {name} will be at the restaurant at {t} to start queueing.', 'Wakil anda {name} akan tiba di restoran pada {t} untuk mula beratur.', 'ทีมงาน {name} รับงานนี้ จะถึงร้านเวลา {t} เพื่อเริ่มต่อคิว'],
  n_arrived: ['{name} 到店开始排了。', '{name} is at the restaurant and in the queue.', '{name} sudah tiba di restoran dan mula beratur.', '{name} ถึงร้านและเริ่มต่อคิวแล้ว'],
  n_ahead: ['前面还有 {n} 桌，预计 {t} 轮到你。', '{n} tables ahead. Your turn at about {t}.', '{n} meja di hadapan. Giliran anda sekitar {t}.', 'เหลืออีก {n} โต๊ะ ถึงคิวประมาณ {t}'],
  n_progress: ['进度更新：', 'Update:', 'Kemas kini:', 'อัปเดต'],
  n_come_now: ['🔔 快轮到了，现在出发吧！\n排队员穿着 MaiRor 的衣服，在 {shop} 门口等你。', '🔔 Nearly your turn. Please leave now.\nYour queuer is at the door of {shop} in a MaiRor shirt.',
    '🔔 Hampir giliran anda. Sila bertolak sekarang.\nWakil anda menunggu di pintu {shop} dengan baju MaiRor.', '🔔 ใกล้ถึงคิวแล้ว ออกเดินทางได้เลย\nทีมงานใส่เสื้อ MaiRor รออยู่หน้าร้าน {shop}'],
  n_seated: ['🎉 入座了，祝你吃得开心。', '🎉 You are seated. Enjoy your meal.', '🎉 Anda sudah duduk. Selamat menjamu selera.', '🎉 ได้โต๊ะแล้ว ขอให้อร่อยกับมื้อนี้'],
  n_late: ['号已经过了：你到的时候超过了 15 分钟，店家没再留位。按规则这一单不退款。', 'Your number has passed: you arrived more than 15 minutes late. Under the rules this booking is not refunded.',
    'Nombor anda sudah berlalu: anda tiba lewat lebih 15 minit. Mengikut peraturan, tempahan ini tidak dipulangkan.', 'เลยคิวไปแล้ว คุณมาช้ากว่า 15 นาที ตามกติการายการนี้ไม่คืนเงิน'],
  n_failed: ['很抱歉，这次没排到{why}。', 'Sorry, we could not get the table{why}.', 'Maaf, kami tidak berjaya dapatkan meja{why}.', 'ขออภัย ครั้งนี้ต่อคิวไม่สำเร็จ{why}'],
  n_refund_card: ['已全额退款 {p}，原路退回。', 'Fully refunded: {p}, back to your card.', 'Bayaran balik penuh: {p}, ke kad anda.', 'คืนเงินเต็มจำนวน {p} กลับเข้าบัตร'],
  n_refund_due: ['全额 {p} 会转账退给你。', 'The full {p} will be transferred back to you.', '{p} penuh akan dipindahkan semula kepada anda.', 'จะโอนคืนเต็มจำนวน {p}'],
  n_coupon: ['送你一张九折券 {c}，{d} 前用一次。', 'Here is a 10% voucher, {c}, valid once until {d}.', 'Ini baucar 10%, {c}, sah sekali hingga {d}.', 'มอบคูปองส่วนลด 10% {c} ใช้ได้ 1 ครั้งถึง {d}'],
  n_cancelled: ['订单 {c} 已取消。', 'Booking {c} is cancelled.', 'Tempahan {c} dibatalkan.', 'ยกเลิกการจอง {c} แล้ว'],
  n_no_room: ['付款到的时候位子已经被订走了，所以这单取消了。', 'The slot was taken before your payment arrived, so this booking was cancelled.', 'Slot telah diambil sebelum bayaran anda tiba, jadi tempahan ini dibatalkan.', 'รอบนี้ถูกจองไปก่อนที่เงินของคุณจะเข้า การจองนี้จึงถูกยกเลิก'],
  n_rate: ['昨天在 {shop} 吃得怎么样？点一下打个分：', 'How was {shop} yesterday? Tap to rate:', 'Bagaimana {shop} semalam? Tekan untuk menilai:', 'เมื่อวานที่ {shop} เป็นอย่างไรบ้าง แตะเพื่อให้คะแนน'],
  n_dish: ['也欢迎传 1–2 张菜的照片，审核通过送你一张九折券。', 'You are also welcome to send 1–2 photos of your dishes. Once approved, you get a 10% voucher.',
    'Anda juga boleh hantar 1–2 foto hidangan. Selepas diluluskan, anda dapat baucar 10%.', 'ส่งรูปอาหาร 1–2 รูปได้ด้วยนะ ผ่านการตรวจแล้วรับคูปองส่วนลด 10%'],
  b_dish: ['传菜照', 'Send dish photos', 'Hantar foto hidangan', 'ส่งรูปอาหาร'],
  /* 2026-12-16: one place suggested after the rating; never says why */
  n_rec: ['下次想吃别的，也可以看看这家：', 'Next time, you might also like this one:', 'Lain kali, mungkin anda suka yang ini juga:', 'ครั้งหน้าลองร้านนี้ดูไหม'],
  n_dish_ok: ['谢谢你的菜照，已经放上店页了。送你一张九折券 {c}，{d} 前用一次。', 'Thank you for the dish photo. It is now on the restaurant page. Here is a 10% voucher, {c}, valid once until {d}.',
    'Terima kasih atas foto hidangan. Ia kini di halaman restoran. Ini baucar 10%, {c}, sah sekali hingga {d}.', 'ขอบคุณสำหรับรูปอาหาร ขึ้นหน้าร้านแล้ว มอบคูปองส่วนลด 10% {c} ใช้ได้ 1 ครั้งถึง {d}'],
  rated: ['谢谢，记下了。', 'Thank you. Noted.', 'Terima kasih. Direkodkan.', 'ขอบคุณ บันทึกแล้ว'],
  why_shop_closed: ['（店临时没开）', ' (the restaurant was closed)', ' (restoran ditutup)', ' (ร้านปิดชั่วคราว)'],
  why_sold_out: ['（店家今天卖完了）', ' (the restaurant sold out)', ' (restoran sudah habis jual)', ' (ร้านขายหมดแล้ว)'],
  why_shop_limit: ['（店家限号，排不上）', ' (the restaurant stopped giving numbers)', ' (restoran berhenti memberi nombor)', ' (ร้านหยุดแจกคิว)'],
  why_shop_refused: ['（店家不让代排）', ' (the restaurant refused a queuer)', ' (restoran tidak membenarkan wakil)', ' (ร้านไม่อนุญาตให้ต่อคิวแทน)'],
  why_profile_late: ['（我们算错了开排时间）', ' (we started too late)', ' (kami mula terlalu lewat)', ' (เราเริ่มต่อคิวช้าเกินไป)'],
  why_staff_issue: ['（是我们这边的原因）', ' (our side let you down)', ' (kesilapan pihak kami)', ' (เป็นความผิดพลาดจากฝั่งเรา)'],
  /* labels used on WhatsApp list buttons */
  b_choose: ['选择', 'Choose', 'Pilih', 'เลือก'],
  b_choose_day: ['选日子', 'Choose a day', 'Pilih hari', 'เลือกวัน'],
  b_choose_time: ['选时间', 'Choose a time', 'Pilih masa', 'เลือกเวลา'],
  b_choose_party: ['选人数', 'Choose', 'Pilih', 'เลือกจำนวน'],
  b_choose_shop: ['选店', 'Choose a place', 'Pilih restoran', 'เลือกร้าน'],
  b_stars: ['打分', 'Rate', 'Nilai', 'ให้คะแนน'],
};

export function t(lang, key, vars) {
  const row = W[key];
  if (!row) throw new Error('word ' + key);
  let s = row[IX[lang] ?? 1];
  if (vars) s = s.replace(/\{(\w+)\}/g, (m, k) => (vars[k] === undefined ? m : String(vars[k])));
  return s;
}

/* money as the website shows it: ฿1,390 */
export const thb = n => '฿' + Math.round(n).toLocaleString('en-US');

export function dayLabel(lang, day, today) {
  const [y, m, d] = day.split('-').map(Number);
  const wd = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  const diff = Math.round((Date.UTC(y, m - 1, d) - Date.UTC(...today.split('-').map((v, i) => (i === 1 ? Number(v) - 1 : Number(v))))) / 86400000);
  const rel = diff === 0 ? t(lang, 'today') : diff === 1 ? t(lang, 'tomorrow') : WEEK[lang][wd];
  if (lang === 'zh') return `${rel} ${m}/${d}`;
  return `${rel} ${d} ${MONTH[lang][m - 1]}`;
}

export function longDay(lang, day) {
  const [y, m, d] = day.split('-').map(Number);
  const wd = (new Date(Date.UTC(y, m - 1, d)).getUTCDay() + 6) % 7;
  if (lang === 'zh') return `${m}月${d}日 ${WEEK.zh[wd]}`;
  return `${WEEK[lang][wd]} ${d} ${MONTH[lang][m - 1]}`;
}

export const ppl = (lang, n) => t(lang, n === 1 ? 'ppl1' : 'ppl', { n });
