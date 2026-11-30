/* Dinamics 合约体检 · 界面和文字。检查引擎 cc-engine.js 在用户点「开始体检」或页面空闲时才载入（同一个目录）。 */
/* Dinamics 合约体检 · 页面和报告的文字（中文 / English / Bahasa Melayu / ไทย）
 * 四种语言的键必须一样、占位符 {…} 必须一样；tools/check_text.js 会查（build.js 先跑它，不过就不出成品）。
 * 泰文里长的音译词（คอนแทรกต์）在音节之间放了 U+2060（看不见的连字符），免得手机上断在词中间。 */
(function (root) {
  'use strict';
  const L = (zh, en, ms, th) => ({ zh, en, ms, th });
  // 规则文字：[标题, 为什么是问题, 怎么修, {按情况的补充说明}]
  const R = {};
  R["CC-01"] = L(
    ["先调用外部合约、后改账（重入）", "外部调用发出去的那一刻，对方合约可以马上回头再调用这个函数；这时账还没改，同一笔钱可能被重复取走。", "先改状态、最后再做外部调用（检查 → 改状态 → 交互）；或加防重入锁（如 OpenZeppelin 的 nonReentrant）。", {"default": "第 {line} 行调用 {call}，之后第 {wline} 行才改 {vars}。", "trusted": "第 {line} 行调用 {call}，之后第 {wline} 行才改 {vars}。调用的是部署时或管理员设好的合约地址，不是调用者给的：要重入得先是那个合约本身有问题。"}],
    ["External call before state update (reentrancy)", "The moment the external call goes out, the other contract can call back into this function before the books are updated, so the same funds can be taken more than once.", "Update state first and make the external call last (checks → effects → interactions), or add a reentrancy guard such as OpenZeppelin nonReentrant.", {"default": "Line {line} calls {call}; {vars} is only updated later, at line {wline}.", "trusted": "Line {line} calls {call}; {vars} is only updated later, at line {wline}. The called address was set at deployment or by an admin, not passed in by the caller, so re-entry needs that contract itself to misbehave."}],
    ["Panggilan luaran sebelum keadaan dikemas kini (reentrancy)", "Sebaik sahaja panggilan luaran dibuat, kontrak lain boleh memanggil semula fungsi ini sebelum rekod dikemas kini, jadi dana yang sama boleh dikeluarkan berulang kali.", "Kemas kini keadaan dahulu dan buat panggilan luaran paling akhir (semak → kesan → interaksi), atau tambah kunci anti-reentrancy seperti nonReentrant OpenZeppelin.", {"default": "Baris {line} memanggil {call}; {vars} hanya dikemas kini kemudian, di baris {wline}.", "trusted": "Baris {line} memanggil {call}; {vars} hanya dikemas kini kemudian, di baris {wline}. Alamat yang dipanggil ditetapkan semasa deploy atau oleh pentadbir, bukan diberi oleh pemanggil, jadi reentrancy memerlukan kontrak itu sendiri berkelakuan jahat."}],
    ["เรียกคอน⁠แทรก⁠ต์ภายนอกก่อนอัปเดตบัญชี (reentrancy)", "ทันทีที่ส่ง external call ออกไป คอน⁠แทรก⁠ต์ฝั่งตรงข้ามเรียกกลับเข้ามาที่ฟังก์ชันนี้ได้ทันที ตอนนั้นบัญชียังไม่ได้อัปเดต เงินก้อนเดียวกันจึงอาจถูกถอนซ้ำได้", "อัปเดต state ก่อน แล้วค่อยทำ external call เป็นขั้นสุดท้าย (checks → effects → interactions) หรือใส่ตัวล็อกกัน reentrancy เช่น nonReentrant ของ OpenZeppelin", {"default": "บรรทัด {line} เรียก {call} แต่ {vars} ไปอัปเดตทีหลังที่บรรทัด {wline}", "trusted": "บรรทัด {line} เรียก {call} แต่ {vars} ไปอัปเดตทีหลังที่บรรทัด {wline} ที่อยู่ที่ถูกเรียกตั้งไว้ตอน deploy หรือโดยผู้ดูแล ไม่ใช่ที่อยู่ที่ผู้เรียกส่งมา จะเกิด reentrancy ได้ก็ต่อเมื่อคอน⁠แทรก⁠ต์นั้นเองทำงานผิดปกติ"}]);
  R["CC-02"] = L(
    ["低级调用没检查返回值", "call / delegatecall / staticcall 失败时不会自动回滚，只是返回 false；不检查的话，转账或操作失败了合约还当成功继续走。", "接住返回值并 require(ok)；或改用 OpenZeppelin 的 Address.functionCall / sendValue。", {"default": "{call}", "partial": "{call} —— 这一行只写到 .value(...)，后面没有括号，这笔调用根本没发出去。"}],
    ["Low-level call return value not checked", "A failed call / delegatecall / staticcall does not revert; it just returns false. Without a check the contract carries on as if it succeeded.", "Capture the return value and require(ok), or use OpenZeppelin Address.functionCall / sendValue.", {"default": "{call}", "partial": "{call} — the line stops at .value(...) with no call parentheses, so the call is never actually made."}],
    ["Nilai pulangan panggilan aras rendah tidak disemak", "Panggilan call / delegatecall / staticcall yang gagal tidak membatalkan transaksi; ia hanya memulangkan false. Tanpa semakan, kontrak terus berjalan seolah-olah berjaya.", "Simpan nilai pulangan dan require(ok), atau guna Address.functionCall / sendValue OpenZeppelin.", {"default": "{call}", "partial": "{call} — baris ini berhenti pada .value(...) tanpa kurungan panggilan, jadi panggilan itu tidak pernah dibuat."}],
    ["ไม่ตรวจค่าที่คืนจาก low-level call", "call / delegatecall / staticcall ที่ล้มเหลวจะไม่ย้อนธุรกรรมให้อัตโนมัติ แค่คืนค่า false ถ้าไม่ตรวจ คอน⁠แทรก⁠ต์จะทำงานต่อเหมือนว่าสำเร็จ ทั้งที่การโอนหรือการทำงานนั้นล้มเหลว", "รับค่าที่คืนมาแล้ว require(ok) หรือใช้ Address.functionCall / sendValue ของ OpenZeppelin", {"default": "{call}", "partial": "{call} — บรรทัดนี้เขียนถึงแค่ .value(...) ไม่มีวงเล็บเรียกต่อท้าย การเรียกนี้จึงไม่เคยถูกส่งออกไปจริง"}]);
  R["CC-03"] = L(
    ["send() 没检查返回值", "send 失败（比如收款方是合约、2300 gas 不够）只返回 false，不回滚；不检查就等于钱没发出去也当发了。", "用 require(payable(x).send(v))；更好是用 call{value: v}(\"\") 并检查结果，或让用户自己来提（拉取式付款）。", {"default": "{call}"}],
    ["send() return value not checked", "If send fails (for example the receiver is a contract and 2300 gas is not enough) it only returns false and does not revert, so unpaid funds are treated as paid.", "Use require(payable(x).send(v)); better, use call{value: v}(\"\") and check the result, or let users withdraw (pull payments).", {"default": "{call}"}],
    ["Nilai pulangan send() tidak disemak", "Jika send gagal (contohnya penerima ialah kontrak dan 2300 gas tidak mencukupi), ia hanya memulangkan false tanpa membatalkan transaksi, jadi dana yang tidak dihantar dianggap sudah dihantar.", "Guna require(payable(x).send(v)); lebih baik guna call{value: v}(\"\") dan semak hasilnya, atau biar pengguna mengeluarkan sendiri (bayaran tarik).", {"default": "{call}"}],
    ["ไม่ตรวจค่าที่คืนจาก send()", "ถ้า send ล้มเหลว (เช่น ผู้รับเป็นคอน⁠แทรก⁠ต์และ gas 2300 ไม่พอ) จะคืนค่า false เท่านั้นและไม่ย้อนธุรกรรม เงินที่ไม่ได้ส่งออกไปจึงถูกนับว่าส่งแล้ว", "ใช้ require(payable(x).send(v)) หรือดีกว่านั้นคือใช้ call{value: v}(\"\") แล้วตรวจผล หรือให้ผู้ใช้มาถอนเอง (pull payment)", {"default": "{call}"}]);
  R["CC-04"] = L(
    ["代币 transfer / transferFrom / approve 的返回值没检查", "有些代币失败时不回滚、只返回 false（还有像 USDT 那样根本不返回值的）；直接调用不检查，可能钱没到账合约却照常记账。", "用 OpenZeppelin SafeERC20 的 safeTransfer / safeTransferFrom / forceApprove。", {"default": "{call}", "wrapped": "{call} —— 这是包装原生币的代币（WETH9 这类），余额不够时会直接回滚，不会只回 false。", "adminApprove": "{call} —— 只有管理员能做的 approve；失败了只是额度没设上，不会少钱。"}],
    ["Token transfer / transferFrom / approve result not checked", "Some tokens return false instead of reverting on failure (and some, like USDT, return nothing). Calling them without a check can record a payment that never happened.", "Use OpenZeppelin SafeERC20: safeTransfer / safeTransferFrom / forceApprove.", {"default": "{call}", "wrapped": "{call} — this is a wrapped native coin (like WETH9), which reverts when the balance is short instead of returning false.", "adminApprove": "{call} — an admin-only approve; if it fails the allowance simply is not set and no funds are lost."}],
    ["Hasil transfer / transferFrom / approve token tidak disemak", "Sesetengah token memulangkan false dan bukannya membatalkan transaksi apabila gagal (ada juga seperti USDT yang tidak memulangkan apa-apa). Tanpa semakan, kontrak boleh merekod bayaran yang tidak pernah berlaku.", "Guna SafeERC20 OpenZeppelin: safeTransfer / safeTransferFrom / forceApprove.", {"default": "{call}", "wrapped": "{call} — ini syiling asli yang dibalut (seperti WETH9), yang membatalkan transaksi jika baki tidak cukup dan bukannya memulangkan false.", "adminApprove": "{call} — approve yang hanya untuk pentadbir; jika gagal, elaun cuma tidak ditetapkan dan tiada dana hilang."}],
    ["ไม่ตรวจผลของ transfer / transferFrom / approve ของโทเคน", "โทเคนบางตัวคืนค่า false แทนการย้อนธุรกรรมเมื่อล้มเหลว (บางตัวอย่าง USDT ไม่คืนค่าอะไรเลย) ถ้าเรียกโดยไม่ตรวจ คอน⁠แทรก⁠ต์อาจบันทึกการจ่ายเงินที่ไม่ได้เกิดขึ้นจริง", "ใช้ SafeERC20 ของ OpenZeppelin: safeTransfer / safeTransferFrom / forceApprove", {"default": "{call}", "wrapped": "{call} — นี่คือโทเคนห่อเหรียญหลักของเชน (เช่น WETH9) ถ้ายอดไม่พอจะย้อนธุรกรรมทันที ไม่ได้แค่คืนค่า false", "adminApprove": "{call} — approve ที่ผู้ดูแลเท่านั้นทำได้ ถ้าล้มเหลวแค่วงเงินไม่ถูกตั้ง เงินไม่หาย"}]);
  R["CC-05"] = L(
    ["循环里逐个给存起来的地址转钱", "名单会一直变长，迟早超过区块 gas 上限；而且只要其中一个收款方故意让转账失败，整个函数就再也执行不了。", "改成让每个人自己来领（拉取式付款），或分批处理并记录进度。", {"default": "第 {loop} 行的循环里，第 {line} 行转出。"}],
    ["Paying a stored list of addresses inside a loop", "The list keeps growing and will eventually exceed the block gas limit, and a single receiver that makes its transfer fail blocks the whole function.", "Let each recipient claim their own funds (pull payments), or process in batches and record progress.", {"default": "Payment at line {line}, inside the loop at line {loop}."}],
    ["Membayar senarai alamat yang disimpan di dalam gelung", "Senarai itu terus bertambah dan akhirnya melebihi had gas blok, dan satu penerima yang sengaja menggagalkan pemindahan boleh menyekat seluruh fungsi.", "Biar setiap penerima menuntut dana sendiri (bayaran tarik), atau proses secara berkelompok dan rekod kemajuan.", {"default": "Bayaran di baris {line}, di dalam gelung baris {loop}."}],
    ["โอนเงินให้รายชื่อที่อยู่ที่เก็บไว้ทีละรายในลูป", "รายชื่อจะยาวขึ้นเรื่อย ๆ จนเกิน gas limit ของบล็อกในที่สุด และผู้รับเพียงรายเดียวที่จงใจทำให้การโอนล้มเหลว ก็ทำให้ทั้งฟังก์ชันทำงานไม่ได้", "ให้ผู้รับแต่ละคนมาเคลมเอง (pull payment) หรือทำเป็นชุดแล้วบันทึกความคืบหน้าไว้", {"default": "โอนออกที่บรรทัด {line} ภายในลูปที่บรรทัด {loop}"}]);
  R["CC-06"] = L(
    ["退钱给别人失败，整个函数就卡死", "这里直接把钱推给存着的地址（例如上一位出价者），并且要求必须成功；对方如果是会拒收的合约，以后谁都调用不了这个函数。", "先把应退金额记在账上，让对方自己来提（拉取式付款）。", {"default": "收款方：{to}"}],
    ["Refund to another party can block the function", "Funds are pushed to a stored address (for example the previous bidder) and the transfer must succeed. If that address is a contract that rejects payments, nobody can call this function again.", "Record the amount owed and let the recipient withdraw it (pull payments).", {"default": "Recipient: {to}"}],
    ["Bayaran balik kepada pihak lain boleh menyekat fungsi", "Dana ditolak terus ke alamat yang disimpan (contohnya pembida sebelumnya) dan mesti berjaya. Jika alamat itu kontrak yang menolak bayaran, tiada sesiapa boleh memanggil fungsi ini lagi.", "Rekod jumlah yang terhutang dan biar penerima mengeluarkannya sendiri (bayaran tarik).", {"default": "Penerima: {to}"}],
    ["คืนเงินให้อีกฝ่ายไม่สำเร็จ ทั้งฟังก์ชันจะติด", "ตรงนี้ส่งเงินตรงไปยังที่อยู่ที่เก็บไว้ (เช่น ผู้เสนอราคาคนก่อน) และบังคับว่าต้องสำเร็จ ถ้าที่อยู่นั้นเป็นคอน⁠แทรก⁠ต์ที่ปฏิเสธการรับเงิน จะไม่มีใครเรียกฟังก์ชันนี้ได้อีก", "บันทึกยอดที่ต้องคืนไว้ แล้วให้ผู้รับมาถอนเอง (pull payment)", {"default": "ผู้รับ: {to}"}]);
  R["CC-07"] = L(
    ["用 tx.origin 判断身份", "tx.origin 是整笔交易最初的发起人。主人只要被骗去调用一个恶意合约，那个合约就能借主人的身份通过检查。", "权限判断一律用 msg.sender。", {"auth": "第 {line} 行：{text}", "default": "这里用了 tx.origin（不是权限判断时影响较小，但 EthTrust [S] 要求完全不用）：{text}"}],
    ["tx.origin used for authorization", "tx.origin is the account that started the whole transaction. If the owner is tricked into calling a malicious contract, that contract passes this check in the owner’s name.", "Use msg.sender for all permission checks.", {"auth": "Line {line}: {text}", "default": "tx.origin is used here (less serious when it is not a permission check, but EthTrust [S] asks for none at all): {text}"}],
    ["tx.origin digunakan untuk pengesahan", "tx.origin ialah akaun yang memulakan keseluruhan transaksi. Jika pemilik tertipu memanggil kontrak berniat jahat, kontrak itu boleh melepasi semakan ini atas nama pemilik.", "Guna msg.sender untuk semua semakan kebenaran.", {"auth": "Baris {line}: {text}", "default": "tx.origin digunakan di sini (kurang serius jika bukan semakan kebenaran, tetapi EthTrust [S] meminta ia tidak digunakan langsung): {text}"}],
    ["ใช้ tx.origin ระบุตัวตน", "tx.origin คือบัญชีที่เริ่มธุรกรรมทั้งหมด ถ้าเจ้าของถูกหลอกให้เรียกคอน⁠แทรก⁠ต์ที่ประสงค์ร้าย คอน⁠แทรก⁠ต์นั้นจะผ่านการตรวจนี้ในนามของเจ้าของได้", "ใช้ msg.sender สำหรับการตรวจสิทธิ์ทุกครั้ง", {"auth": "บรรทัด {line}: {text}", "default": "ตรงนี้ใช้ tx.origin (ถ้าไม่ได้ใช้ตรวจสิทธิ์ ผลกระทบน้อยกว่า แต่ EthTrust [S] ขอให้ไม่ใช้เลย): {text}"}]);
  R["CC-08"] = L(
    ["任何人都能把合约里的 ETH 转走", "这个函数谁都能调用，又能把合约里的 ETH 转出去，而且没有按调用者自己名下的余额扣账。", "加上权限检查（例如 onlyOwner），或只允许每个人提自己名下的金额，并且先扣账再转钱。", {"param": "收款地址由调用者随便填：{to}，金额：{amount}。", "sender": "调用者可以直接把 {amount} 转给自己，前面没有任何条件。", "nodebit": "按 {amount} 付钱给调用者，但付完没有把这笔记录清零或扣减，可以反复提。", "sweep": "谁都能把合约里剩下的全部（{amount}）转到自己指定的地址（{to}）。路由这类合约本来就不该存钱，交易中间剩下的谁都能清走，这是设计；如果这个合约会替用户存钱，就是严重问题。"}],
    ["Anyone can move ETH out of the contract", "Anyone can call this function and it sends out the contract’s ETH without charging it against the caller’s own balance.", "Add an access check (for example onlyOwner), or only let each user withdraw their own recorded balance, debiting it before paying.", {"param": "The caller chooses the recipient: {to}; amount: {amount}.", "sender": "The caller can send {amount} to themselves with no condition in front.", "nodebit": "Pays {amount} to the caller but never clears or reduces that record, so it can be withdrawn again and again.", "sweep": "Anyone can send everything left in the contract ({amount}) to an address they choose ({to}). Router-style contracts are not meant to hold funds, so leftovers from a transaction can be swept by anyone by design; if this contract holds user funds, this is critical."}],
    ["Sesiapa sahaja boleh mengeluarkan ETH daripada kontrak", "Sesiapa sahaja boleh memanggil fungsi ini dan ia menghantar ETH kontrak tanpa menolaknya daripada baki pemanggil sendiri.", "Tambah semakan kebenaran (contohnya onlyOwner), atau hanya benarkan setiap pengguna mengeluarkan baki atas namanya sendiri dan tolak baki itu sebelum membayar.", {"param": "Pemanggil memilih penerima: {to}; jumlah: {amount}.", "sender": "Pemanggil boleh menghantar {amount} kepada dirinya tanpa sebarang syarat.", "nodebit": "Membayar {amount} kepada pemanggil tetapi tidak mengosongkan atau mengurangkan rekod itu, jadi ia boleh dikeluarkan berulang kali.", "sweep": "Sesiapa sahaja boleh menghantar semua baki dalam kontrak ({amount}) ke alamat pilihannya ({to}). Kontrak jenis router tidak direka untuk menyimpan dana, jadi baki daripada transaksi memang boleh disapu oleh sesiapa sahaja; jika kontrak ini menyimpan dana pengguna, ini kritikal."}],
    ["ใครก็โอน ETH ออกจากคอน⁠แทรก⁠ต์ได้", "ใครก็เรียกฟังก์ชันนี้ได้ และฟังก์ชันส่ง ETH ของคอน⁠แทรก⁠ต์ออกไปโดยไม่หักจากยอดของผู้เรียกเอง", "ใส่การตรวจสิทธิ์ (เช่น onlyOwner) หรือให้แต่ละคนถอนได้เฉพาะยอดที่บันทึกในชื่อตัวเอง และหักยอดก่อนจ่ายเงิน", {"param": "ผู้เรียกเลือกผู้รับได้เอง: {to} จำนวน: {amount}", "sender": "ผู้เรียกส่ง {amount} ให้ตัวเองได้ โดยไม่มีเงื่อนไขใดขวางอยู่ก่อน", "nodebit": "จ่าย {amount} ให้ผู้เรียก แต่ไม่ล้างหรือลดบันทึกนั้น จึงถอนซ้ำได้เรื่อย ๆ", "sweep": "ใครก็โอนเงินทั้งหมดที่เหลืออยู่ในคอน⁠แทรก⁠ต์ ({amount}) ไปยังที่อยู่ที่ตัวเองกำหนด ({to}) ได้ คอน⁠แทรก⁠ต์ประเภท router ไม่ได้ออกแบบมาให้เก็บเงิน ยอดที่ค้างระหว่างธุรกรรมจึงใครก็กวาดไปได้ตามการออกแบบ แต่ถ้าคอน⁠แทรก⁠ต์นี้เก็บเงินแทนผู้ใช้ นี่คือปัญหาร้ายแรง"}]);
  R["CC-09"] = L(
    ["任何人都能让合约自毁", "selfdestruct 放在谁都能调用的函数里：合约会被毁掉（或按现在的规则把全部 ETH 转走），用户的钱和功能一起没了。", "删掉 selfdestruct；真的需要关停，就用暂停开关加上只有管理员能调用的提款。", {"default": "ETH 会转给：{to}"}],
    ["Anyone can make the contract self-destruct", "selfdestruct sits in a function anyone can call. The contract can be destroyed (or, under current rules, drained of all ETH), taking user funds and features with it.", "Remove selfdestruct. If you need a shutdown, use a pause switch plus an admin-only withdrawal.", {"default": "ETH goes to: {to}"}],
    ["Sesiapa sahaja boleh memusnahkan kontrak (selfdestruct)", "selfdestruct berada dalam fungsi yang boleh dipanggil sesiapa sahaja. Kontrak boleh dimusnahkan (atau, di bawah peraturan semasa, dikosongkan semua ETH), bersama dana dan fungsi pengguna.", "Buang selfdestruct. Jika perlu menutup kontrak, guna suis jeda serta pengeluaran yang hanya boleh dibuat oleh pentadbir.", {"default": "ETH dihantar kepada: {to}"}],
    ["ใครก็สั่งให้คอน⁠แทรก⁠ต์ทำลายตัวเองได้", "selfdestruct อยู่ในฟังก์ชันที่ใครก็เรียกได้ คอน⁠แทรก⁠ต์อาจถูกทำลาย (หรือตามกติกาปัจจุบัน ถูกโอน ETH ออกจนหมด) เงินและฟังก์ชันของผู้ใช้หายไปพร้อมกัน", "ลบ selfdestruct ออก ถ้าต้องการปิดระบบ ให้ใช้สวิตช์หยุดชั่วคราวคู่กับการถอนที่ผู้ดูแลเท่านั้นทำได้", {"default": "ETH จะถูกโอนไปที่: {to}"}]);
  R["CC-10"] = L(
    ["合约里有 selfdestruct", "selfdestruct 已被以太坊列为不建议使用（坎昆升级后行为也改了）；管理员钥匙一旦被盗，就能一次把合约里的钱全部转走。", "删掉 selfdestruct，改用暂停开关和受限的提款函数。", {"up": "这是可升级合约的实现合约：实现合约被自毁后，所有指向它的代理都会坏掉（SCWE-117）。"}],
    ["Contract contains selfdestruct", "selfdestruct is deprecated on Ethereum (and behaves differently since the Cancun upgrade). If the admin key is stolen, it can sweep all funds in one call.", "Remove selfdestruct and use a pause switch with a restricted withdrawal function instead.", {"up": "This is an upgradeable implementation: if it is destroyed, every proxy pointing at it breaks (SCWE-117)."}],
    ["Kontrak mengandungi selfdestruct", "selfdestruct sudah tidak digalakkan di Ethereum (dan berkelakuan berbeza sejak naik taraf Cancun). Jika kunci pentadbir dicuri, semua dana boleh dikeluarkan dalam satu panggilan.", "Buang selfdestruct dan guna suis jeda serta fungsi pengeluaran yang terhad.", {"up": "Ini kontrak pelaksanaan yang boleh dinaik taraf: jika ia dimusnahkan, semua proksi yang menunjuk kepadanya akan rosak (SCWE-117)."}],
    ["คอน⁠แทรก⁠ต์มี selfdestruct", "Ethereum ไม่แนะนำให้ใช้ selfdestruct แล้ว (และหลังอัปเกรด Cancun พฤติกรรมก็เปลี่ยนไป) ถ้ากุญแจผู้ดูแลถูกขโมย จะกวาดเงินทั้งหมดออกได้ในครั้งเดียว", "ลบ selfdestruct แล้วใช้สวิตช์หยุดชั่วคราวกับฟังก์ชันถอนที่จำกัดสิทธิ์แทน", {"up": "นี่คือคอน⁠แทรก⁠ต์ implementation ของคอน⁠แทรก⁠ต์ที่อัปเกรดได้ ถ้ามันถูกทำลาย proxy ทุกตัวที่ชี้มาจะใช้งานไม่ได้ (SCWE-117)"}]);
  R["CC-11"] = L(
    ["delegatecall 的目标地址由调用者决定", "delegatecall 会用这个合约的存储和余额去执行对方的代码；目标地址让调用者随便填，就等于让人随意改写这个合约的状态、转走里面的钱。", "只 delegatecall 到固定、可信的地址（例如部署时写死的库），并加权限检查。", {"default": "目标：{target}；谁能调用：{who}"}],
    ["delegatecall target chosen by the caller", "delegatecall runs the other code with this contract’s storage and balance. Letting the caller pick the target lets them rewrite this contract’s state and take its funds.", "Only delegatecall to a fixed, trusted address (for example a library set at deployment) and add an access check.", {"default": "Target: {target}; who can call: {who}"}],
    ["Sasaran delegatecall dipilih oleh pemanggil", "delegatecall menjalankan kod lain menggunakan storan dan baki kontrak ini. Membiarkan pemanggil memilih sasaran bermakna mereka boleh menulis semula keadaan kontrak dan mengambil dananya.", "Hanya delegatecall ke alamat tetap yang dipercayai (contohnya pustaka yang ditetapkan semasa deploy) dan tambah semakan kebenaran.", {"default": "Sasaran: {target}; siapa boleh memanggil: {who}"}],
    ["ผู้เรียกเป็นคนกำหนดที่อยู่ปลายทางของ delegatecall", "delegatecall รันโค้ดของอีกฝ่ายโดยใช้ storage และยอดเงินของคอน⁠แทรก⁠ต์นี้ การปล่อยให้ผู้เรียกเลือกปลายทาง เท่ากับให้เขาเขียนทับ state ของคอน⁠แทรก⁠ต์นี้และเอาเงินไปได้", "delegatecall ไปยังที่อยู่คงที่ที่เชื่อถือได้เท่านั้น (เช่น library ที่กำหนดตอน deploy) และใส่การตรวจสิทธิ์", {"default": "ปลายทาง: {target} ใครเรียกได้: {who}"}]);
  R["CC-12"] = L(
    ["合约里有 delegatecall", "被 delegatecall 的代码可以随意改这个合约的存储。代理合约本来就这样设计，但前提是目标代码可信、存储布局一致。", "确认目标地址固定且可信、存储布局对齐；不是代理合约就尽量别用。", {"fromMsg": "这里把整段 msg.data 原样转发出去，目标合约里的每个公开函数都相当于对所有人开放。"}],
    ["Contract uses delegatecall", "Code reached through delegatecall can change this contract’s storage freely. Proxies are built this way on purpose, but are only safe when the target is trusted and the storage layouts match.", "Make sure the target is fixed and trusted and the storage layout lines up; avoid it outside proxy contracts.", {"fromMsg": "The whole msg.data is forwarded as-is, so every public function of the target is effectively open to everyone."}],
    ["Kontrak menggunakan delegatecall", "Kod yang dicapai melalui delegatecall boleh mengubah storan kontrak ini sesuka hati. Proksi memang direka begini, tetapi hanya selamat jika sasaran dipercayai dan susun atur storan sepadan.", "Pastikan sasaran tetap dan dipercayai serta susun atur storan sejajar; elakkan penggunaannya di luar kontrak proksi.", {"fromMsg": "Keseluruhan msg.data dihantar terus, jadi setiap fungsi awam sasaran pada dasarnya terbuka kepada semua orang."}],
    ["คอน⁠แทรก⁠ต์ใช้ delegatecall", "โค้ดที่ถูกเรียกผ่าน delegatecall แก้ storage ของคอน⁠แทรก⁠ต์นี้ได้ตามใจ proxy ถูกออกแบบมาแบบนี้โดยตั้งใจ แต่จะปลอดภัยก็ต่อเมื่อปลายทางเชื่อถือได้และโครงสร้าง storage ตรงกัน", "ตรวจว่าปลายทางคงที่และเชื่อถือได้ และโครงสร้าง storage ตรงกัน ถ้าไม่ใช่ proxy ก็หลีกเลี่ยงการใช้", {"fromMsg": "ตรงนี้ส่งต่อ msg.data ทั้งก้อนแบบไม่เปลี่ยน ฟังก์ชันสาธารณะทุกตัวของปลายทางจึงเท่ากับเปิดให้ทุกคนเรียก"}]);
  R["CC-13"] = L(
    ["改规则的函数谁都能调用", "这个函数会改管理员、总量、暂停开关、费率、收款地址这类关键设置，却没有检查调用者是谁，任何人都能改。", "加上 onlyOwner / onlyRole 之类的权限检查；改管理员这种操作最好再加两步确认和时间锁。", {"default": "会改：{vars}"}],
    ["Rule-changing function has no access check", "This function changes key settings such as the admin, supply, pause switch, fees or payout addresses, but never checks who is calling, so anyone can change them.", "Add an access check such as onlyOwner / onlyRole; for admin changes also consider a two-step handover and a timelock.", {"default": "Changes: {vars}"}],
    ["Fungsi yang mengubah peraturan tiada semakan kebenaran", "Fungsi ini mengubah tetapan penting seperti pentadbir, bekalan, suis jeda, yuran atau alamat penerima, tetapi tidak menyemak siapa yang memanggil, jadi sesiapa sahaja boleh mengubahnya.", "Tambah semakan kebenaran seperti onlyOwner / onlyRole; untuk pertukaran pentadbir, pertimbangkan penyerahan dua langkah dan kunci masa.", {"default": "Mengubah: {vars}"}],
    ["ฟังก์ชันที่เปลี่ยนกติกา ใครก็เรียกได้", "ฟังก์ชันนี้เปลี่ยนค่าสำคัญอย่างผู้ดูแล ปริมาณโทเคน สวิตช์หยุดชั่วคราว ค่าธรรมเนียม หรือที่อยู่รับเงิน แต่ไม่ได้ตรวจว่าใครเป็นคนเรียก ใครก็แก้ได้", "ใส่การตรวจสิทธิ์อย่าง onlyOwner / onlyRole สำหรับการเปลี่ยนผู้ดูแล ควรมีการยืนยันสองขั้นและ timelock ด้วย", {"default": "ค่าที่เปลี่ยน: {vars}"}]);
  R["CC-14"] = L(
    ["构造函数名字写错，变成了谁都能调的普通函数", "0.4.22 以前构造函数要和合约同名；名字差一点（大小写、拼写），它就成了普通公开函数，任何人都能调用、把自己设成管理员。", "改用 constructor() 关键字，并升级编译器版本。", {"default": "合约名是 {cname}，这个函数叫 {fn}。"}],
    ["Misnamed constructor became a public function", "Before 0.4.22 a constructor had to share the contract’s name. A small mismatch (case or spelling) turns it into an ordinary public function that anyone can call to make themselves admin.", "Use the constructor() keyword and move to a newer compiler.", {"default": "The contract is {cname}; this function is {fn}."}],
    ["Nama constructor tersalah, menjadi fungsi awam", "Sebelum 0.4.22, constructor mesti sama nama dengan kontrak. Perbezaan kecil (huruf besar atau ejaan) menjadikannya fungsi awam biasa yang boleh dipanggil sesiapa sahaja untuk menjadikan dirinya pentadbir.", "Guna kata kunci constructor() dan beralih kepada pengkompil yang lebih baharu.", {"default": "Nama kontrak ialah {cname}; fungsi ini ialah {fn}."}],
    ["ตั้งชื่อ constructor ผิด จึงกลายเป็นฟังก์ชันสาธารณะธรรมดา", "ก่อน 0.4.22 constructor ต้องชื่อเดียวกับคอน⁠แทรก⁠ต์ ถ้าชื่อต่างไปนิดเดียว (ตัวพิมพ์ใหญ่เล็กหรือการสะกด) มันจะกลายเป็นฟังก์ชันสาธารณะที่ใครก็เรียกได้ และตั้งตัวเองเป็นผู้ดูแลได้", "ใช้คีย์เวิร์ด constructor() และเปลี่ยนไปใช้คอมไพเลอร์รุ่นใหม่กว่า", {"default": "คอน⁠แทรก⁠ต์ชื่อ {cname} แต่ฟังก์ชันนี้ชื่อ {fn}"}]);
  R["CC-15"] = L(
    ["可以从任何人的地址把已授权的币转走", "transferFrom 的 from 由调用者随便填，谁都能调用：只要有人曾经授权给这个合约，别人就能把他的币转走。", "from 固定用 msg.sender，或检查调用者就是 from 本人 / 持有对应的签名授权（permit）。", {"default": "from = {from}"}],
    ["Approved tokens can be pulled from any address", "The from address of transferFrom is chosen by the caller and anyone can call the function, so anyone who ever approved this contract can have their tokens taken by someone else.", "Use msg.sender as from, or check that the caller is from / holds a matching signed permit.", {"default": "from = {from}"}],
    ["Token yang diluluskan boleh ditarik daripada mana-mana alamat", "Alamat from dalam transferFrom dipilih oleh pemanggil dan sesiapa sahaja boleh memanggil fungsi ini, jadi token sesiapa yang pernah meluluskan kontrak ini boleh diambil oleh orang lain.", "Guna msg.sender sebagai from, atau semak bahawa pemanggil ialah from / memegang kebenaran bertandatangan (permit) yang sepadan.", {"default": "from = {from}"}],
    ["ดึงโทเคนที่อนุมัติไว้ออกจากที่อยู่ใดก็ได้", "ผู้เรียกกำหนดที่อยู่ from ของ transferFrom ได้เอง และใครก็เรียกฟังก์ชันนี้ได้ ใครที่เคยอนุมัติคอน⁠แทรก⁠ต์นี้ไว้ ก็อาจถูกคนอื่นดึงโทเคนไป", "ใช้ msg.sender เป็น from หรือตรวจว่าผู้เรียกคือ from เอง / ถือลายเซ็นอนุมัติ (permit) ที่ตรงกัน", {"default": "from = {from}"}]);
  R["CC-16"] = L(
    ["名字像权限检查的修饰器，其实没检查调用者", "函数挂了这个修饰器，看起来只有管理员能调用；但修饰器里根本没比对 msg.sender，任何人都能通过。常见于故意骗人的合约。", "在修饰器里加上 require(msg.sender == owner) 之类的检查，或直接用 OpenZeppelin 的 Ownable / AccessControl。", {"default": "修饰器：{mod}"}],
    ["Modifier named like an access check does not check the caller", "Functions using this modifier look admin-only, but the modifier never compares msg.sender, so anyone gets through. This shows up in deliberately deceptive contracts.", "Add a check such as require(msg.sender == owner) inside the modifier, or use OpenZeppelin Ownable / AccessControl.", {"default": "Modifier: {mod}"}],
    ["Modifier yang namanya seperti semakan kebenaran tidak menyemak pemanggil", "Fungsi yang menggunakan modifier ini kelihatan hanya untuk pentadbir, tetapi modifier itu tidak pernah membandingkan msg.sender, jadi sesiapa sahaja boleh lepas. Ini biasa dalam kontrak yang sengaja menipu.", "Tambah semakan seperti require(msg.sender == owner) dalam modifier, atau guna Ownable / AccessControl OpenZeppelin.", {"default": "Modifier: {mod}"}],
    ["modifier ที่ชื่อเหมือนตรวจสิทธิ์ แต่ไม่ได้ตรวจผู้เรียก", "ฟังก์ชันที่ใช้ modifier นี้ดูเหมือนว่าผู้ดูแลเท่านั้นที่เรียกได้ แต่ modifier ไม่เคยเทียบ msg.sender เลย ใครก็ผ่านได้ พบบ่อยในคอน⁠แทรก⁠ต์ที่ตั้งใจหลอก", "เพิ่มการตรวจอย่าง require(msg.sender == owner) ใน modifier หรือใช้ Ownable / AccessControl ของ OpenZeppelin", {"default": "modifier ที่ใช้: {mod}"}]);
  R["CC-17"] = L(
    ["直接改动态数组的长度（老版本能写到任意存储位置）", "0.6 以前可以直接改 .length。长度被改成极大的数（比如空数组再减一，或由调用者指定），就能借数组下标写到合约任意存储槽，包括管理员地址。", "改用 push / pop，写入前检查下标范围，并升级到 0.8 以上。", {"default": "数组：{arr}"}],
    ["Dynamic array length changed directly (can reach any storage slot in old versions)", "Before 0.6, .length could be set directly. If it becomes huge (for example decrementing an empty array, or a caller-chosen value), array indexes can reach any storage slot, including the admin address.", "Use push / pop, check index bounds before writing, and move to 0.8 or later.", {"default": "Array: {arr}"}],
    ["Panjang tatasusunan dinamik diubah terus (boleh mencapai mana-mana slot storan dalam versi lama)", "Sebelum 0.6, .length boleh ditetapkan terus. Jika ia menjadi sangat besar (contohnya mengurangkan tatasusunan kosong, atau nilai pilihan pemanggil), indeks tatasusunan boleh mencapai mana-mana slot storan, termasuk alamat pentadbir.", "Guna push / pop, semak had indeks sebelum menulis, dan beralih ke 0.8 atau lebih baharu.", {"default": "Tatasusunan: {arr}"}],
    ["แก้ความยาวของ dynamic array ตรง ๆ (รุ่นเก่าเขียนไปถึง storage slot ใดก็ได้)", "ก่อน 0.6 ตั้งค่า .length ได้ตรง ๆ ถ้าค่ากลายเป็นตัวเลขมหาศาล (เช่น ลดความยาวของ array ว่าง หรือผู้เรียกกำหนดเอง) index ของ array จะเข้าถึง storage slot ใดก็ได้ รวมถึงที่อยู่ของผู้ดูแล", "ใช้ push / pop ตรวจขอบเขตของ index ก่อนเขียน และเปลี่ยนไปใช้ 0.8 ขึ้นไป", {"default": "อาร์เรย์: {arr}"}]);
  R["CC-18"] = L(
    ["初始化函数谁都能调、还能重复调", "这个 init 类函数没有 initializer 修饰器，也没有\"只能初始化一次\"的检查和权限检查；任何人都能抢先或再次调用，把自己设成管理员。", "用 OpenZeppelin Initializable 的 initializer 修饰器，并在同一笔交易里部署和初始化。", {}],
    ["Initializer can be called by anyone, more than once", "This init-style function has no initializer modifier, no run-once check and no access check, so anyone can call it first or again and make themselves admin.", "Use the initializer modifier from OpenZeppelin Initializable and deploy and initialize in the same transaction.", {}],
    ["Fungsi permulaan boleh dipanggil sesiapa sahaja, lebih daripada sekali", "Fungsi jenis init ini tiada modifier initializer, tiada semakan sekali-sahaja dan tiada semakan kebenaran, jadi sesiapa sahaja boleh memanggilnya dahulu atau sekali lagi dan menjadikan dirinya pentadbir.", "Guna modifier initializer daripada Initializable OpenZeppelin, dan deploy serta mulakan dalam transaksi yang sama.", {}],
    ["ฟังก์ชัน initialize ใครก็เรียกได้ และเรียกซ้ำได้", "ฟังก์ชันแบบ init นี้ไม่มี modifier initializer ไม่มีการตรวจว่าเรียกได้ครั้งเดียว และไม่มีการตรวจสิทธิ์ ใครก็เรียกก่อนหรือเรียกซ้ำ แล้วตั้งตัวเองเป็นผู้ดูแลได้", "ใช้ modifier initializer จาก Initializable ของ OpenZeppelin แล้ว deploy กับ initialize ในธุรกรรมเดียวกัน", {}]);
  R["CC-19"] = L(
    ["可升级合约的实现合约没有锁住初始化", "代理背后的实现合约自己也能被初始化。构造函数里不调用 _disableInitializers()，别人就能直接初始化实现合约、拿到它的管理权限。", "在构造函数里调用 _disableInitializers()。", {}],
    ["Upgradeable implementation does not lock its initializer", "The implementation behind a proxy can itself be initialized. Without _disableInitializers() in the constructor, anyone can initialize the implementation directly and take control of it.", "Call _disableInitializers() in the constructor.", {}],
    ["Kontrak pelaksanaan boleh naik taraf tidak mengunci fungsi permulaan", "Kontrak pelaksanaan di belakang proksi juga boleh dimulakan sendiri. Tanpa _disableInitializers() dalam constructor, sesiapa sahaja boleh memulakan kontrak pelaksanaan secara terus dan mengambil alih kawalannya.", "Panggil _disableInitializers() dalam constructor.", {}],
    ["คอน⁠แทรก⁠ต์ implementation ที่อัปเกรดได้ ไม่ได้ล็อก initializer", "คอน⁠แทรก⁠ต์ implementation ที่อยู่หลัง proxy ก็ถูก initialize ด้วยตัวเองได้ ถ้า constructor ไม่เรียก _disableInitializers() ใครก็ initialize คอน⁠แทรก⁠ต์ implementation โดยตรงแล้วยึดสิทธิ์ควบคุมได้", "เรียก _disableInitializers() ใน constructor", {}]);
  R["CC-20"] = L(
    ["升级合约代码不需要任何权限", "谁能升级，谁就能把合约换成任意代码、拿走里面所有的钱。这里的升级入口没有权限检查。", "_authorizeUpgrade 里加 onlyOwner / onlyRole，最好由多签加时间锁来升级。", {"uups": "_authorizeUpgrade 是空的，等于任何人都能升级。", "fn": "这个函数能换实现地址，却没检查调用者。"}],
    ["Upgrade needs no permission", "Whoever can upgrade can swap in arbitrary code and take every asset the contract holds. This upgrade entry point has no access check.", "Put onlyOwner / onlyRole on _authorizeUpgrade; ideally upgrade through a multisig with a timelock.", {"uups": "_authorizeUpgrade is empty, so anyone can upgrade.", "fn": "This function can replace the implementation address without checking the caller."}],
    ["Naik taraf tidak memerlukan sebarang kebenaran", "Sesiapa yang boleh menaik taraf boleh menukar kod sesuka hati dan mengambil semua aset kontrak. Pintu masuk naik taraf ini tiada semakan kebenaran.", "Letak onlyOwner / onlyRole pada _authorizeUpgrade; sebaik-baiknya naik taraf melalui multisig dengan kunci masa.", {"uups": "_authorizeUpgrade kosong, jadi sesiapa sahaja boleh menaik taraf.", "fn": "Fungsi ini boleh menukar alamat pelaksanaan tanpa menyemak pemanggil."}],
    ["อัปเกรดโค้ดได้โดยไม่ต้องมีสิทธิ์", "ใครอัปเกรดได้ ก็เปลี่ยนเป็นโค้ดอะไรก็ได้และเอาทรัพย์สินทั้งหมดในคอน⁠แทรก⁠ต์ไปได้ ทางเข้าสำหรับอัปเกรดตรงนี้ไม่มีการตรวจสิทธิ์", "ใส่ onlyOwner / onlyRole ที่ _authorizeUpgrade และควรอัปเกรดผ่าน multisig ที่มี timelock", {"uups": "_authorizeUpgrade ว่างเปล่า ใครก็อัปเกรดได้", "fn": "ฟังก์ชันนี้เปลี่ยนที่อยู่ implementation ได้โดยไม่ตรวจผู้เรียก"}]);
  R["CC-21"] = L(
    ["可升级合约在构造函数或声明时给状态赋值", "代理只用实现合约的代码，不用它的存储。写在构造函数里或声明时的初始值只存在实现合约里，通过代理读到的是 0。", "把这些赋值移到 initialize 里（固定值用 constant，部署时定的值用 immutable）。", {"decl": "{v} 在声明时赋了初始值。", "ctor": "构造函数里给 {v} 赋值。"}],
    ["Upgradeable contract sets state in the constructor or declaration", "A proxy uses the implementation’s code, not its storage. Values set in the constructor or at declaration exist only in the implementation; through the proxy they read as 0.", "Move these assignments into initialize (use constant for fixed values and immutable for deploy-time values).", {"decl": "{v} has an initial value at declaration.", "ctor": "The constructor assigns {v}."}],
    ["Kontrak boleh naik taraf menetapkan keadaan dalam constructor atau pengisytiharan", "Proksi menggunakan kod pelaksanaan, bukan storannya. Nilai yang ditetapkan dalam constructor atau semasa pengisytiharan hanya wujud dalam kontrak pelaksanaan; melalui proksi ia dibaca sebagai 0.", "Pindahkan tugasan ini ke initialize (guna constant untuk nilai tetap dan immutable untuk nilai semasa deploy).", {"decl": "{v} diberi nilai awal semasa pengisytiharan.", "ctor": "Constructor menetapkan {v}."}],
    ["คอน⁠แทรก⁠ต์ที่อัปเกรดได้ ตั้งค่า state ใน constructor หรือตอนประกาศตัวแปร", "proxy ใช้โค้ดของ implementation แต่ไม่ได้ใช้ storage ของมัน ค่าที่ตั้งใน constructor หรือตอนประกาศจะมีอยู่แค่ใน implementation ถ้าอ่านผ่าน proxy จะได้ 0", "ย้ายการกำหนดค่าเหล่านี้ไปไว้ใน initialize (ค่าคงที่ใช้ constant ค่าที่กำหนดตอน deploy ใช้ immutable)", {"decl": "{v} ถูกกำหนดค่าเริ่มต้นตอนประกาศ", "ctor": "constructor กำหนดค่า {v}"}]);
  R["CC-22"] = L(
    ["用区块数据当随机数", "block.timestamp、blockhash、prevrandao、block.number 这些值，出块者能影响，别的合约在同一个区块里也能算出一模一样的结果，抽奖、发牌这类结果可以被预测或操纵。", "改用可验证随机数（如 Chainlink VRF），或用提交—揭晓（commit-reveal）方案。", {}],
    ["Block data used as randomness", "block.timestamp, blockhash, prevrandao and block.number can be influenced by block producers, and another contract in the same block computes exactly the same value, so lotteries or card draws can be predicted or steered.", "Use verifiable randomness (for example Chainlink VRF) or a commit-reveal scheme.", {}],
    ["Data blok digunakan sebagai nombor rawak", "block.timestamp, blockhash, prevrandao dan block.number boleh dipengaruhi oleh pengeluar blok, dan kontrak lain dalam blok yang sama boleh mengira nilai yang sama tepat, jadi cabutan bertuah atau pembahagian kad boleh diramal atau dimanipulasi.", "Guna nombor rawak yang boleh disahkan (contohnya Chainlink VRF) atau skema commit-reveal.", {}],
    ["ใช้ข้อมูลบล็อกเป็นตัวเลขสุ่ม", "block.timestamp, blockhash, prevrandao และ block.number เป็นค่าที่ผู้สร้างบล็อกมีอิทธิพลได้ และคอน⁠แทรก⁠ต์อื่นในบล็อกเดียวกันคำนวณได้ค่าเดียวกันทุกประการ ผลการจับรางวัลหรือแจกไพ่จึงเดาได้หรือถูกบังคับได้", "ใช้ตัวเลขสุ่มที่พิสูจน์ได้ (เช่น Chainlink VRF) หรือวิธี commit-reveal", {}]);
  R["CC-23"] = L(
    ["用 block.timestamp 做判断", "出块者能把时间前后调十几秒。普通的截止时间影响不大；如果几秒的差别就会改变结果（相等比较、抽奖、竞拍收尾），就会被利用。", "不要用时间戳做相等比较或决定输赢；截止时间留出足够余量。", {"eq": "这里用 == 或 != 比较时间戳，出块者很容易刚好凑上或刚好躲开。", "eqSafe": "这里用 == 比较时间，但比的是 0（还没设过）或上次记下的时间（同一个区块不重复算），出块者调时间也得不到好处。"}],
    ["Decision based on block.timestamp", "Block producers can shift the timestamp by several seconds. Ordinary deadlines are fine, but if a few seconds change the outcome (equality checks, lotteries, auction endings) it can be exploited.", "Do not compare timestamps for equality or use them to pick winners; give deadlines enough margin.", {"eq": "The timestamp is compared with == or !=, which a block producer can easily hit or dodge.", "eqSafe": "The time is compared with ==, but against 0 (never set) or against the time stored last time (so the same block is not computed twice); a block producer gains nothing by shifting it."}],
    ["Keputusan berdasarkan block.timestamp", "Pengeluar blok boleh menganjakkan cap masa beberapa saat. Tarikh akhir biasa tidak mengapa, tetapi jika beberapa saat mengubah keputusan (perbandingan sama, cabutan bertuah, penutupan lelongan), ia boleh dieksploitasi.", "Jangan bandingkan cap masa untuk kesamaan atau gunakannya untuk memilih pemenang; beri margin yang mencukupi pada tarikh akhir.", {"eq": "Cap masa dibandingkan dengan == atau !=, yang mudah dicapai atau dielak oleh pengeluar blok.", "eqSafe": "Masa dibandingkan dengan ==, tetapi dengan 0 (belum pernah ditetapkan) atau dengan masa yang disimpan sebelum ini (supaya blok yang sama tidak dikira dua kali); pengeluar blok tidak mendapat apa-apa dengan menganjakkannya."}],
    ["ใช้ block.timestamp ตัดสินผล", "ผู้สร้างบล็อกเลื่อนเวลาได้หลายวินาที เส้นตายทั่วไปไม่เป็นไร แต่ถ้าไม่กี่วินาทีเปลี่ยนผลลัพธ์ได้ (การเทียบว่าเท่ากัน การจับรางวัล การปิดประมูล) ก็ถูกใช้โจมตีได้", "อย่าเทียบเวลาว่าเท่ากันหรือใช้เวลาตัดสินผู้ชนะ และเผื่อเวลาให้เส้นตายมากพอ", {"eq": "ตรงนี้เทียบเวลาด้วย == หรือ != ผู้สร้างบล็อกบังคับให้ตรงหรือเลี่ยงได้ง่าย", "eqSafe": "ตรงนี้เทียบเวลาด้วย == แต่เทียบกับ 0 (ยังไม่เคยตั้งค่า) หรือกับเวลาที่บันทึกไว้ครั้งก่อน (บล็อกเดียวกันไม่คำนวณซ้ำ) ผู้สร้างบล็อกปรับเวลาก็ไม่ได้ประโยชน์อะไร"}]);
  R["CC-24"] = L(
    ["0.8 以前的版本做加减乘没检查溢出", "0.8.0 以前，整数加减乘超出范围不会报错，而是悄悄绕回（例如 0 - 1 变成极大的数），余额、价格都可能被凭空改写。", "升级到 0.8 以上（自动检查），或用 SafeMath，或在运算前用 require 检查范围。", {"default": "{expr}", "user": "{expr} —— 参与计算的数由调用者直接传进来，结果写进了状态、或拿去做判断 / 当转账金额，前面又没有检查范围。", "userLocal": "{expr} —— 参与计算的数由调用者直接传进来，结果只在函数里用。", "userLocalLib": "{expr} —— 参与计算的数由调用者传进来，结果只在函数里用；这个项目别处用了 SafeMath / LowGasSafeMath 一类的检查库，这里直接写多半是有意的。", "state": "{expr} —— 结果写进了状态；参与计算的数不是调用者直接给的。", "stateLib": "{expr} —— 结果写进了状态，参与计算的数不是调用者直接给的；这个项目别处用了检查库，这里直接写多半是有意的，确认不会超出范围即可。", "local": "{expr} —— 结果只在函数里用，参与计算的数也不是调用者直接给的。", "localLib": "{expr} —— 结果只在函数里用，参与计算的数不是调用者直接给的；这个项目别处用了检查库，这里多半是有意的。", "comment": "{expr} —— 源码注释说明了这里为什么可以不检查：「{cm}」。请确认这个说法成立。", "conserved": "{expr} —— 同一个函数里先检查并从同一张表扣掉了同样的数量（总量不变），一般不会溢出。", "userAuth": "{expr} —— 数由调用者传进来，但这个函数只有有权限的人（或者带着有效签名的人）才能调用，不是谁都能填。"}],
    ["Unchecked arithmetic before Solidity 0.8", "Before 0.8.0, integer addition, subtraction and multiplication wrap around silently instead of failing (0 - 1 becomes a huge number), so balances or prices can be rewritten.", "Move to 0.8 or later (checked by default), use SafeMath, or require the bounds before the operation.", {"default": "{expr}", "user": "{expr} — a number the caller passes in directly goes into this calculation, and the result is written to state or used in a check / as an amount sent, with no range check first.", "userLocal": "{expr} — a number the caller passes in directly goes into this calculation; the result is only used inside the function.", "userLocalLib": "{expr} — a number from the caller goes in and the result is only used inside the function; this project uses a checked-math library such as SafeMath / LowGasSafeMath elsewhere, so writing it directly here is most likely deliberate.", "state": "{expr} — the result is written to state; the numbers are not passed in directly by the caller.", "stateLib": "{expr} — the result is written to state and the numbers are not passed in directly by the caller; this project uses a checked-math library elsewhere, so this is most likely deliberate: just confirm it stays in range.", "local": "{expr} — the result is only used inside the function and the numbers are not passed in directly by the caller.", "localLib": "{expr} — the result is only used inside the function, the numbers are not passed in directly by the caller, and this project uses a checked-math library elsewhere, so this is most likely deliberate.", "comment": "{expr} — a comment in the source explains why no check is needed here: “{cm}”. Confirm that the claim holds.", "conserved": "{expr} — the same function first checks and deducts the same amount from the same table (the total does not change), so this normally cannot overflow.", "userAuth": "{expr} — the number comes from the caller, but only authorised callers (or holders of a valid signature) can run this function, so not just anyone can choose it."}],
    ["Aritmetik tanpa semakan sebelum Solidity 0.8", "Sebelum 0.8.0, operasi tambah, tolak dan darab integer berbalik secara senyap dan bukannya gagal (0 - 1 menjadi nombor yang sangat besar), jadi baki atau harga boleh ditulis semula.", "Beralih ke 0.8 atau lebih baharu (disemak secara lalai), guna SafeMath, atau require had sebelum operasi.", {"default": "{expr}", "user": "{expr} — nombor yang dihantar terus oleh pemanggil digunakan dalam pengiraan ini, dan hasilnya ditulis ke keadaan atau digunakan dalam semakan / sebagai jumlah yang dihantar, tanpa semakan julat terlebih dahulu.", "userLocal": "{expr} — nombor yang dihantar terus oleh pemanggil digunakan dalam pengiraan ini; hasilnya hanya digunakan dalam fungsi.", "userLocalLib": "{expr} — nombor daripada pemanggil digunakan dan hasilnya hanya dalam fungsi; projek ini menggunakan pustaka matematik bersemak seperti SafeMath / LowGasSafeMath di tempat lain, jadi menulisnya terus di sini kemungkinan besar disengajakan.", "state": "{expr} — hasilnya ditulis ke keadaan; nombor yang digunakan tidak dihantar terus oleh pemanggil.", "stateLib": "{expr} — hasilnya ditulis ke keadaan dan nombornya tidak dihantar terus oleh pemanggil; projek ini menggunakan pustaka matematik bersemak di tempat lain, jadi ini kemungkinan besar disengajakan: cuma pastikan ia kekal dalam julat.", "local": "{expr} — hasilnya hanya digunakan dalam fungsi dan nombornya tidak dihantar terus oleh pemanggil.", "localLib": "{expr} — hasilnya hanya dalam fungsi, nombornya tidak dihantar terus oleh pemanggil, dan projek ini menggunakan pustaka matematik bersemak di tempat lain, jadi ini kemungkinan besar disengajakan.", "comment": "{expr} — komen dalam kod sumber menerangkan mengapa semakan tidak diperlukan di sini: “{cm}”. Pastikan dakwaan itu benar.", "conserved": "{expr} — fungsi yang sama terlebih dahulu menyemak dan menolak jumlah yang sama daripada jadual yang sama (jumlah keseluruhan tidak berubah), jadi ini biasanya tidak boleh melimpah.", "userAuth": "{expr} — nombor itu datang daripada pemanggil, tetapi hanya pemanggil yang dibenarkan (atau pemegang tandatangan yang sah) boleh menjalankan fungsi ini, jadi bukan sesiapa sahaja boleh memilihnya."}],
    ["การบวก ลบ คูณที่ไม่ตรวจ overflow ใน Solidity ก่อน 0.8", "ก่อน 0.8.0 การบวก ลบ คูณจำนวนเต็มที่เกินขอบเขตจะวนกลับแบบเงียบ ๆ แทนที่จะล้มเหลว (0 - 1 กลายเป็นตัวเลขมหาศาล) ยอดเงินหรือราคาจึงอาจถูกเขียนทับได้", "เปลี่ยนไปใช้ 0.8 ขึ้นไป (ตรวจให้อัตโนมัติ) ใช้ SafeMath หรือใช้ require ตรวจขอบเขตก่อนคำนวณ", {"default": "{expr}", "user": "{expr} — ตัวเลขที่ใช้คำนวณมาจากพารามิเตอร์ที่ผู้เรียกส่งเข้ามาโดยตรง ผลถูกเขียนลง state หรือใช้ตัดสินเงื่อนไข / เป็นจำนวนที่โอน โดยไม่ได้ตรวจขอบเขตก่อน", "userLocal": "{expr} — ตัวเลขที่ใช้คำนวณมาจากผู้เรียกโดยตรง แต่ผลใช้อยู่แค่ภายในฟังก์ชัน", "userLocalLib": "{expr} — ตัวเลขมาจากผู้เรียก ผลใช้อยู่แค่ภายในฟังก์ชัน และโปรเจกต์นี้ใช้ไลบรารีตรวจ overflow อย่าง SafeMath / LowGasSafeMath ในส่วนอื่น การเขียนตรง ๆ ตรงนี้จึงน่าจะตั้งใจ", "state": "{expr} — ผลถูกเขียนลง state ตัวเลขที่ใช้คำนวณไม่ได้มาจากผู้เรียกโดยตรง", "stateLib": "{expr} — ผลถูกเขียนลง state ตัวเลขไม่ได้มาจากผู้เรียกโดยตรง และโปรเจกต์นี้ใช้ไลบรารีตรวจ overflow ในส่วนอื่น การเขียนตรง ๆ ตรงนี้จึงน่าจะตั้งใจ แค่ยืนยันว่าค่าไม่เกินขอบเขต", "local": "{expr} — ผลใช้อยู่แค่ภายในฟังก์ชัน และตัวเลขไม่ได้มาจากผู้เรียกโดยตรง", "localLib": "{expr} — ผลใช้อยู่แค่ภายในฟังก์ชัน ตัวเลขไม่ได้มาจากผู้เรียกโดยตรง และโปรเจกต์นี้ใช้ไลบรารีตรวจ overflow ในส่วนอื่น จึงน่าจะตั้งใจ", "comment": "{expr} — คอมเมนต์ในซอร์สโค้ดอธิบายว่าทำไมตรงนี้ไม่ต้องตรวจ: “{cm}” โปรดยืนยันว่าคำอธิบายนี้ถูกต้อง", "conserved": "{expr} — ในฟังก์ชันเดียวกันได้ตรวจและหักจำนวนเท่ากันออกจากตารางเดียวกันไปก่อนแล้ว (ยอดรวมไม่เปลี่ยน) ปกติจึงไม่ overflow", "userAuth": "{expr} — ตัวเลขมาจากผู้เรียก แต่ฟังก์ชันนี้เรียกได้เฉพาะผู้มีสิทธิ์ (หรือผู้ถือลายเซ็นที่ถูกต้อง) จึงไม่ใช่ใครก็กำหนดได้"}]);
  R["CC-25"] = L(
    ["unchecked 块里的计算不检查溢出", "unchecked 里关掉了 0.8 的自动溢出检查，前面没有把范围确认好的话，结果会悄悄绕回。", "确认块里每个运算前面都有范围检查；没有把握就去掉 unchecked。", {"default": "{expr}", "user": "{expr} —— unchecked 块里用了调用者直接给的数，结果写进了状态。", "comment": "{expr} —— 源码注释说明了理由：「{cm}」"}],
    ["Arithmetic inside unchecked is not overflow-checked", "unchecked turns off the automatic overflow checks of 0.8; if the range was not established beforehand, results wrap around silently.", "Make sure every operation in the block is preceded by a range check, or drop unchecked.", {"default": "{expr}", "user": "{expr} — inside unchecked, a number passed in directly by the caller is used and the result is written to state.", "comment": "{expr} — a comment in the source explains why: “{cm}”"}],
    ["Aritmetik dalam unchecked tidak disemak limpahan", "unchecked mematikan semakan limpahan automatik 0.8; jika julat tidak dipastikan terlebih dahulu, hasilnya berbalik secara senyap.", "Pastikan setiap operasi dalam blok didahului semakan julat, atau buang unchecked.", {"default": "{expr}", "user": "{expr} — dalam unchecked, nombor yang dihantar terus oleh pemanggil digunakan dan hasilnya ditulis ke keadaan.", "comment": "{expr} — komen dalam kod sumber menerangkan sebabnya: “{cm}”"}],
    ["การคำนวณใน unchecked ไม่ตรวจ overflow", "unchecked ปิดการตรวจ overflow อัตโนมัติของ 0.8 ถ้าไม่ได้ตรวจขอบเขตไว้ก่อน ผลจะวนกลับแบบเงียบ ๆ", "ตรวจให้แน่ใจว่าทุกการคำนวณในบล็อกมีการตรวจขอบเขตนำหน้า ถ้าไม่มั่นใจให้เอา unchecked ออก", {"default": "{expr}", "user": "{expr} — ใน unchecked ใช้ตัวเลขที่ผู้เรียกส่งมาโดยตรง และผลถูกเขียนลง state", "comment": "{expr} — คอมเมนต์ในซอร์สโค้ดอธิบายเหตุผลไว้: “{cm}”"}]);
  R["CC-26"] = L(
    ["先除后乘，精度丢失", "Solidity 只有整数，除法会把小数直接砍掉；先除再乘，砍掉的误差会被放大，算出的奖励、手续费、份额可能少很多甚至变成 0。", "先乘后除，必要时用 mulDiv 之类的高精度函数。", {"default": "{expr}", "ro": "{expr} —— 在只读函数里（只影响算出来给人看的数）。"}],
    ["Division before multiplication loses precision", "Solidity only has integers, so division drops the remainder. Dividing first and multiplying afterwards magnifies that error; rewards, fees or shares can come out far too small or even 0.", "Multiply first and divide last; use a mulDiv-style helper where needed.", {"default": "{expr}", "ro": "{expr} — in a read-only function (only the number it reports is affected)."}],
    ["Bahagi sebelum darab menghilangkan ketepatan", "Solidity hanya ada integer, jadi pembahagian membuang baki. Membahagi dahulu dan mendarab kemudian membesarkan ralat itu; ganjaran, yuran atau bahagian boleh menjadi jauh lebih kecil atau 0.", "Darab dahulu dan bahagi paling akhir; guna fungsi seperti mulDiv jika perlu.", {"default": "{expr}", "ro": "{expr} — dalam fungsi baca sahaja (hanya nombor yang dilaporkan terjejas)."}],
    ["หารก่อนคูณ ทำให้ความแม่นยำหาย", "Solidity มีแต่จำนวนเต็ม การหารจึงตัดเศษทิ้ง ถ้าหารก่อนแล้วค่อยคูณ ความคลาดเคลื่อนจะถูกขยาย รางวัล ค่าธรรมเนียม หรือส่วนแบ่งที่คำนวณได้อาจน้อยลงมากหรือกลายเป็น 0", "คูณก่อนแล้วค่อยหาร ถ้าจำเป็นให้ใช้ฟังก์ชันความแม่นยำสูงอย่าง mulDiv", {"default": "{expr}", "ro": "{expr} — อยู่ในฟังก์ชันอ่านอย่างเดียว (กระทบแค่ตัวเลขที่คำนวณไปแสดง)"}]);
  R["CC-27"] = L(
    ["直接用交易池的现货价格（getReserves / slot0）", "池子里的储备量在同一笔交易里就能被大额买卖（闪电贷）拉高或砸低，按这个价格算抵押、借款、兑换，会被人一笔交易套走资金。", "用时间加权价格（TWAP）或去中心化预言机（如 Chainlink），并检查价格偏离。", {}],
    ["Pool spot price used directly (getReserves / slot0)", "Pool reserves can be pushed up or down within a single transaction by a large trade or a flash loan. Valuing collateral, loans or swaps at that price lets someone drain funds in one transaction.", "Use a time-weighted price (TWAP) or a decentralized oracle such as Chainlink, and check for price deviation.", {}],
    ["Harga semasa kolam digunakan terus (getReserves / slot0)", "Rizab kolam boleh dinaikkan atau dijatuhkan dalam satu transaksi melalui dagangan besar atau pinjaman kilat. Menilai cagaran, pinjaman atau pertukaran pada harga itu membolehkan seseorang mengosongkan dana dalam satu transaksi.", "Guna harga purata berwajaran masa (TWAP) atau oracle terdesentralisasi seperti Chainlink, dan semak sisihan harga.", {}],
    ["ใช้ราคาปัจจุบันของพูลตรง ๆ (getReserves / slot0)", "ปริมาณสำรองในพูลถูกดันขึ้นหรือกดลงได้ภายในธุรกรรมเดียวด้วยการซื้อขายก้อนใหญ่หรือ flash loan ถ้าประเมินหลักประกัน เงินกู้ หรือการแลกเปลี่ยนด้วยราคานี้ อาจถูกดูดเงินออกไปได้ในธุรกรรมเดียว", "ใช้ราคาเฉลี่ยถ่วงน้ำหนักตามเวลา (TWAP) หรือ oracle แบบกระจายศูนย์อย่าง Chainlink และตรวจการเบี่ยงเบนของราคา", {}]);
  R["CC-28"] = L(
    ["用合约自己的余额算价格或份额", "任何人都可以直接往合约转币来改变 balanceOf(address(this)) / address(this).balance，从而操纵份额价格（常见的\"捐款抬价\"攻击，后来存钱的人可能拿到 0 份）。", "用内部记账（自己记的总资产）代替余额；金库类合约按 ERC4626 的虚拟份额 / 偏移做法处理。", {}],
    ["Contract balance used to price shares or assets", "Anyone can send tokens straight to the contract to change balanceOf(address(this)) / address(this).balance and so move the share price (the well-known donation attack, where later depositors can receive 0 shares).", "Track assets with internal accounting instead of the raw balance; for vaults, apply the ERC4626 virtual-shares / offset approach.", {}],
    ["Baki kontrak digunakan untuk menilai bahagian atau aset", "Sesiapa sahaja boleh menghantar token terus ke kontrak untuk mengubah balanceOf(address(this)) / address(this).balance dan seterusnya menggerakkan harga bahagian (serangan derma yang terkenal, di mana pendeposit kemudian boleh menerima 0 bahagian).", "Jejak aset dengan perakaunan dalaman, bukan baki mentah; untuk vault, guna pendekatan bahagian maya / ofset ERC4626.", {}],
    ["ใช้ยอดคงเหลือของคอน⁠แทรก⁠ต์เองไปคำนวณราคาหรือส่วนแบ่ง", "ใครก็ส่งโทเคนตรงเข้าคอน⁠แทรก⁠ต์เพื่อเปลี่ยน balanceOf(address(this)) / address(this).balance ได้ แล้วขยับราคาของส่วนแบ่ง (การโจมตีด้วยการบริจาคที่รู้จักกันดี คนที่ฝากทีหลังอาจได้ 0 ส่วนแบ่ง)", "บันทึกบัญชีทรัพย์สินเองภายในแทนการอ่านยอดตรง ๆ สำหรับ vault ให้ใช้วิธี virtual shares / offset ของ ERC4626", {}]);
  R["CC-29"] = L(
    ["预言机价格没检查新旧和正负", "喂价可能停更、延迟或返回 0 / 负数；不检查 updatedAt 和 answer 就直接用，会按错误价格清算、借贷或兑换。", "检查 answer > 0，检查 block.timestamp - updatedAt 不超过允许的时长；不要再用 latestAnswer。", {"round": "没检查：{missing}", "latestAnswer": "latestAnswer 已不建议使用，它不返回更新时间。"}],
    ["Oracle price not checked for staleness or sign", "Price feeds can stall, lag or return 0 / negative values. Using answer without checking updatedAt and the sign can liquidate, lend or swap at a wrong price.", "Check answer > 0 and that block.timestamp - updatedAt is within the allowed window; stop using latestAnswer.", {"round": "Not checked: {missing}", "latestAnswer": "latestAnswer is deprecated and returns no update time."}],
    ["Harga oracle tidak disemak untuk kebaruan atau tanda", "Suapan harga boleh terhenti, lewat atau memulangkan 0 / nilai negatif. Menggunakan answer tanpa menyemak updatedAt dan tandanya boleh menyebabkan pembubaran, pinjaman atau pertukaran pada harga yang salah.", "Semak answer > 0 dan block.timestamp - updatedAt berada dalam tempoh yang dibenarkan; berhenti menggunakan latestAnswer.", {"round": "Tidak disemak: {missing}", "latestAnswer": "latestAnswer sudah tidak digalakkan dan tidak memulangkan masa kemas kini."}],
    ["ไม่ตรวจว่าราคาจาก oracle เก่าเกินไปหรือติดลบ", "ฟีดราคาอาจหยุดอัปเดต ล่าช้า หรือคืนค่า 0 / ค่าติดลบ ถ้าใช้ answer โดยไม่ตรวจ updatedAt และเครื่องหมาย อาจเกิดการชำระบัญชี การกู้ หรือการแลกที่ราคาผิด", "ตรวจ answer > 0 และตรวจว่า block.timestamp - updatedAt ไม่เกินช่วงที่ยอมรับได้ และเลิกใช้ latestAnswer", {"round": "ยังไม่ได้ตรวจ: {missing}", "latestAnswer": "latestAnswer ไม่แนะนำให้ใช้แล้ว และไม่คืนเวลาที่อัปเดต"}]);
  R["CC-30"] = L(
    ["兑换 / 加减流动性没设最小到账，或截止时间写成当前时间", "最小到账写 0，夹子机器人可以在你前后各下一单，把价格拉到最差再让你成交；截止时间写 block.timestamp 等于没有截止时间，交易可以被扣着，等价格变差再执行。", "最小到账按报价减去可接受的滑点，由调用者传入；截止时间由调用者传入一个真实的时间点。", {"swap": "最小到账写的是 0。", "liq": "最小数量都写的是 0。", "deadline": "截止时间用的是 block.timestamp。"}],
    ["Swap or liquidity call without minimum output, or with deadline = now", "With a minimum output of 0, a sandwich bot can trade right before and after you and fill you at the worst price. A deadline of block.timestamp is no deadline at all; the transaction can be held and executed later at a worse price.", "Let the caller pass a minimum output (quote minus acceptable slippage) and a real deadline.", {"swap": "The minimum output is 0.", "liq": "The minimum amounts are 0.", "deadline": "The deadline is block.timestamp."}],
    ["Pertukaran atau kecairan tanpa output minimum, atau tarikh akhir = sekarang", "Dengan output minimum 0, bot sandwic boleh berdagang sejurus sebelum dan selepas anda dan melaksanakan transaksi anda pada harga paling teruk. Tarikh akhir block.timestamp bermakna tiada tarikh akhir; transaksi boleh ditahan dan dilaksanakan kemudian pada harga lebih buruk.", "Biar pemanggil menghantar output minimum (sebut harga tolak gelinciran yang boleh diterima) dan tarikh akhir yang sebenar.", {"swap": "Output minimum ialah 0.", "liq": "Jumlah minimum ialah 0.", "deadline": "Tarikh akhir ialah block.timestamp."}],
    ["สวอป / เพิ่มถอนสภาพคล่องโดยไม่ตั้งยอดขั้นต่ำ หรือตั้งเส้นตายเป็นเวลาปัจจุบัน", "ถ้ายอดขั้นต่ำเป็น 0 บอตแซนด์วิชจะซื้อขายตัดหน้าและตามหลังคุณ แล้วให้คุณได้ราคาแย่ที่สุด ส่วนเส้นตาย block.timestamp เท่ากับไม่มีเส้นตาย ธุรกรรมอาจถูกกักไว้แล้วดำเนินการทีหลังตอนราคาแย่ลง", "ให้ผู้เรียกส่งยอดขั้นต่ำ (ราคาที่เสนอหักด้วย slippage ที่ยอมรับได้) และเส้นตายที่เป็นเวลาจริงเข้ามา", {"swap": "ยอดขั้นต่ำที่ต้องได้คือ 0", "liq": "จำนวนขั้นต่ำทั้งหมดเป็น 0", "deadline": "เส้นตายใช้ block.timestamp"}]);
  R["CC-31"] = L(
    ["关键地址没检查是不是零地址", "管理员、收款方、预言机这类地址一旦设成 0x0，钱会被转进黑洞，或者再也没人能管理这个合约。", "赋值前加 require(addr != address(0))。", {"default": "{v} = {p}"}],
    ["Critical address not checked for zero", "If an admin, payout or oracle address is set to 0x0, funds go to a burn address or nobody can manage the contract any more.", "Add require(addr != address(0)) before assigning.", {"default": "{v} = {p}"}],
    ["Alamat penting tidak disemak untuk sifar", "Jika alamat pentadbir, penerima atau oracle ditetapkan kepada 0x0, dana akan dihantar ke alamat musnah atau tiada sesiapa lagi boleh mengurus kontrak.", "Tambah require(addr != address(0)) sebelum menetapkan.", {"default": "{v} = {p}"}],
    ["ไม่ตรวจว่าที่อยู่สำคัญเป็นที่อยู่ศูนย์หรือไม่", "ถ้าที่อยู่ของผู้ดูแล ผู้รับเงิน หรือ oracle ถูกตั้งเป็น 0x0 เงินจะถูกส่งไปยังที่อยู่ที่ไม่มีใครใช้ได้ หรือไม่มีใครดูแลคอน⁠แทรก⁠ต์ได้อีก", "ใส่ require(addr != address(0)) ก่อนกำหนดค่า", {"default": "{v} = {p}"}]);
  R["CC-32"] = L(
    ["签名校验有缺口", "自己写的签名校验常漏几样：签名内容里没带链编号（同一签名能拿到别的链上用）、没有一次性编号（同一签名能反复用）、ecrecover 失败返回 0 地址没检查、s 值没限制（签名能被改写成另一份有效签名）。", "用 OpenZeppelin 的 ECDSA + EIP712，签名内容带上 chainid、合约地址和 nonce，用过就作废。", {"default": "缺：{missing}"}],
    ["Signature verification has gaps", "Hand-written signature checks often miss something: no chain id in the signed data (the signature works on other chains), no nonce (it can be reused), no check that ecrecover returned 0, and no bound on s (the signature can be rewritten into another valid one).", "Use OpenZeppelin ECDSA with EIP712; include chainid, the contract address and a nonce, and mark each signature as used.", {"default": "Missing: {missing}"}],
    ["Pengesahan tandatangan mempunyai kekurangan", "Semakan tandatangan buatan sendiri sering terlepas sesuatu: tiada ID rantaian dalam data yang ditandatangani (tandatangan berfungsi di rantaian lain), tiada nonce (ia boleh diguna semula), tiada semakan jika ecrecover memulangkan 0, dan tiada had pada s (tandatangan boleh diubah menjadi tandatangan sah yang lain).", "Guna ECDSA OpenZeppelin bersama EIP712; sertakan chainid, alamat kontrak dan nonce, dan tandakan setiap tandatangan sebagai sudah digunakan.", {"default": "Kurang: {missing}"}],
    ["การตรวจลายเซ็นมีช่องโหว่", "การตรวจลายเซ็นที่เขียนเองมักขาดบางอย่าง: ข้อมูลที่เซ็นไม่มี chain id (นำลายเซ็นไปใช้บนเชนอื่นได้) ไม่มี nonce (ใช้ซ้ำได้) ไม่ตรวจกรณี ecrecover คืนที่อยู่ 0 และไม่จำกัดค่า s (ลายเซ็นถูกแปลงเป็นอีกลายเซ็นที่ใช้ได้)", "ใช้ ECDSA ของ OpenZeppelin ร่วมกับ EIP712 ใส่ chainid ที่อยู่คอน⁠แทรก⁠ต์ และ nonce ลงในข้อมูลที่เซ็น และทำเครื่องหมายว่าลายเซ็นแต่ละอันใช้ไปแล้ว", {"default": "ขาด: {missing}"}]);
  R["CC-33"] = L(
    ["abi.encodePacked 把两个变长参数挨着拼再哈希", "两个变长参数直接拼接没有分隔，(\"ab\",\"c\") 和 (\"a\",\"bc\") 拼出来一样、哈希也一样，可以被用来冒充别人的登记或签名。", "改用 abi.encode，或在中间加入固定长度的分隔 / 长度。", {"default": "{a} 和 {b}"}],
    ["abi.encodePacked hashes two variable-length values side by side", "Packed variable-length values have no separator: (\"ab\",\"c\") and (\"a\",\"bc\") encode the same and hash the same, which can be used to impersonate someone else’s registration or signature.", "Use abi.encode, or put a fixed-length separator / length between them.", {"default": "{a} and {b}"}],
    ["abi.encodePacked mencincang dua nilai panjang berubah bersebelahan", "Nilai panjang berubah yang dipadatkan tiada pemisah: (\"ab\",\"c\") dan (\"a\",\"bc\") menghasilkan pengekodan dan cincangan yang sama, yang boleh digunakan untuk menyamar sebagai pendaftaran atau tandatangan orang lain.", "Guna abi.encode, atau letakkan pemisah / panjang tetap di antaranya.", {"default": "{a} dan {b}"}],
    ["abi.encodePacked ต่อค่าที่ยาวไม่คงที่สองค่าติดกันแล้วนำไปแฮช", "ค่าที่ยาวไม่คงที่เมื่อต่อแบบ packed จะไม่มีตัวคั่น (\"ab\",\"c\") กับ (\"a\",\"bc\") ได้ผลเหมือนกันและแฮชเหมือนกัน จึงใช้ปลอมเป็นการลงทะเบียนหรือลายเซ็นของคนอื่นได้", "ใช้ abi.encode หรือใส่ตัวคั่น / ความยาวที่คงที่ไว้ระหว่างค่า", {"default": "{a} กับ {b}"}]);
  R["CC-34"] = L(
    ["没有上限的循环 / 会一直变大的数组", "循环次数跟着存储里的名单或调用者给的数字走，越多 gas 越高，迟早超过区块上限，函数从此调用不了；一次清空超大数组也一样。", "给循环设上限、分批处理，或改成每个人自己处理自己的那份。", {"state": "循环次数取决于存储里的数据。", "param": "循环次数由调用者自己给的参数决定（gas 由调用者自己付，只影响他自己的这笔交易）。", "grow": "谁都能调用的函数在循环里往存储数组里加数据。", "reset": "一次清空会一直变大的数组 {v}。"}],
    ["Unbounded loop or ever-growing array", "The loop runs once per entry in a stored list or per caller-supplied count. As it grows, gas grows until it exceeds the block limit and the function can no longer run; clearing a huge array at once has the same effect.", "Bound the loop and process in batches, or let each user handle their own share.", {"state": "The loop count depends on stored data.", "param": "The loop count comes from the caller’s own argument (the caller pays the gas, so it only affects their own transaction).", "grow": "A function anyone can call pushes to a storage array inside a loop.", "reset": "Clears the ever-growing array {v} in one go."}],
    ["Gelung tanpa had atau tatasusunan yang terus membesar", "Gelung berjalan sekali bagi setiap entri dalam senarai yang disimpan atau mengikut kiraan yang diberi pemanggil. Apabila ia membesar, gas meningkat sehingga melebihi had blok dan fungsi tidak lagi boleh dijalankan; mengosongkan tatasusunan yang sangat besar sekali gus memberi kesan yang sama.", "Hadkan gelung dan proses secara berkelompok, atau biar setiap pengguna mengurus bahagian sendiri.", {"state": "Bilangan gelung bergantung pada data yang disimpan.", "param": "Bilangan gelung datang daripada argumen pemanggil sendiri (pemanggil membayar gas, jadi ia hanya menjejaskan transaksinya sendiri).", "grow": "Fungsi yang boleh dipanggil sesiapa sahaja menambah data ke tatasusunan storan di dalam gelung.", "reset": "Mengosongkan tatasusunan {v} yang terus membesar sekali gus."}],
    ["ลูปที่ไม่มีขีดจำกัด / array ที่โตขึ้นเรื่อย ๆ", "จำนวนรอบของลูปขึ้นกับรายชื่อใน storage หรือตัวเลขที่ผู้เรียกให้มา ยิ่งมาก gas ยิ่งสูง จนเกิน gas limit ของบล็อกในที่สุดและฟังก์ชันจะเรียกไม่ได้อีก การล้าง array ขนาดใหญ่ในครั้งเดียวก็เช่นกัน", "จำกัดจำนวนรอบและทำเป็นชุด หรือให้ผู้ใช้แต่ละคนจัดการส่วนของตัวเอง", {"state": "จำนวนรอบขึ้นกับข้อมูลใน storage", "param": "จำนวนรอบมาจากพารามิเตอร์ของผู้เรียกเอง (ผู้เรียกจ่าย gas เอง จึงกระทบแค่ธุรกรรมของตัวเอง)", "grow": "ฟังก์ชันที่ใครก็เรียกได้ เพิ่มข้อมูลลง array ใน storage ภายในลูป", "reset": "ล้าง array {v} ที่โตขึ้นเรื่อย ๆ ในครั้งเดียว"}]);
  R["CC-35"] = L(
    ["approve 直接改额度，可被抢跑", "把授权额度从 X 改成 Y 时，对方可以抢在前面先花掉 X，等改完再花 Y，一共花了 X+Y。", "提供 increaseAllowance / decreaseAllowance，或要求先改成 0 再改成新值。", {}],
    ["approve overwrites the allowance and can be front-run", "When an allowance changes from X to Y, the spender can spend X just before the change and Y right after, X+Y in total.", "Offer increaseAllowance / decreaseAllowance, or require resetting to 0 before setting a new value.", {}],
    ["approve menimpa elaun dan boleh didahului (front-run)", "Apabila elaun berubah daripada X kepada Y, pembelanja boleh membelanjakan X sejurus sebelum perubahan dan Y sejurus selepasnya, X+Y kesemuanya.", "Sediakan increaseAllowance / decreaseAllowance, atau wajibkan set semula kepada 0 sebelum menetapkan nilai baharu.", {}],
    ["approve เขียนทับวงเงินตรง ๆ อาจถูกตัดหน้า", "เมื่อเปลี่ยนวงเงินอนุมัติจาก X เป็น Y ผู้ใช้วงเงินอาจใช้ X ตัดหน้าก่อนการเปลี่ยน แล้วใช้ Y ต่อหลังเปลี่ยน รวมเป็น X+Y", "มี increaseAllowance / decreaseAllowance ให้ใช้ หรือบังคับให้ตั้งเป็น 0 ก่อนแล้วจึงตั้งค่าใหม่", {}]);
  R["CC-36"] = L(
    ["明文提交答案就领奖，会被抢跑", "答案一发到网络上就公开了，别人看到后用更高的手续费抢先提交同样的答案，把奖拿走。", "改成先提交答案的哈希（commit），过几个区块再揭晓（reveal）。", {}],
    ["Submitting the answer in plain text pays out and can be front-run", "Once the answer hits the network it is public; someone can copy it with a higher fee, get included first and take the prize.", "Use commit-reveal: submit a hash of the answer first and reveal it a few blocks later.", {}],
    ["Menghantar jawapan dalam teks biasa membayar ganjaran dan boleh didahului", "Sebaik jawapan masuk ke rangkaian, ia menjadi awam; seseorang boleh menyalinnya dengan yuran lebih tinggi, dimasukkan dahulu dan mengambil hadiah.", "Guna commit-reveal: hantar cincangan jawapan dahulu dan dedahkan beberapa blok kemudian.", {}],
    ["ส่งคำตอบแบบข้อความธรรมดาแล้วรับรางวัล อาจถูกตัดหน้า", "ทันทีที่คำตอบเข้าสู่เครือข่าย ทุกคนก็เห็น คนอื่นอาจลอกคำตอบแล้วจ่ายค่าธรรมเนียมสูงกว่าเพื่อให้ถูกบรรจุก่อน แล้วเอารางวัลไป", "ใช้ commit-reveal: ส่งแฮชของคำตอบก่อน แล้วเปิดเผยคำตอบในอีกไม่กี่บล็อกถัดไป", {}]);
  R["CC-37"] = L(
    ["编译器版本没锁定（浮动 pragma）", "^ / >= 这种写法允许用不同版本编译，测试时用的版本和上线时用的可能不一样，带进新版本的问题或旧版本的 bug。", "锁定成一个确定的版本，例如 pragma solidity 0.8.28;（库可以保留范围）。", {"none": "这个文件没写 pragma solidity。", "float": "写的是：{v}"}],
    ["Compiler version not pinned (floating pragma)", "^ or >= lets the code compile with different versions, so the version you tested may not be the one deployed, bringing in new issues or old bugs.", "Pin one exact version, e.g. pragma solidity 0.8.28; (libraries may keep a range).", {"none": "This file has no pragma solidity.", "float": "It says: {v}"}],
    ["Versi pengkompil tidak dikunci (pragma terapung)", "^ atau >= membolehkan kod dikompil dengan versi berbeza, jadi versi yang diuji mungkin bukan versi yang di-deploy, membawa masalah baharu atau pepijat lama.", "Kunci satu versi tepat, contohnya pragma solidity 0.8.28; (pustaka boleh mengekalkan julat).", {"none": "Fail ini tiada pragma solidity.", "float": "Ia menulis: {v}"}],
    ["ไม่ล็อกรุ่นคอมไพเลอร์ (floating pragma)", "^ หรือ >= ทำให้คอมไพล์ด้วยรุ่นต่างกันได้ รุ่นที่ใช้ทดสอบจึงอาจไม่ใช่รุ่นที่ deploy จริง และอาจพาปัญหาใหม่หรือบั๊กเก่าเข้ามา", "ล็อกเป็นรุ่นเดียวที่แน่นอน เช่น pragma solidity 0.8.28; (library ใช้ช่วงรุ่นได้)", {"none": "ไฟล์นี้ไม่มี pragma solidity", "float": "เขียนไว้ว่า: {v}"}]);
  R["CC-38"] = L(
    ["编译器版本太老", "0.8.0 以前没有自动溢出检查，也缺少很多后来修好的问题；EthTrust 安全等级要求用 0.8.0 以上（0.3 以下连 bug 都没人记录）。", "升级到较新的 0.8.x 版本并重新测试。", {"default": "允许的最低版本：{v}"}],
    ["Compiler version is outdated", "Versions before 0.8.0 have no built-in overflow checks and miss many later fixes; EthTrust asks for 0.8.0 or later (below 0.3 bugs are not even tracked).", "Move to a recent 0.8.x release and test again.", {"default": "Lowest allowed version: {v}"}],
    ["Versi pengkompil sudah lapuk", "Versi sebelum 0.8.0 tiada semakan limpahan terbina dan terlepas banyak pembaikan kemudian; EthTrust meminta 0.8.0 atau lebih baharu (di bawah 0.3 pepijat pun tidak dijejak).", "Beralih ke keluaran 0.8.x terkini dan uji semula.", {"default": "Versi terendah yang dibenarkan: {v}"}],
    ["รุ่นคอมไพเลอร์เก่าเกินไป", "รุ่นก่อน 0.8.0 ไม่มีการตรวจ overflow ในตัว และขาดการแก้ไขอีกมากที่มีในรุ่นหลัง EthTrust กำหนดให้ใช้ 0.8.0 ขึ้นไป (ต่ำกว่า 0.3 ไม่มีใครบันทึกบั๊กไว้ด้วยซ้ำ)", "เปลี่ยนไปใช้รุ่น 0.8.x ล่าสุดแล้วทดสอบใหม่", {"default": "รุ่นต่ำสุดที่อนุญาต: {v}"}]);
  R["CC-39"] = L(
    ["这个编译器版本有官方公布的已知 bug", "Solidity 官方的 bug 表列出了每个版本已知会编译出错的情况。有的只在特定写法或编译设置下出现：按源码能确认用到的标为\"命中\"，其余要看用法或编译设置。", "改用更新的版本（例如范围内 bug 最少的 {best}，或最新的 0.8.x），并逐条确认下面列出的 bug 与你的写法无关。", {"default": "{v} 版共 {total} 个已知 bug：源码特征命中 {nc} 个，要看用法或编译设置的 {np} 个。"}],
    ["This compiler version has officially listed bugs", "The official Solidity bug list records, for each version, cases where the compiler produces wrong code. Some only appear with certain code or settings: those confirmed by features in your source are marked as matched, the rest depend on usage or settings.", "Use a newer version (for example {best}, the one with the fewest bugs in your range, or the latest 0.8.x) and confirm each listed bug does not apply.", {"default": "{v} has {total} known bugs: {nc} matched by source features, {np} depending on usage or compiler settings."}],
    ["Versi pengkompil ini mempunyai pepijat yang disenaraikan secara rasmi", "Senarai pepijat rasmi Solidity merekodkan, bagi setiap versi, keadaan di mana pengkompil menghasilkan kod yang salah. Sesetengahnya hanya muncul dengan kod atau tetapan tertentu: yang disahkan oleh ciri dalam kod sumber anda ditanda sebagai sepadan, selebihnya bergantung pada penggunaan atau tetapan.", "Guna versi lebih baharu (contohnya {best}, yang paling sedikit pepijat dalam julat anda, atau 0.8.x terkini) dan sahkan setiap pepijat yang disenaraikan tidak berkaitan.", {"default": "{v} mempunyai {total} pepijat diketahui: {nc} sepadan dengan ciri kod sumber, {np} bergantung pada penggunaan atau tetapan pengkompil."}],
    ["คอมไพเลอร์รุ่นนี้มีบั๊กที่ประกาศอย่างเป็นทางการ", "บัญชีบั๊กทางการของ Solidity บันทึกไว้ว่าแต่ละรุ่นคอมไพล์โค้ดผิดในกรณีใดบ้าง บางกรณีเกิดเฉพาะกับรูปแบบโค้ดหรือการตั้งค่าคอมไพล์บางแบบ กรณีที่ยืนยันได้จากลักษณะของซอร์สโค้ดจะถูกทำเครื่องหมายว่า “ตรงกัน” ที่เหลือขึ้นกับการใช้งานหรือการตั้งค่า", "ใช้รุ่นที่ใหม่กว่า (เช่น {best} ซึ่งมีบั๊กน้อยที่สุดในช่วงรุ่นของคุณ หรือ 0.8.x ล่าสุด) และยืนยันทีละข้อว่าบั๊กที่ระบุไม่เกี่ยวกับโค้ดของคุณ", {"default": "รุ่น {v} มีบั๊กที่รู้จัก {total} ข้อ: ตรงกับลักษณะของซอร์สโค้ด {nc} ข้อ ขึ้นกับการใช้งานหรือการตั้งค่าคอมไพเลอร์ {np} ข้อ"}]);
  R["CC-40"] = L(
    ["用了内联汇编", "assembly 绕过了 Solidity 的类型和安全检查，写错了编译器也不会提醒；EthTrust [S] 要求没有汇编，除非有专门的说明和复核。", "能用 Solidity 写的就不用汇编；必须用时写清楚说明，并请人复核。", {}],
    ["Inline assembly used", "assembly bypasses Solidity’s type and safety checks, and mistakes get no compiler warning. EthTrust [S] asks for no assembly unless it is documented and reviewed.", "Prefer plain Solidity; where assembly is required, document it and have it reviewed.", {}],
    ["Assembly sebaris digunakan", "assembly memintas semakan jenis dan keselamatan Solidity, dan kesilapan tidak diberi amaran oleh pengkompil. EthTrust [S] meminta tiada assembly kecuali didokumenkan dan disemak.", "Utamakan Solidity biasa; jika assembly diperlukan, dokumenkannya dan minta ia disemak.", {}],
    ["ใช้ inline assembly", "assembly ข้ามการตรวจชนิดข้อมูลและความปลอดภัยของ Solidity ถ้าเขียนผิดคอมไพเลอร์ก็ไม่เตือน EthTrust [S] ขอให้ไม่มี assembly เว้นแต่มีเอกสารอธิบายและผ่านการรีวิว", "ถ้าเขียนด้วย Solidity ได้ก็ไม่ต้องใช้ assembly ถ้าจำเป็นต้องใช้ ให้เขียนคำอธิบายไว้และให้คนอื่นรีวิว", {}]);
  R["CC-41"] = L(
    ["用了 CREATE2", "CREATE2 的地址可以提前算出来，同一个地址以后还可能被部署成不同的代码；依赖\"这个地址上的代码不会变\"的逻辑会被骗。", "确认 salt 和部署代码都受控，不要把预先算出的地址当成可信身份。", {}],
    ["CREATE2 used", "CREATE2 addresses can be computed in advance, and the same address may later hold different code. Logic that assumes the code at that address never changes can be fooled.", "Keep the salt and init code under control, and do not treat a precomputed address as a trusted identity.", {}],
    ["CREATE2 digunakan", "Alamat CREATE2 boleh dikira terlebih dahulu, dan alamat yang sama mungkin kemudian mengandungi kod berbeza. Logik yang menganggap kod di alamat itu tidak berubah boleh diperdaya.", "Pastikan salt dan kod permulaan dikawal, dan jangan anggap alamat yang dikira awal sebagai identiti yang dipercayai.", {}],
    ["ใช้ CREATE2", "ที่อยู่ของ CREATE2 คำนวณล่วงหน้าได้ และที่อยู่เดียวกันอาจถูก deploy เป็นโค้ดอื่นในภายหลัง ตรรกะที่ถือว่าโค้ดที่ที่อยู่นั้นจะไม่เปลี่ยน อาจถูกหลอกได้", "ควบคุม salt และโค้ดที่ใช้ deploy ให้ดี และอย่าถือว่าที่อยู่ที่คำนวณไว้ล่วงหน้าเป็นตัวตนที่เชื่อถือได้", {}]);
  R["CC-42"] = L(
    ["判断余额\"正好等于\"某个数", "任何人都能直接往合约或地址转一点币，让余额永远对不上这个数，依赖它的功能就卡住了。", "改用 >= 或 <= 比较，或用内部记账代替余额。", {}],
    ["Balance compared for exact equality", "Anyone can send a small amount straight to the contract or address so the balance never matches, and the feature depending on it stalls.", "Compare with >= or <=, or track amounts with internal accounting.", {}],
    ["Baki dibandingkan untuk kesamaan tepat", "Sesiapa sahaja boleh menghantar jumlah kecil terus ke kontrak atau alamat supaya baki tidak pernah sepadan, dan ciri yang bergantung padanya terhenti.", "Bandingkan dengan >= atau <=, atau jejak jumlah dengan perakaunan dalaman.", {}],
    ["ตรวจว่ายอดคงเหลือ “เท่ากับ” ตัวเลขหนึ่งพอดี", "ใครก็ส่งเงินจำนวนเล็กน้อยตรงเข้าคอน⁠แทรก⁠ต์หรือที่อยู่นั้นได้ ทำให้ยอดไม่มีวันตรงกับตัวเลขนี้ และฟีเจอร์ที่พึ่งเงื่อนไขนี้ก็จะติด", "เปลี่ยนไปเทียบด้วย >= หรือ <= หรือบันทึกบัญชีเองภายในแทนการอ่านยอด", {}]);
  R["CC-43"] = L(
    ["源码里有 Unicode 方向控制字符", "这些看不见的字符能让代码显示的顺序和实际执行的顺序不一样，审阅的人看到的不是真正运行的代码。", "删掉这些字符（在编辑器里打开\"显示不可见字符\"就能看到）。", {"default": "字符：{cp}"}],
    ["Unicode direction control characters in the source", "These invisible characters can make code display in a different order than it runs, so reviewers do not see the code that actually executes.", "Delete these characters (turn on “show invisible characters” in your editor to see them).", {"default": "Characters: {cp}"}],
    ["Aksara kawalan arah Unicode dalam kod sumber", "Aksara tidak kelihatan ini boleh menjadikan kod dipaparkan dalam susunan berbeza daripada cara ia dijalankan, jadi penyemak tidak melihat kod yang sebenarnya dilaksanakan.", "Padam aksara ini (hidupkan “tunjuk aksara tersembunyi” dalam editor anda untuk melihatnya).", {"default": "Aksara: {cp}"}],
    ["ซอร์สโค้ดมีอักขระควบคุมทิศทาง Unicode", "อักขระที่มองไม่เห็นเหล่านี้ทำให้โค้ดแสดงผลในลำดับที่ต่างจากลำดับที่ทำงานจริง คนรีวิวจึงไม่เห็นโค้ดที่รันจริง", "ลบอักขระเหล่านี้ออก (เปิด “แสดงอักขระที่มองไม่เห็น” ใน editor เพื่อดู)", {"default": "อักขระ: {cp}"}]);
  R["CC-44"] = L(
    ["没初始化的 storage 指针（老版本）", "0.5 以前，函数里声明结构体 / 数组却不赋值，它默认指向存储第 0 号位置；往它写东西会覆盖合约开头的状态变量（常常是管理员或开关）。", "明确写 memory，或让它指向具体的存储变量；并升级编译器。", {"default": "变量：{v}"}],
    ["Uninitialized storage pointer (old versions)", "Before 0.5, a struct or array declared in a function without a value points at storage slot 0. Writing to it overwrites the first state variables (often the admin or a switch).", "Declare it memory, or point it at a specific storage variable, and upgrade the compiler.", {"default": "Variable: {v}"}],
    ["Penunjuk storan tidak dimulakan (versi lama)", "Sebelum 0.5, struct atau tatasusunan yang diisytiharkan dalam fungsi tanpa nilai menunjuk ke slot storan 0. Menulis kepadanya menimpa pemboleh ubah keadaan pertama (selalunya pentadbir atau suis).", "Isytiharkannya sebagai memory, atau tunjukkan ke pemboleh ubah storan tertentu, dan naik taraf pengkompil.", {"default": "Pemboleh ubah: {v}"}],
    ["storage pointer ที่ไม่ได้กำหนดค่าเริ่มต้น (รุ่นเก่า)", "ก่อน 0.5 ถ้าประกาศ struct หรือ array ในฟังก์ชันโดยไม่กำหนดค่า มันจะชี้ไปที่ storage slot 0 การเขียนลงไปจะทับตัวแปร state ตัวแรก ๆ ของคอน⁠แทรก⁠ต์ (มักเป็นผู้ดูแลหรือสวิตช์)", "ประกาศเป็น memory ให้ชัด หรือชี้ไปที่ตัวแปร storage ที่เจาะจง และอัปเกรดคอมไพเลอร์", {"default": "ตัวแปร: {v}"}]);
  R["CC-45"] = L(
    ["项目方能随时增发，没有上限", "有权限的账户想增发多少就增发多少，所有持币人的份额都会被稀释。", "设定总量上限（cap），或把增发权交给多签加时间锁；不需要增发就删掉这个函数。", {"default": "谁能增发：{who}", "bridge": "谁能增发：{who}。这是跨链桥铸造从别的链跨过来的币，桥接代币都这样做；要信任这座桥。"}],
    ["Project can mint without a cap", "A privileged account can mint as much as it wants, diluting every holder.", "Set a hard cap, or put minting behind a multisig with a timelock; remove the function if minting is not needed.", {"default": "Who can mint: {who}", "bridge": "Who can mint: {who}. This is the bridge minting tokens that arrive from another chain, which is how bridged tokens work; you have to trust the bridge."}],
    ["Projek boleh mencetak token tanpa had", "Akaun berkeistimewaan boleh mencetak sebanyak yang ia mahu, mencairkan pegangan setiap pemegang.", "Tetapkan had maksimum, atau letakkan pencetakan di belakang multisig dengan kunci masa; buang fungsi jika pencetakan tidak diperlukan.", {"default": "Siapa boleh mencetak: {who}", "bridge": "Siapa boleh mencetak: {who}. Ini jambatan rantaian yang mencetak token yang tiba dari rantaian lain, begitulah token jambatan berfungsi; anda perlu mempercayai jambatan itu."}],
    ["ทีมโปรเจกต์ผลิตโทเคนเพิ่มได้ตลอดโดยไม่มีเพดาน", "บัญชีที่มีสิทธิ์ผลิตโทเคนได้มากเท่าที่ต้องการ ส่วนแบ่งของผู้ถือทุกคนจะถูกเจือจาง", "ตั้งเพดานปริมาณรวม (cap) หรือให้การผลิตเพิ่มต้องผ่าน multisig ที่มี timelock ถ้าไม่จำเป็นต้องผลิตเพิ่มก็ลบฟังก์ชันนี้", {"default": "ใครผลิตเพิ่มได้: {who}", "bridge": "ใครผลิตเพิ่มได้: {who} นี่คือบริดจ์ผลิตโทเคนที่ข้ามเชนเข้ามา โทเคนบริดจ์ทำงานแบบนี้ทั้งหมด ต้องเชื่อใจบริดจ์นี้"}]);
  R["CC-46"] = L(
    ["项目方能冻结 / 拉黑地址", "转账时会检查这份名单，有权限的人能随时把任何地址加进去，被加入的人就卖不出、转不走。", "确实需要（例如合规）就公开规则，并交给多签加时间锁；否则删除。", {"default": "名单：{v}；谁能改：{who}"}],
    ["Project can freeze / blacklist addresses", "The list is checked on every transfer and a privileged account can add any address at any time; listed holders cannot sell or move their tokens.", "If it is truly needed (for example compliance), publish the rules and put it behind a multisig with a timelock; otherwise remove it.", {"default": "List: {v}; who can change it: {who}"}],
    ["Projek boleh membekukan / menyenarai hitam alamat", "Senarai itu disemak pada setiap pemindahan dan akaun berkeistimewaan boleh menambah mana-mana alamat pada bila-bila masa; pemegang yang disenaraikan tidak boleh menjual atau memindahkan token mereka.", "Jika benar-benar perlu (contohnya pematuhan), umumkan peraturannya dan letakkannya di belakang multisig dengan kunci masa; jika tidak, buang.", {"default": "Senarai: {v}; siapa boleh mengubahnya: {who}"}],
    ["ทีมโปรเจกต์อายัด / ขึ้นบัญชีดำที่อยู่ได้", "ทุกครั้งที่โอนจะตรวจรายชื่อนี้ และบัญชีที่มีสิทธิ์เพิ่มที่อยู่ใดก็ได้ลงไปเมื่อไรก็ได้ ผู้ถือที่ถูกเพิ่มชื่อจะขายหรือโอนโทเคนไม่ได้", "ถ้าจำเป็นจริง (เช่น ตามข้อกำหนดทางกฎหมาย) ให้ประกาศกติกาและให้อยู่หลัง multisig ที่มี timelock ถ้าไม่จำเป็นให้ลบออก", {"default": "รายชื่อ: {v} ใครแก้ได้: {who}"}]);
  R["CC-47"] = L(
    ["项目方能改手续费，而且没有上限", "手续费可以被改成 100%，持币人一卖出就被全部扣光，这是\"貔貅盘\"的常见写法。", "在设置函数里加上限，例如 require(fee <= 10)，并公开这个上限。", {"default": "变量：{v}；谁能改：{who}"}],
    ["Project can change fees with no upper limit", "The fee can be set to 100%, so holders lose everything when they sell, a common honeypot pattern.", "Add a ceiling in the setter, e.g. require(fee <= 10), and publish it.", {"default": "Variable: {v}; who can change it: {who}"}],
    ["Projek boleh menukar yuran tanpa had atas", "Yuran boleh ditetapkan kepada 100%, jadi pemegang kehilangan semuanya apabila menjual, corak honeypot yang biasa.", "Tambah had atas dalam fungsi penetap, contohnya require(fee <= 10), dan umumkannya.", {"default": "Pemboleh ubah: {v}; siapa boleh mengubahnya: {who}"}],
    ["ทีมโปรเจกต์เปลี่ยนค่าธรรมเนียมได้โดยไม่มีเพดาน", "ค่าธรรมเนียมตั้งเป็น 100% ได้ ผู้ถือขายเมื่อไรก็ถูกหักหมด เป็นรูปแบบ honeypot ที่พบบ่อย", "ใส่เพดานในฟังก์ชันที่ตั้งค่า เช่น require(fee <= 10) และประกาศเพดานนี้ให้ทุกคนรู้", {"default": "ตัวแปร: {v} ใครแก้ได้: {who}"}]);
  R["CC-48"] = L(
    ["项目方能暂停所有转账", "开关一打开谁都转不了、卖不了；钥匙被盗或项目方作恶时，持币人只能干等。", "需要暂停功能的话，限定最长暂停时间，并交给多签加时间锁管理。", {"default": "开关：{v}；谁能改：{who}"}],
    ["Project can pause all transfers", "Once switched on, nobody can transfer or sell; if the key is stolen or the team acts in bad faith, holders can only wait.", "If pausing is needed, limit how long it can last and manage it with a multisig and a timelock.", {"default": "Switch: {v}; who can change it: {who}"}],
    ["Projek boleh menjeda semua pemindahan", "Apabila dihidupkan, tiada sesiapa boleh memindah atau menjual; jika kunci dicuri atau pasukan berniat jahat, pemegang hanya mampu menunggu.", "Jika jeda diperlukan, hadkan tempohnya dan uruskannya dengan multisig serta kunci masa.", {"default": "Suis: {v}; siapa boleh mengubahnya: {who}"}],
    ["ทีมโปรเจกต์หยุดการโอนทั้งหมดได้", "พอเปิดสวิตช์ ไม่มีใครโอนหรือขายได้ ถ้ากุญแจถูกขโมยหรือทีมมีเจตนาไม่ดี ผู้ถือทำได้แค่รอ", "ถ้าต้องมีการหยุดชั่วคราว ให้จำกัดระยะเวลาที่หยุดได้ และจัดการผ่าน multisig กับ timelock", {"default": "สวิตช์: {v} ใครแก้ได้: {who}"}]);
  R["CC-49"] = L(
    ["项目方能把用户的币转走或销毁", "这个函数能直接扣减任意地址的余额（不需要对方授权），等于项目方可以随时拿走或销毁任何人的币。", "删掉这类函数；销毁只允许持币人自己操作，或必须先有对方给的授权额度。", {"default": "谁能调用：{who}", "take": "谁能调用：{who}。能把别人的币转走。", "burn": "谁能调用：{who}。能销毁任何地址的币（不需要对方授权）。", "bridge": "谁能调用：{who}。跨链桥销毁要跨出去的币是桥接代币的标准做法；要信任这座桥。"}],
    ["Project can take or burn users’ tokens", "This function reduces any address’s balance directly, without that holder’s approval, so the project can take or destroy anyone’s tokens at any time.", "Remove such functions; let only holders burn their own tokens, or require an allowance from them first.", {"default": "Who can call: {who}", "take": "Who can call: {who}. Can move other people’s tokens away.", "burn": "Who can call: {who}. Can burn tokens at any address (no approval needed).", "bridge": "Who can call: {who}. The bridge burning tokens that leave for another chain is the standard design for bridged tokens; you have to trust the bridge."}],
    ["Projek boleh mengambil atau memusnahkan token pengguna", "Fungsi ini mengurangkan baki mana-mana alamat secara terus tanpa kelulusan pemegangnya, jadi projek boleh mengambil atau memusnahkan token sesiapa sahaja pada bila-bila masa.", "Buang fungsi seperti ini; hanya benarkan pemegang memusnahkan token sendiri, atau wajibkan elaun daripada mereka terlebih dahulu.", {"default": "Siapa boleh memanggil: {who}", "take": "Siapa boleh memanggil: {who}. Boleh mengalihkan token orang lain.", "burn": "Siapa boleh memanggil: {who}. Boleh memusnahkan token di mana-mana alamat (tanpa kelulusan).", "bridge": "Siapa boleh memanggil: {who}. Jambatan memusnahkan token yang keluar ke rantaian lain ialah reka bentuk standard token jambatan; anda perlu mempercayai jambatan itu."}],
    ["ทีมโปรเจกต์โอนหรือเผาโทเคนของผู้ใช้ได้", "ฟังก์ชันนี้ลดยอดของที่อยู่ใดก็ได้โดยตรงโดยไม่ต้องได้รับอนุมัติจากเจ้าของ ทีมโปรเจกต์จึงเอาไปหรือทำลายโทเคนของใครก็ได้ทุกเมื่อ", "ลบฟังก์ชันแบบนี้ ให้เฉพาะผู้ถือเผาโทเคนของตัวเอง หรือต้องได้วงเงินอนุมัติจากเขาก่อน", {"default": "ใครเรียกได้: {who}", "take": "ใครเรียกได้: {who} โอนโทเคนของคนอื่นไปได้", "burn": "ใครเรียกได้: {who} เผาโทเคนของที่อยู่ใดก็ได้ (ไม่ต้องได้รับอนุมัติ)", "bridge": "ใครเรียกได้: {who} บริดจ์เผาโทเคนที่จะข้ามออกไปยังเชนอื่น เป็นวิธีมาตรฐานของโทเคนบริดจ์ ต้องเชื่อใจบริดจ์นี้"}]);

  const UI = {
    zh: {
      htmlLang: "zh-CN",
      pageTitle: "合约体检 · Dinamics",
      title: "合约体检",
      kicker: "Dinamics 免费工具",
      tagline: "贴上 Solidity 源码或合约地址，几秒钟在你自己的浏览器里出一份体检报告。",
      privacy: "整个检查都在你的浏览器里完成，源码不会发到任何服务器。",
      tabSource: "贴源码",
      tabAddress: "用合约地址",
      placeholder: "在这里贴 Solidity 源码（一个文件，或合并后的整份代码）",
      start: "开始体检",
      sample: "放一份示例合约",
      clear: "清空",
      sampleNote: "示例合约是故意写坏的考题，只用来演示。",
      addrLabel: "合约地址",
      chainLabel: "链",
      fetchBtn: "拿已验证的源码并体检",
      fetchNote: "只会向 Sourcify 的公开接口（sourcify.dev）查询这个地址已验证的源码；拿不到就请直接贴源码。",
      chains: {"1": "以太坊", "56": "BNB Chain", "137": "Polygon", "8453": "Base", "42161": "Arbitrum One"},
      stFetching: "正在向 Sourcify 查询…",
      stNotFound: "Sourcify 上没有这个地址在这条链上的已验证源码。请切换到「贴源码」直接贴。",
      stNetErr: "连不上 Sourcify（{msg}）。请稍后再试，或直接贴源码。",
      stBadAddr: "地址格式不对：应该是 0x 开头再加 40 位十六进制字符。",
      stEmpty: "还没有贴源码。",
      stRunning: "正在检查…",
      stDone: "检查完成，用时 {ms} 毫秒。",
      stFetched: "已从 Sourcify 拿到 {n} 个源码文件。",
      reportNo: "体检单号 {no}",
      reportTitle: "Dinamics 自动体检报告",
      summary: "总评",
      verdict: {"critical": "有严重漏洞：修好之前不要部署，也不要往里面放钱。", "high": "有高危问题：上线前必须修好。", "medium": "有中等问题：建议上线前处理。", "low": "只有低级问题和提示：看一遍，按需要调整。", "info": "只有提示：没有发现已知类型的漏洞。", "clean": "没有发现已知类型的问题。"},
      sev: {"critical": "严重", "high": "高", "medium": "中", "low": "低", "info": "提示"},
      findings: "发现的问题",
      noFindings: "这次没有报出问题。",
      line: "第 {n} 行",
      related: "相关行：{list}",
      why: "为什么是问题",
      fix: "怎么修",
      here: "这一处",
      std: "标准编号",
      unmapped: "未对应",
      owasp: "OWASP 智能合约十大",
      scwe: "OWASP SCWE",
      eth: "EEA EthTrust v3 [S]",
      bugsTitle: "官方 bug 表里的条目（英文原文）",
      bugHit: "命中",
      bugMaybe: "要看用法或设置",
      more: "同类还有 {n} 处：第 {list} 行",
      expandAll: "全部展开",
      collapseAll: "全部收起",
      file: "文件",
      perm: "权限地图",
      permIntro: "会动钱或改规则的函数，以及谁能调用。",
      permFn: "函数",
      permOps: "做什么",
      permWho: "谁能调用",
      permNone: "没有找到会动钱或改规则的公开函数。",
      owners: "管理员是谁",
      ownSingle: "{c}：管理员是一个地址（{h}）。是不是多签钱包要看链上那个地址本身，源码看不出来。",
      ownRoles: "{c}：用角色分权（{h}），每个角色给了谁要看链上记录。",
      msYes: "源码里有多签确认的逻辑。",
      tlYes: "源码里看得到时间锁（延迟执行）的设计。",
      tlNo: "源码里没看到时间锁：管理员的改动会立刻生效。",
      twoStep: "转移管理员需要新管理员确认（两步）。",
      ops: {"payEth": "转出 ETH", "payToken": "转出代币", "mint": "增发", "burn": "销毁", "destroy": "自毁合约", "delegate": "执行别的代码（delegatecall）", "roles": "改管理员 / 权限", "upgrade": "升级代码", "freeze": "冻结 / 拉黑", "pause": "暂停", "fees": "改手续费", "params": "改参数 / 地址"},
      who: {"anyone": "任何人", "owner": "管理员（owner）", "role": "角色 {x}", "addr": "地址 {x}", "list": "名单 {x} 里的地址", "modifier": "修饰器 {x} 限定的人", "fn": "通过 {x} 检查的人", "self": "只有合约自己", "sig": "持有 {x} 的签名", "holder": "持有人本人", "internal": "内部调用", "mixed": "（部分步骤另有条件）"},
      flow: "钱的流向",
      flowIntro: "哪些地方会把 ETH 或代币转出去、转给谁。",
      flowFn: "函数",
      flowAsset: "资产",
      flowTo: "转给",
      flowAmt: "金额",
      flowWho: "谁能触发",
      flowNone: "没有找到转出 ETH 或代币的代码。",
      to: {"sender": "调用者自己", "param": "调用者指定（{x}）", "state": "存着的地址 {x}", "this": "合约自己", "origin": "tx.origin", "other": "{x}"},
      assetToken: "代币 {x}",
      assetMint: "新增发的币",
      fp: "可复现指纹",
      fpSource: "源码指纹（sha256）",
      fpRules: "规则版本",
      fpEngine: "检查引擎",
      fpParser: "语法解析",
      fpBugs: "编译器 bug 表",
      fpBugsVal: "{v} 个版本、{b} 条 bug，最新到 {l}",
      fpTime: "时间",
      fpResult: "结果指纹（sha256）",
      fpInput: "来源",
      fpPaste: "贴上的源码（{n} 个文件）",
      fpSourcify: "Sourcify 已验证源码：链 {chain}，地址 {addr}，编译器 {ver}（{n} 个文件）",
      fpNote: "同一份源码用同一版规则重跑，除时间外结果完全一样；可以用结果指纹核对。",
      notes: "说明",
      disc1: "这是「Dinamics 自动体检」，不是第三方审计。",
      disc2: "自动检查只抓已知类型的问题，没报不等于绝对没有。",
      disc3: "EthTrust [S] 里需要文档和人工复核的例外条件，这里不做判断。",
      contact: "要人工复核或修复 → contact@dinamics.dev",
      print: "存成 PDF",
      printHint: "会打开浏览器的打印窗口，目标选「另存为 PDF」即可。",
      parseWarn: "源码有语法问题，下面的结果可能不完整",
      parseFatal: "没能读懂这份源码（第 {line} 行附近）：{msg}",
      depHidden: "依赖库（如 @openzeppelin、lib/）里的 {n} 处结果没有列出，它们只用来理解继承关系。",
      checked: "检查了 {n} 个合约：{list}",
      rulesLine: "按 {n} 条规则检查：OWASP 智能合约十大（2026）、OWASP SCWE、EEA EthTrust v3 [S]、Solidity 官方已知 bug 表。",
      cats: {"reentry": "外部调用与重入", "access": "权限控制", "proxy": "代理与升级", "random": "随机数与时间", "math": "整数与精度", "oracle": "价格与交易保护", "input": "输入与签名", "dos": "拒绝服务", "order": "交易顺序", "compiler": "编译器与写法", "token": "代币项目方权限"},
      words: {"chainid": "链编号（chainid）", "nonce": "一次性编号（nonce）", "zero": "零地址检查", "malleable": "s 值上限", "updatedAt": "updatedAt（更新时间）", "answer": "answer 是否大于 0"},
      fnOf: "{c} · {f}",
      footer: "Dinamics · 免费工具 · dinamics.dev",
      langName: "中文",
      langLabel: "语言",
      srcLabel: "Solidity 源码",
      stSelect: "正在挑出要查的文件：{n} 个（Sourcify 给了 {m} 个）…",
      stParse: "正在读源码：{n} / {total} 个文件…",
      stRules: "正在按规则检查：{n} / {total} 条…",
      stPrep: "正在分析函数：{n} / {total} 个…",
      stLocal: "（这个浏览器开不了后台线程，改在页面里分段跑，可能会慢一些。）",
      selTarget: "编译目标：{t}",
      selChecked: "查了 {n} 个文件（Sourcify 给了 {m} 个）：只查编译目标和它 import 到的文件。",
      selAllNoTarget: "Sourcify 没给出编译目标，所以 {m} 个文件全部查了；结果里可能有没部署上链的代码。",
      selAllMissing: "编译目标 {t} 不在 Sourcify 给的文件里，所以 {m} 个文件全部查了；结果里可能有没部署上链的代码。",
      selUnresolved: "有 {n} 个 import 在源码里没找到，那部分没查：{list}",
      places: "{n} 处",
      placesAll: "全部 {n} 处（点开看每一处）",
      occ: "· {n} 处",
      countsNote: "数字是合并后的条数：同一条规则在同一个合约里出现多次只算一条，「处」是出现的次数。",
      fnsOf: "{c} · {n} 个函数",
      filesN: "{n} 个文件",
      fpScope: "检查范围"
    },
    en: {
      htmlLang: "en",
      pageTitle: "Contract check · Dinamics",
      title: "Contract check",
      kicker: "A free tool from Dinamics",
      tagline: "Paste Solidity source or a contract address and get a check-up report in seconds, right in your own browser.",
      privacy: "The whole check runs in your browser; your source is never sent to a server.",
      tabSource: "Paste source",
      tabAddress: "Use an address",
      placeholder: "Paste Solidity source here (one file or a flattened contract)",
      start: "Run check",
      sample: "Load an example",
      clear: "Clear",
      sampleNote: "The example contract is deliberately broken, for demonstration only.",
      addrLabel: "Contract address",
      chainLabel: "Chain",
      fetchBtn: "Fetch verified source and check",
      fetchNote: "Only asks the public Sourcify API (sourcify.dev) for this address’s verified source; if none is found, paste the source instead.",
      chains: {"1": "Ethereum", "56": "BNB Chain", "137": "Polygon", "8453": "Base", "42161": "Arbitrum One"},
      stFetching: "Asking Sourcify…",
      stNotFound: "Sourcify has no verified source for this address on this chain. Switch to “Paste source” and paste it.",
      stNetErr: "Could not reach Sourcify ({msg}). Try again later or paste the source.",
      stBadAddr: "That is not a valid address: it should be 0x followed by 40 hex characters.",
      stEmpty: "No source yet.",
      stRunning: "Checking…",
      stDone: "Done in {ms} ms.",
      stFetched: "Fetched {n} source files from Sourcify.",
      reportNo: "Report no. {no}",
      reportTitle: "Dinamics automated check report",
      summary: "Summary",
      verdict: {"critical": "Critical issues found: do not deploy or put funds in until they are fixed.", "high": "High-severity issues found: fix them before going live.", "medium": "Medium issues found: address them before launch.", "low": "Only low issues and notes: review and adjust as needed.", "info": "Notes only: no known issue types found.", "clean": "No known issue types found."},
      sev: {"critical": "Critical", "high": "High", "medium": "Medium", "low": "Low", "info": "Info"},
      findings: "Findings",
      noFindings: "Nothing was reported this time.",
      line: "Line {n}",
      related: "Related lines: {list}",
      why: "Why it matters",
      fix: "How to fix",
      here: "In this code",
      std: "Standards",
      unmapped: "not mapped",
      owasp: "OWASP Smart Contract Top 10",
      scwe: "OWASP SCWE",
      eth: "EEA EthTrust v3 [S]",
      bugsTitle: "Entries from the official bug list",
      bugHit: "matched",
      bugMaybe: "depends on usage or settings",
      more: "{n} more of the same: lines {list}",
      expandAll: "Expand all",
      collapseAll: "Collapse all",
      file: "File",
      perm: "Permission map",
      permIntro: "Functions that move funds or change rules, and who can call them.",
      permFn: "Function",
      permOps: "What it does",
      permWho: "Who can call",
      permNone: "No public functions that move funds or change rules were found.",
      owners: "Who holds admin power",
      ownSingle: "{c}: admin is a single address ({h}). Whether it is a multisig wallet can only be seen on-chain, not in the source.",
      ownRoles: "{c}: uses roles ({h}); who holds each role is only visible on-chain.",
      msYes: "The code contains multisig confirmation logic.",
      tlYes: "A timelock (delayed execution) appears in the code.",
      tlNo: "No timelock seen in the code: admin changes take effect immediately.",
      twoStep: "Transferring admin requires the new admin to accept (two-step).",
      ops: {"payEth": "sends ETH", "payToken": "sends tokens", "mint": "mints", "burn": "burns", "destroy": "self-destructs", "delegate": "runs other code (delegatecall)", "roles": "changes admin / roles", "upgrade": "upgrades code", "freeze": "freezes / blacklists", "pause": "pauses", "fees": "changes fees", "params": "changes parameters / addresses"},
      who: {"anyone": "anyone", "owner": "owner", "role": "role {x}", "addr": "address {x}", "list": "addresses in {x}", "modifier": "restricted by {x}", "fn": "checked by {x}", "self": "the contract itself", "sig": "signature from {x}", "holder": "the holder", "internal": "internal", "mixed": "(some steps have other conditions)"},
      flow: "Money flow",
      flowIntro: "Where ETH or tokens leave the contract, and to whom.",
      flowFn: "Function",
      flowAsset: "Asset",
      flowTo: "To",
      flowAmt: "Amount",
      flowWho: "Who can trigger",
      flowNone: "No code that sends out ETH or tokens was found.",
      to: {"sender": "the caller", "param": "chosen by the caller ({x})", "state": "stored address {x}", "this": "the contract", "origin": "tx.origin", "other": "{x}"},
      assetToken: "token {x}",
      assetMint: "newly minted tokens",
      fp: "Reproducibility",
      fpSource: "Source fingerprint (sha256)",
      fpRules: "Rule version",
      fpEngine: "Engine",
      fpParser: "Parser",
      fpBugs: "Compiler bug list",
      fpBugsVal: "{v} versions, {b} bugs, up to {l}",
      fpTime: "Time",
      fpResult: "Result fingerprint (sha256)",
      fpInput: "Input",
      fpPaste: "Pasted source ({n} [[file|files]])",
      fpSourcify: "Sourcify verified source: chain {chain}, address {addr}, compiler {ver} ({n} [[file|files]])",
      fpNote: "Re-running the same source with the same rule version gives the same result apart from the time; compare the result fingerprint to verify.",
      notes: "Please note",
      disc1: "This is a “Dinamics automated check”, not a third-party audit.",
      disc2: "Automated checks only catch known issue types; nothing reported does not mean nothing is wrong.",
      disc3: "Exceptions in EthTrust [S] that require documentation and human review are not judged here.",
      contact: "Need a human review or a fix → contact@dinamics.dev",
      print: "Save as PDF",
      printHint: "Opens your browser’s print dialog; choose “Save as PDF” as the destination.",
      parseWarn: "The source has syntax errors; the results below may be incomplete",
      parseFatal: "Could not read this source (near line {line}): {msg}",
      depHidden: "{n} [[result|results]] inside dependencies (such as @openzeppelin, lib/) [[is|are]] not listed; they were only used to understand inheritance.",
      checked: "Contracts checked ({n}): {list}",
      rulesLine: "Checked against {n} rules: OWASP Smart Contract Top 10 (2026), OWASP SCWE, EEA EthTrust v3 [S] and the official Solidity known-bug list.",
      cats: {"reentry": "External calls & reentrancy", "access": "Access control", "proxy": "Proxies & upgrades", "random": "Randomness & time", "math": "Integers & precision", "oracle": "Prices & trade protection", "input": "Inputs & signatures", "dos": "Denial of service", "order": "Transaction ordering", "compiler": "Compiler & code hygiene", "token": "Token admin powers"},
      words: {"chainid": "chain id", "nonce": "nonce", "zero": "zero-address check", "malleable": "s-value bound", "updatedAt": "updatedAt (freshness)", "answer": "answer > 0"},
      fnOf: "{c} · {f}",
      footer: "Dinamics · free tool · dinamics.dev",
      langName: "English",
      langLabel: "Language",
      srcLabel: "Solidity source",
      stSelect: "Picking the files to check: {n} (Sourcify returned {m})…",
      stParse: "Reading source: {n} / {total} files…",
      stRules: "Checking rules: {n} / {total}…",
      stPrep: "Analysing functions: {n} / {total}…",
      stLocal: "(This browser cannot run the check in the background, so it runs in the page in small steps and may be slower.)",
      selTarget: "Compilation target: {t}",
      selChecked: "Files checked: {n} of the {m} Sourcify returned, only the compilation target and the files it imports.",
      selAllNoTarget: "Sourcify gave no compilation target, so all {m} files were checked; results may include code that was never deployed.",
      selAllMissing: "The compilation target {t} is not among the files Sourcify returned, so all {m} files were checked; results may include code that was never deployed.",
      selUnresolved: "Imports not found in the source, so not checked ({n}): {list}",
      places: "{n} [[place|places]]",
      placesAll: "All {n} places (open each one)",
      occ: "· {n} [[place|places]]",
      countsNote: "Counts are merged: the same rule firing several times in one contract counts once; “places” is how many times it appears.",
      fnsOf: "{c} · {n} [[function|functions]]",
      filesN: "{n} [[file|files]]",
      fpScope: "Scope"
    },
    ms: {
      htmlLang: "ms",
      pageTitle: "Semakan kontrak · Dinamics",
      title: "Semakan kontrak",
      kicker: "Alat percuma daripada Dinamics",
      tagline: "Tampal kod sumber Solidity atau alamat kontrak dan dapatkan laporan pemeriksaan dalam beberapa saat, terus dalam pelayar anda sendiri.",
      privacy: "Seluruh pemeriksaan berjalan dalam pelayar anda; kod sumber anda tidak pernah dihantar ke pelayan.",
      tabSource: "Tampal kod sumber",
      tabAddress: "Guna alamat",
      placeholder: "Tampal kod sumber Solidity di sini (satu fail atau kontrak yang digabungkan)",
      start: "Mulakan pemeriksaan",
      sample: "Muatkan contoh",
      clear: "Kosongkan",
      sampleNote: "Kontrak contoh sengaja dirosakkan, untuk demonstrasi sahaja.",
      addrLabel: "Alamat kontrak",
      chainLabel: "Rantaian",
      fetchBtn: "Ambil kod sumber yang disahkan dan semak",
      fetchNote: "Hanya bertanya API awam Sourcify (sourcify.dev) untuk kod sumber yang disahkan bagi alamat ini; jika tiada, tampal kod sumber.",
      chains: {"1": "Ethereum", "56": "BNB Chain", "137": "Polygon", "8453": "Base", "42161": "Arbitrum One"},
      stFetching: "Bertanya Sourcify…",
      stNotFound: "Sourcify tiada kod sumber yang disahkan untuk alamat ini pada rantaian ini. Tukar ke “Tampal kod sumber” dan tampal.",
      stNetErr: "Tidak dapat menghubungi Sourcify ({msg}). Cuba lagi kemudian atau tampal kod sumber.",
      stBadAddr: "Itu bukan alamat yang sah: ia sepatutnya 0x diikuti 40 aksara heks.",
      stEmpty: "Belum ada kod sumber.",
      stRunning: "Sedang menyemak…",
      stDone: "Selesai dalam {ms} ms.",
      stFetched: "{n} fail kod sumber diambil daripada Sourcify.",
      reportNo: "No. laporan {no}",
      reportTitle: "Laporan pemeriksaan automatik Dinamics",
      summary: "Ringkasan",
      verdict: {"critical": "Isu kritikal ditemui: jangan deploy atau masukkan dana sehingga ia dibaiki.", "high": "Isu keterukan tinggi ditemui: baiki sebelum dilancarkan.", "medium": "Isu sederhana ditemui: tangani sebelum pelancaran.", "low": "Hanya isu rendah dan makluman: semak dan laraskan mengikut keperluan.", "info": "Makluman sahaja: tiada jenis isu yang diketahui ditemui.", "clean": "Tiada jenis isu yang diketahui ditemui."},
      sev: {"critical": "Kritikal", "high": "Tinggi", "medium": "Sederhana", "low": "Rendah", "info": "Makluman"},
      findings: "Penemuan",
      noFindings: "Tiada apa yang dilaporkan kali ini.",
      line: "Baris {n}",
      related: "Baris berkaitan: {list}",
      why: "Mengapa ia penting",
      fix: "Cara membaiki",
      here: "Dalam kod ini",
      std: "Piawaian",
      unmapped: "tiada padanan",
      owasp: "OWASP Smart Contract Top 10",
      scwe: "OWASP SCWE",
      eth: "EEA EthTrust v3 [S]",
      bugsTitle: "Entri daripada senarai pepijat rasmi (teks asal bahasa Inggeris)",
      bugHit: "sepadan",
      bugMaybe: "bergantung pada penggunaan atau tetapan",
      more: "{n} lagi yang sama: baris {list}",
      expandAll: "Kembangkan semua",
      collapseAll: "Lipat semua",
      file: "Fail",
      perm: "Peta kebenaran",
      permIntro: "Fungsi yang memindahkan dana atau mengubah peraturan, dan siapa yang boleh memanggilnya.",
      permFn: "Fungsi",
      permOps: "Apa yang dilakukan",
      permWho: "Siapa boleh memanggil",
      permNone: "Tiada fungsi awam yang memindahkan dana atau mengubah peraturan ditemui.",
      owners: "Siapa memegang kuasa pentadbir",
      ownSingle: "{c}: pentadbir ialah satu alamat ({h}). Sama ada ia dompet multisig hanya boleh dilihat dalam rantaian, bukan dalam kod sumber.",
      ownRoles: "{c}: menggunakan peranan ({h}); pemegang setiap peranan hanya kelihatan dalam rantaian.",
      msYes: "Kod mengandungi logik pengesahan multisig.",
      tlYes: "Kunci masa (pelaksanaan tertunda) kelihatan dalam kod.",
      tlNo: "Tiada kunci masa dalam kod: perubahan pentadbir berkuat kuasa serta-merta.",
      twoStep: "Pemindahan pentadbir memerlukan pentadbir baharu menerima (dua langkah).",
      ops: {"payEth": "menghantar ETH", "payToken": "menghantar token", "mint": "mencetak token", "burn": "memusnahkan token", "destroy": "memusnahkan kontrak", "delegate": "menjalankan kod lain (delegatecall)", "roles": "menukar pentadbir / peranan", "upgrade": "menaik taraf kod", "freeze": "membekukan / menyenarai hitam", "pause": "menjeda", "fees": "menukar yuran", "params": "menukar parameter / alamat"},
      who: {"anyone": "sesiapa sahaja", "owner": "pemilik (owner)", "role": "peranan {x}", "addr": "alamat {x}", "list": "alamat dalam {x}", "modifier": "dihadkan oleh {x}", "fn": "disemak oleh {x}", "self": "kontrak itu sendiri", "sig": "tandatangan daripada {x}", "holder": "pemegang itu sendiri", "internal": "dalaman", "mixed": "(sesetengah langkah ada syarat lain)"},
      flow: "Aliran dana",
      flowIntro: "Di mana ETH atau token keluar dari kontrak, dan kepada siapa.",
      flowFn: "Fungsi",
      flowAsset: "Aset",
      flowTo: "Kepada",
      flowAmt: "Jumlah",
      flowWho: "Siapa boleh mencetuskan",
      flowNone: "Tiada kod yang menghantar keluar ETH atau token ditemui.",
      to: {"sender": "pemanggil", "param": "dipilih pemanggil ({x})", "state": "alamat tersimpan {x}", "this": "kontrak itu", "origin": "tx.origin", "other": "{x}"},
      assetToken: "token {x}",
      assetMint: "token baharu dicetak",
      fp: "Kebolehulangan",
      fpSource: "Cap jari kod sumber (sha256)",
      fpRules: "Versi peraturan",
      fpEngine: "Enjin",
      fpParser: "Penghurai",
      fpBugs: "Senarai pepijat pengkompil",
      fpBugsVal: "{v} versi, {b} pepijat, sehingga {l}",
      fpTime: "Masa",
      fpResult: "Cap jari hasil (sha256)",
      fpInput: "Input",
      fpPaste: "Kod sumber yang ditampal ({n} fail)",
      fpSourcify: "Kod sumber disahkan Sourcify: rantaian {chain}, alamat {addr}, pengkompil {ver} ({n} fail)",
      fpNote: "Menjalankan semula kod sumber yang sama dengan versi peraturan yang sama memberi hasil yang sama kecuali masa; bandingkan cap jari hasil untuk mengesahkan.",
      notes: "Sila ambil perhatian",
      disc1: "Ini ialah “pemeriksaan automatik Dinamics”, bukan audit pihak ketiga.",
      disc2: "Pemeriksaan automatik hanya menangkap jenis isu yang diketahui; tiada laporan tidak bermaksud tiada masalah langsung.",
      disc3: "Pengecualian dalam EthTrust [S] yang memerlukan dokumentasi dan semakan manusia tidak dinilai di sini.",
      contact: "Perlukan semakan manusia atau pembaikan → contact@dinamics.dev",
      print: "Simpan sebagai PDF",
      printHint: "Membuka dialog cetak pelayar anda; pilih “Simpan sebagai PDF” sebagai destinasi.",
      parseWarn: "Kod sumber mempunyai ralat sintaks; hasil di bawah mungkin tidak lengkap",
      parseFatal: "Tidak dapat membaca kod sumber ini (berhampiran baris {line}): {msg}",
      depHidden: "{n} hasil dalam kebergantungan (seperti @openzeppelin, lib/) tidak disenaraikan; ia hanya digunakan untuk memahami pewarisan.",
      checked: "Menyemak {n} kontrak: {list}",
      rulesLine: "Disemak berdasarkan {n} peraturan: OWASP Smart Contract Top 10 (2026), OWASP SCWE, EEA EthTrust v3 [S] dan senarai pepijat rasmi Solidity.",
      cats: {"reentry": "Panggilan luaran & reentrancy", "access": "Kawalan akses", "proxy": "Proksi & naik taraf", "random": "Nombor rawak & masa", "math": "Integer & ketepatan", "oracle": "Harga & perlindungan dagangan", "input": "Input & tandatangan", "dos": "Penafian perkhidmatan", "order": "Susunan transaksi", "compiler": "Pengkompil & amalan kod", "token": "Kuasa pentadbir token"},
      words: {"chainid": "ID rantaian", "nonce": "nonce", "zero": "semakan alamat sifar", "malleable": "had nilai s", "updatedAt": "updatedAt (kebaruan)", "answer": "answer > 0"},
      fnOf: "{c} · {f}",
      footer: "Dinamics · alat percuma · dinamics.dev",
      langName: "Bahasa Melayu",
      langLabel: "Bahasa",
      srcLabel: "Kod sumber Solidity",
      stSelect: "Memilih fail untuk disemak: {n} (Sourcify memberi {m})…",
      stParse: "Membaca kod sumber: {n} / {total} fail…",
      stRules: "Menyemak peraturan: {n} / {total}…",
      stPrep: "Menganalisis fungsi: {n} / {total}…",
      stLocal: "(Pelayar ini tidak dapat menjalankan semakan di latar belakang, jadi ia berjalan dalam halaman sedikit demi sedikit dan mungkin lebih perlahan.)",
      selTarget: "Sasaran kompilasi: {t}",
      selChecked: "{n} fail disemak (Sourcify memberi {m}): hanya sasaran kompilasi dan fail yang diimportnya.",
      selAllNoTarget: "Sourcify tidak memberi sasaran kompilasi, jadi kesemua {m} fail disemak; hasil mungkin termasuk kod yang tidak pernah di-deploy.",
      selAllMissing: "Sasaran kompilasi {t} tiada dalam fail yang diberi Sourcify, jadi kesemua {m} fail disemak; hasil mungkin termasuk kod yang tidak pernah di-deploy.",
      selUnresolved: "{n} import tidak ditemui dalam kod sumber dan tidak disemak: {list}",
      places: "{n} tempat",
      placesAll: "Kesemua {n} tempat (buka setiap satu)",
      occ: "· {n} tempat",
      countsNote: "Kiraan digabungkan: peraturan yang sama berlaku beberapa kali dalam satu kontrak dikira sekali; “tempat” ialah bilangan kali ia muncul.",
      fnsOf: "{c} · {n} fungsi",
      filesN: "{n} fail",
      fpScope: "Skop"
    },
    th: {
      htmlLang: "th",
      pageTitle: "ตรวจสมา⁠ร์ต⁠คอนแทรกต์ · Dinamics",
      title: "ตรวจสมา⁠ร์ต⁠คอน⁠แทรก⁠ต์",
      kicker: "เครื่องมือฟรีจาก Dinamics",
      tagline: "วางซอร์สโค้ด Solidity หรือที่อยู่คอน⁠แทรก⁠ต์ แล้วรับรายงานการตรวจภายในไม่กี่วินาที ในเบราว์เซอร์ของคุณเอง",
      privacy: "การตรวจทั้งหมดทำในเบราว์เซอร์ของคุณ ซอร์สโค้ดไม่ถูกส่งไปที่เซิร์ฟเวอร์ใดเลย",
      tabSource: "วางซอร์สโค้ด",
      tabAddress: "ใช้ที่อยู่คอน⁠แทรก⁠ต์",
      placeholder: "วางซอร์สโค้ด Solidity ที่นี่ (ไฟล์เดียว หรือโค้ดที่รวมเป็นไฟล์เดียวแล้ว)",
      start: "เริ่มตรวจ",
      sample: "ใส่คอน⁠แทรก⁠ต์ตัวอย่าง",
      clear: "ล้าง",
      sampleNote: "คอน⁠แทรก⁠ต์ตัวอย่างถูกเขียนให้มีจุดผิดโดยตั้งใจ ใช้สำหรับสาธิตเท่านั้น",
      addrLabel: "ที่อยู่คอน⁠แทรก⁠ต์",
      chainLabel: "เชน",
      fetchBtn: "ดึงซอร์สโค้ดที่ยืนยันแล้วมาตรวจ",
      fetchNote: "ถามเฉพาะ API สาธารณะของ Sourcify (sourcify.dev) เพื่อขอซอร์สโค้ดที่ยืนยันแล้วของที่อยู่นี้ ถ้าไม่พบ ให้วางซอร์สโค้ดเอง",
      chains: {"1": "Ethereum", "56": "BNB Chain", "8453": "Base", "42161": "Arbitrum One", "137": "Polygon"},
      stFetching: "กำลังถาม Sourcify…",
      stNotFound: "Sourcify ไม่มีซอร์สโค้ดที่ยืนยันแล้วของที่อยู่นี้บนเชนนี้ เปลี่ยนไปที่ “วางซอร์สโค้ด” แล้ววางโค้ดเอง",
      stNetErr: "เชื่อมต่อ Sourcify ไม่ได้ ({msg}) ลองใหม่ภายหลัง หรือวางซอร์สโค้ดเอง",
      stBadAddr: "ที่อยู่ไม่ถูกต้อง: ต้องขึ้นต้นด้วย 0x ตามด้วยอักขระเลขฐานสิบหก 40 ตัว",
      stEmpty: "ยังไม่ได้วางซอร์สโค้ด",
      stRunning: "กำลังตรวจ…",
      stDone: "ตรวจเสร็จแล้ว ใช้เวลา {ms} มิลลิวินาที",
      stFetched: "ได้ซอร์สโค้ด {n} ไฟล์จาก Sourcify แล้ว",
      reportNo: "เลขที่รายงาน {no}",
      reportTitle: "รายงานการตรวจอัตโนมัติของ Dinamics",
      summary: "สรุปผล",
      verdict: {"critical": "พบช่องโหว่ร้ายแรง: อย่า deploy และอย่าใส่เงินเข้าไปจนกว่าจะแก้เสร็จ", "high": "พบปัญหาระดับสูง: ต้องแก้ก่อนเปิดใช้งานจริง", "medium": "พบปัญหาระดับปานกลาง: ควรแก้ก่อนเปิดใช้งาน", "low": "มีแค่ปัญหาระดับต่ำและข้อสังเกต: อ่านดูแล้วปรับตามความเหมาะสม", "info": "มีแค่ข้อสังเกต: ไม่พบปัญหาประเภทที่รู้จัก", "clean": "ไม่พบปัญหาประเภทที่รู้จัก"},
      sev: {"critical": "วิกฤต", "high": "สูง", "medium": "ปานกลาง", "low": "ต่ำ", "info": "ข้อสังเกต"},
      findings: "ปัญหาที่พบ",
      noFindings: "ครั้งนี้ไม่มีรายการแจ้ง",
      line: "บรรทัด {n}",
      related: "บรรทัดที่เกี่ยวข้อง: {list}",
      why: "ทำไมจึงเป็นปัญหา",
      fix: "วิธีแก้",
      here: "ในโค้ดนี้",
      std: "เลขมาตรฐาน",
      unmapped: "ไม่มีเลขที่ตรงกัน",
      owasp: "OWASP Smart Contract Top 10",
      scwe: "OWASP SCWE",
      eth: "EEA EthTrust v3 [S]",
      bugsTitle: "รายการจากบัญชีบั๊กทางการ (ต้นฉบับภาษาอังกฤษ)",
      bugHit: "ตรงกัน",
      bugMaybe: "ขึ้นกับการใช้งานหรือการตั้งค่า",
      more: "ยังมีแบบเดียวกันอีก {n} จุด: บรรทัด {list}",
      expandAll: "เปิดทั้งหมด",
      collapseAll: "ปิดทั้งหมด",
      file: "ไฟล์",
      perm: "แผนผังสิทธิ์",
      permIntro: "ฟังก์ชันที่เคลื่อนย้ายเงินหรือเปลี่ยนกติกา และใครเรียกได้",
      permFn: "ฟังก์ชัน",
      permOps: "ทำอะไร",
      permWho: "ใครเรียกได้",
      permNone: "ไม่พบฟังก์ชันสาธารณะที่เคลื่อนย้ายเงินหรือเปลี่ยนกติกา",
      owners: "ใครถือสิทธิ์ผู้ดูแล",
      ownSingle: "{c}: ผู้ดูแลเป็นที่อยู่เดียว ({h}) จะเป็นวอลเล็ต multisig หรือไม่ ต้องดูที่อยู่นั้นบนเชน ดูจากซอร์สโค้ดไม่ได้",
      ownRoles: "{c}: แบ่งสิทธิ์ตาม role ({h}) แต่ละ role อยู่กับใคร ต้องดูจากบันทึกบนเชน",
      msYes: "ในซอร์สโค้ดมีตรรกะยืนยันแบบ multisig",
      tlYes: "ในซอร์สโค้ดมีการออกแบบ timelock (หน่วงเวลาก่อนมีผล)",
      tlNo: "ไม่พบ timelock ในซอร์สโค้ด: การเปลี่ยนแปลงของผู้ดูแลมีผลทันที",
      twoStep: "การโอนสิทธิ์ผู้ดูแลต้องให้ผู้ดูแลคนใหม่กดยืนยัน (สองขั้น)",
      ops: {"payEth": "โอน ETH ออก", "payToken": "โอนโทเคนออก", "mint": "ผลิตโทเคนเพิ่ม", "burn": "เผาโทเคน", "destroy": "ทำลายคอน⁠แทรก⁠ต์", "delegate": "รันโค้ดอื่น (delegatecall)", "roles": "เปลี่ยนผู้ดูแล / สิทธิ์", "upgrade": "อัปเกรดโค้ด", "freeze": "อายัด / ขึ้นบัญชีดำ", "pause": "หยุดชั่วคราว", "fees": "เปลี่ยนค่าธรรมเนียม", "params": "เปลี่ยนค่าตั้ง / ที่อยู่"},
      who: {"anyone": "ทุกคน", "owner": "ผู้ดูแล (owner)", "role": "ผู้มี role {x}", "addr": "ที่อยู่ {x}", "list": "ที่อยู่ในรายชื่อ {x}", "modifier": "ผู้ที่ผ่าน modifier {x}", "fn": "ผู้ที่ผ่านการตรวจ {x}", "self": "คอน⁠แทรก⁠ต์นี้เองเท่านั้น", "sig": "ผู้ถือลายเซ็นของ {x}", "holder": "ผู้ถือเอง", "internal": "เรียกภายใน", "mixed": "(บางขั้นตอนมีเงื่อนไขอื่น)"},
      flow: "เส้นทางของเงิน",
      flowIntro: "จุดที่ ETH หรือโทเคนถูกโอนออก และโอนให้ใคร",
      flowFn: "ฟังก์ชัน",
      flowAsset: "ทรัพย์สิน",
      flowTo: "โอนให้",
      flowAmt: "จำนวน",
      flowWho: "ใครสั่งได้",
      flowNone: "ไม่พบโค้ดที่โอน ETH หรือโทเคนออก",
      to: {"sender": "ผู้เรียกเอง", "param": "ผู้เรียกกำหนด ({x})", "state": "ที่อยู่ที่เก็บไว้ {x}", "this": "คอน⁠แทรก⁠ต์นี้เอง", "origin": "tx.origin", "other": "{x}"},
      assetToken: "โทเคน {x}",
      assetMint: "โทเคนที่ผลิตใหม่",
      fp: "ลายนิ้วมือสำหรับตรวจซ้ำ",
      fpSource: "ลายนิ้วมือซอร์สโค้ด (sha256)",
      fpRules: "รุ่นของกฎ",
      fpEngine: "เอนจินตรวจ",
      fpParser: "ตัวแยกไวยากรณ์",
      fpBugs: "บัญชีบั๊กคอมไพเลอร์",
      fpBugsVal: "{v} รุ่น {b} บั๊ก ล่าสุดถึง {l}",
      fpTime: "เวลา",
      fpResult: "ลายนิ้วมือผลตรวจ (sha256)",
      fpInput: "แหล่งที่มา",
      fpPaste: "ซอร์สโค้ดที่วาง ({n} ไฟล์)",
      fpSourcify: "ซอร์สโค้ดที่ยืนยันแล้วจาก Sourcify: เชน {chain} ที่อยู่ {addr} คอมไพเลอร์ {ver} ({n} ไฟล์)",
      fpNote: "ตรวจซอร์สโค้ดเดิมด้วยกฎรุ่นเดิมซ้ำ จะได้ผลเหมือนเดิมทุกอย่างยกเว้นเวลา เทียบลายนิ้วมือผลตรวจเพื่อยืนยันได้",
      notes: "โปรดทราบ",
      disc1: "นี่คือ “การตรวจอัตโนมัติของ Dinamics” ไม่ใช่การ audit จากบุคคลที่สาม",
      disc2: "การตรวจอัตโนมัติจับได้เฉพาะปัญหาประเภทที่รู้จักแล้วเท่านั้น การที่ไม่มีรายการแจ้งไม่ได้แปลว่าไม่มีปัญหา",
      disc3: "ข้อยกเว้นใน EthTrust [S] ที่ต้องมีเอกสารและให้คนรีวิว ไม่ได้ตัดสินในที่นี้",
      contact: "ต้องการให้คนรีวิวหรือช่วยแก้ → contact@dinamics.dev",
      print: "บันทึกเป็น PDF",
      printHint: "จะเปิดหน้าต่างพิมพ์ของเบราว์เซอร์ ให้เลือกปลายทางเป็น “บันทึกเป็น PDF”",
      parseWarn: "ซอร์สโค้ดมีข้อผิดพลาดทางไวยากรณ์ ผลด้านล่างอาจไม่ครบ",
      parseFatal: "อ่านซอร์สโค้ดนี้ไม่ได้ (ใกล้บรรทัด {line}): {msg}",
      depHidden: "ไม่ได้แสดงผล {n} รายการที่อยู่ในไลบรารีที่พึ่งพา (เช่น @openzeppelin, lib/) ไฟล์เหล่านั้นใช้เพื่อเข้าใจการสืบทอดเท่านั้น",
      checked: "ตรวจ {n} คอน⁠แทรก⁠ต์: {list}",
      rulesLine: "ตรวจตามกฎ {n} ข้อ: OWASP Smart Contract Top 10 (2026), OWASP SCWE, EEA EthTrust v3 [S] และบัญชีบั๊กทางการของ Solidity",
      cats: {"reentry": "external call และ reentrancy", "access": "การควบคุมสิทธิ์", "proxy": "proxy และการอัปเกรด", "random": "ตัวเลขสุ่มและเวลา", "math": "จำนวนเต็มและความแม่นยำ", "oracle": "ราคาและการป้องกันการซื้อขาย", "input": "ข้อมูลเข้าและลายเซ็น", "dos": "การทำให้ใช้งานไม่ได้ (DoS)", "order": "ลำดับธุรกรรม", "compiler": "คอมไพเลอร์และรูปแบบโค้ด", "token": "สิทธิ์ของทีมโปรเจกต์ในโทเคน"},
      words: {"chainid": "chain id", "nonce": "nonce", "zero": "การตรวจที่อยู่ศูนย์", "malleable": "เพดานค่า s", "updatedAt": "updatedAt (เวลาอัปเดต)", "answer": "answer > 0"},
      fnOf: "{c} · {f}",
      footer: "Dinamics · เครื่องมือฟรี · dinamics.dev",
      langName: "ไทย",
      langLabel: "ภาษา",
      srcLabel: "ซอร์สโค้ด Solidity",
      stSelect: "กำลังเลือกไฟล์ที่ต้องตรวจ: {n} ไฟล์ (Sourcify ส่งมา {m} ไฟล์)…",
      stParse: "กำลังอ่านซอร์สโค้ด: {n} / {total} ไฟล์…",
      stRules: "กำลังตรวจตามกฎ: {n} / {total} ข้อ…",
      stPrep: "กำลังวิเคราะห์ฟังก์ชัน: {n} / {total} ฟังก์ชัน…",
      stLocal: "(เบราว์เซอร์นี้รันการตรวจเบื้องหลังไม่ได้ จึงตรวจในหน้าเว็บทีละช่วง อาจช้ากว่าปกติ)",
      selTarget: "ไฟล์เป้าหมายที่คอมไพล์: {t}",
      selChecked: "ตรวจ {n} ไฟล์ (Sourcify ส่งมา {m} ไฟล์): ตรวจเฉพาะไฟล์เป้าหมายที่คอมไพล์และไฟล์ที่มัน import",
      selAllNoTarget: "Sourcify ไม่ได้ระบุไฟล์เป้าหมายที่คอมไพล์ จึงตรวจครบทั้ง {m} ไฟล์ ผลอาจรวมโค้ดที่ไม่ได้ deploy ขึ้นเชน",
      selAllMissing: "ไม่พบไฟล์เป้าหมาย {t} ในไฟล์ที่ Sourcify ส่งมา จึงตรวจครบทั้ง {m} ไฟล์ ผลอาจรวมโค้ดที่ไม่ได้ deploy ขึ้นเชน",
      selUnresolved: "มี {n} import ที่หาไม่เจอในซอร์สโค้ด ส่วนนั้นจึงไม่ได้ตรวจ: {list}",
      places: "{n} จุด",
      placesAll: "ทั้งหมด {n} จุด (กดเปิดดูทีละจุด)",
      occ: "· {n} จุด",
      countsNote: "ตัวเลขนับหลังรวมรายการแล้ว: กฎเดียวกันที่เจอหลายครั้งในคอน⁠แทรก⁠ต์เดียวนับเป็นหนึ่งรายการ ส่วน “จุด” คือจำนวนครั้งที่เจอ",
      fnsOf: "{c} · {n} ฟังก์ชัน",
      filesN: "{n} ไฟล์",
      fpScope: "ขอบเขตการตรวจ"
    }
  };
  const T = { rules: R, ui: UI, langs: ['zh', 'en', 'ms', 'th'] };
  if (typeof module === 'object' && module.exports) module.exports = T; else root.DN_TEXT = T;
})(typeof globalThis !== 'undefined' ? globalThis : this);

/* Dinamics 合约体检 · 页面逻辑（单文件版和网站版共用）。
 * 检查在浏览器的后台线程（Web Worker）里跑，页面不会卡住；后台线程开不起来时才退回页面里分段跑。
 * 唯一会连的外站是下面这个 Sourcify 公开接口。所有样式和元素都在 #cc 里面。 */
(function () {
  'use strict';
  var SOURCIFY_API = 'https://sourcify.dev/server/v2/contract/';
  var CHAINS = [1, 56, 8453, 42161, 137];
  var LOCALES = { zh: 'zh-CN', en: 'en', ms: 'ms', th: 'th-TH' };
  var SEVS = ['critical', 'high', 'medium', 'low', 'info'];
  var T = window.DN_TEXT;
  // 脚本地址要在这一刻取（之后 document.currentScript 就没有了）；页面上的 #cc 和 window.DN 等文档读完再找
  var cs0 = document.currentScript;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start); else start();
  function start() {
  var root = document.getElementById('cc');
  if (!root || !T || root.getAttribute('data-cc-ready')) return;
  root.setAttribute('data-cc-ready', '1');
  var DN = window.DN && typeof window.DN.on === 'function' ? window.DN : null;
  var BIDI = new RegExp('[' + String.fromCharCode(0x202A) + '-' + String.fromCharCode(0x202E) + String.fromCharCode(0x2066) + '-' + String.fromCharCode(0x2069) + String.fromCharCode(0x200E) + String.fromCharCode(0x200F) + String.fromCharCode(0x2029) + ']', 'g');
  var SAMPLE = [
    '// SPDX-License-Identifier: MIT',
    'pragma solidity ^0.8.20;',
    '',
    'contract DemoVault {',
    '    address public owner;',
    '    uint256 public feeBps = 50;',
    '    mapping(address => uint256) public balances;',
    '',
    '    constructor() { owner = msg.sender; }',
    '',
    '    function deposit() external payable {',
    '        balances[msg.sender] += msg.value;',
    '    }',
    '',
    '    function withdraw(uint256 amount) external {',
    '        require(balances[msg.sender] >= amount, "balance");',
    '        (bool ok, ) = msg.sender.call{value: amount}("");',
    '        require(ok, "send failed");',
    '        balances[msg.sender] -= amount;',
    '    }',
    '',
    '    function setFee(uint256 bps) external {',
    '        feeBps = bps;',
    '    }',
    '',
    '    function emergencyWithdraw(address payable to) external {',
    '        require(tx.origin == owner, "owner");',
    '        to.transfer(address(this).balance);',
    '    }',
    '',
    '    function lucky() external view returns (bool) {',
    '        return uint256(keccak256(abi.encodePacked(block.timestamp, msg.sender))) % 10 == 0;',
    '    }',
    '}',
    ''
  ].join('\n');

  /* ---------- 引擎在哪：网站版是同站的 cc-engine.js，单文件版是页面里的一段文字（做成 Blob） ---------- */
  var engineUrl = null;
  (function () {
    var cs = cs0;
    var attr = cs && cs.getAttribute('data-engine');
    if (attr) engineUrl = new URL(attr, location.href).href;
    else if (cs && cs.src) engineUrl = new URL('cc-engine.js', cs.src).href;
  })();
  function engineText() { var el = document.getElementById('cc-engine-src'); return el ? el.textContent : null; }

  /* ---------- 语言 ---------- */
  function validLang(x) { return T.langs.indexOf(x) >= 0 ? x : null; }
  function pickLang() {
    if (DN) return validLang(DN.lang) || 'zh';
    var q = null; try { q = new URLSearchParams(location.search).get('lang'); } catch (e) { q = null; }
    var saved = null; try { saved = window.localStorage && localStorage.getItem('dinamics-lang'); } catch (e) { saved = null; }
    return validLang(q) || validLang(saved) || 'zh';
  }
  var lang = pickLang(), U = T.ui[lang];
  function colon() { return lang === 'zh' ? '：' : ': '; }
  function sep() { return lang === 'zh' ? '、' : ', '; }

  function $(id) { return document.getElementById(id); }
  // [[one|many]] picks the English singular when n is 1 ("1 file", "2 files"); the other languages do not use it
  function fmt(s, a) { return String(s == null ? '' : s).replace(/\{(\w+)\}/g, function (m, k) { return a && a[k] != null ? String(a[k]) : ''; })
    .replace(/\[\[([^|\]]*)\|([^\]]*)\]\]/g, function (m, one, many) { return a && +a.n === 1 ? one : many; }); }
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === 'class') el.className = v; else if (k === 'text') el.textContent = v; else el.setAttribute(k, v === true ? '' : String(v));
    });
    (kids || []).forEach(function (c) { if (c == null || c === false) return; el.appendChild(typeof c === 'string' ? document.createTextNode(c) : c); });
    return el;
  }
  function link(text, href) { return h('a', { href: href, target: '_blank', rel: 'noopener noreferrer', text: text }); }
  var statusState = null;
  function status(msg, err) { var s = $('cc-status'); s.textContent = msg || ''; s.className = 'cc-status' + (err ? ' cc-err' : ''); }
  function fmtTime(iso) {
    var d = new Date(iso);
    if (!iso || isNaN(d.getTime())) return String(iso || '');
    try { return new Intl.DateTimeFormat(LOCALES[lang], { dateStyle: 'medium', timeStyle: 'medium' }).format(d); } catch (e) { return d.toISOString(); }
  }

  function applyStatic() {
    U = T.ui[lang];
    root.setAttribute('lang', U.htmlLang);
    if (!DN) { document.documentElement.lang = U.htmlLang; document.title = U.pageTitle; }
    var scopes = [root]; var foot = $('cc-page-foot'); if (foot) scopes.push(foot);
    scopes.forEach(function (sc) {
      Array.prototype.forEach.call(sc.querySelectorAll('[data-cc-t]'), function (el) { el.textContent = U[el.getAttribute('data-cc-t')] || ''; });
      Array.prototype.forEach.call(sc.querySelectorAll('[data-cc-tp]'), function (el) { el.setAttribute('placeholder', U[el.getAttribute('data-cc-tp')] || ''); });
      Array.prototype.forEach.call(sc.querySelectorAll('[data-cc-ta]'), function (el) { el.setAttribute('aria-label', U[el.getAttribute('data-cc-ta')] || ''); });
    });
    var nav = $('cc-langs');
    nav.hidden = !!DN;
    nav.setAttribute('aria-label', U.langLabel);
    Array.prototype.forEach.call(nav.querySelectorAll('a'), function (a) { a.setAttribute('aria-current', a.getAttribute('data-cc-lang') === lang ? 'true' : 'false'); });
    var sel = $('cc-chain'), keep = sel.value || String(CHAINS[0]);
    sel.textContent = '';
    CHAINS.forEach(function (id) { sel.appendChild(h('option', { value: String(id), text: U.chains[id] + ' · ' + id })); });
    sel.value = keep;
    if (statusState) status(statusState.f ? statusState.f() : '', statusState.err);
    if (last) render(last.rep, last.files, last.meta, true);
  }
  function setLang(x, fromUser) {
    x = validLang(x); if (!x) return;
    var changed = x !== lang; lang = x;
    if (fromUser && !DN) {
      try { localStorage.setItem('dinamics-lang', x); } catch (e) { /* 没有本地存储也照样换 */ }
      try { var u = new URL(location.href); u.searchParams.set('lang', x); history.replaceState(null, '', u.pathname + u.search + u.hash); } catch (e) { /* file:// 下可能不让改地址 */ }
    }
    if (changed || !applied) { applied = true; applyStatic(); }
  }
  var applied = false;

  function setTab(which) {
    var src = which === 'src';
    $('cc-tab-src').setAttribute('aria-selected', String(src));
    $('cc-tab-addr').setAttribute('aria-selected', String(!src));
    $('cc-pane-src').hidden = !src;
    $('cc-pane-addr').hidden = src;
  }

  /* ---------- 报告 ---------- */
  function whoText(w) {
    if (!w) return U.who.anyone;
    var i = w.indexOf(':'), k = i > 0 ? w.slice(0, i) : w, x = i > 0 ? w.slice(i + 1) : '';
    return U.who[k] ? fmt(U.who[k], { x: x }) : w;
  }
  function noteArgs(f) {
    var a = {};
    Object.keys(f.args || {}).forEach(function (k) { a[k] = f.args[k]; });
    a.line = f.line; a.fn = f.fn; a.contract = f.contract;
    if (a.missing) a.missing = String(a.missing).split(',').map(function (m) { return U.words[m] || m; }).join(sep());
    if (a.who) a.who = whoText(a.who);
    return a;
  }
  function pickNote(args, notes) {
    var a = args || {};
    var c = [a.kind, a.lib && a.why ? a.why + 'Lib' : null, a.why, a.partial ? 'partial' : null, a.auth ? 'auth' : null, a.up ? 'up' : null, a.fromMsg ? 'fromMsg' : null, a.eq ? 'eq' : null, a.trusted ? 'trusted' : null, a.ro ? 'ro' : null, 'default'];
    for (var i = 0; i < c.length; i++) if (c[i] && notes[c[i]]) return notes[c[i]];
    return null;
  }
  function snippet(files, file, line) {
    var src = files[file];
    if (src == null || !line) return null;
    var lines = src.split(/\r\n|\n|\r/);
    var a = Math.max(1, line - 2), b = Math.min(lines.length, line + 2);
    var pre = h('pre', { class: 'cc-code' });
    for (var i = a; i <= b; i++) {
      var text = (lines[i - 1] || ' ').replace(BIDI, function (ch) { return '[U+' + ch.charCodeAt(0).toString(16).toUpperCase() + ']'; });
      pre.appendChild(h('span', { class: 'cc-l' + (i === line ? ' cc-hit' : '') }, [h('span', { class: 'cc-n', text: String(i) }), h('span', { class: 'cc-c', text: text })]));
    }
    return pre;
  }
  function stdRow(label, items) {
    var d = h('div', null, [h('span', { class: 'cc-k', text: label + colon() })]);
    if (!items.length) d.appendChild(h('span', { class: 'cc-v', text: U.unmapped }));
    items.forEach(function (x, i) { if (i) d.appendChild(document.createTextNode(' · ')); d.appendChild(x); });
    return d;
  }
  function stdBlock(std, S) {
    return h('div', { class: 'cc-stds' }, [
      stdRow(U.owasp, (std.owasp || []).map(function (id) { var s = S.owasp[id]; return s ? link(id + ' ' + s[0], s[1]) : h('span', { text: id }); })),
      stdRow(U.scwe, (std.scwe || []).map(function (id) { var s = S.scwe[id]; return s ? link(id + ' ' + s[0], S.scweBase + s[1] + '/' + id + '/') : h('span', { text: id }); })),
      stdRow(U.eth, (std.eth || []).map(function (id) { return link('[S] ' + (S.eth[id] || id), S.ethBase + id); }))
    ]);
  }
  function bugList(b) {
    var box = h('div', { class: 'cc-bugs' });
    var more = h('details', { class: 'cc-bugs-more' }, [h('summary', { text: U.bugMaybe + ' · ' + b.possible.length })]);
    var items = b.confirmed.map(function (x) { return [x, true]; }).concat(b.possible.slice(0, 12).map(function (x) { return [x, false]; }));
    items.forEach(function (p) {
      var x = p[0];
      (p[1] ? box : more).appendChild(h('div', { class: 'cc-bug', lang: 'en' }, [
        h('div', { class: 'cc-bh' }, [link(x.uid + ' ' + x.name, x.link || 'https://docs.soliditylang.org/en/latest/bugs.html'), h('span', { class: 'cc-tag', text: x.severity }), h('span', { class: 'cc-tag' + (p[1] ? ' cc-hit' : ''), lang: U.htmlLang, text: p[1] ? U.bugHit : U.bugMaybe })]),
        h('div', { class: 'cc-bs', text: x.summary || '' })
      ]));
    });
    if (b.possible.length > 12) more.appendChild(h('p', { class: 'cc-more', text: '+' + (b.possible.length - 12) }));
    if (b.possible.length) box.appendChild(more);
    return box;
  }
  // 展开时才画里面的内容：几百条结果也不卡；打印前会全部画出来
  function lazy(det, fill) {
    var done = false;
    det._ccFill = function () { if (!done) { done = true; fill(); } };
    if (det.open) det._ccFill();
    det.addEventListener('toggle', function () { if (det.open) det._ccFill(); });
    return det;
  }
  function placeList(g, files, multi, notes) {
    var box = h('details', { class: 'cc-places' }, [h('summary', { text: fmt(U.placesAll, { n: g.count }) })]);
    return lazy(box, function () {
      var ol = h('ol', { class: 'cc-place-list' });
      g.items.forEach(function (it) {
        var a = noteArgs({ args: it.args, line: it.line, fn: it.fn, contract: it.contract });
        var label = [fmt(U.line, { n: it.line })];
        if (multi && it.file) label.push(it.file);
        if (it.fn) label.push(it.fn);
        var note = pickNote(it.args, notes);
        var d = h('details', { class: 'cc-place' }, [h('summary', null, [h('b', { text: label.join(' · ') }), note ? document.createTextNode(' · ' + fmt(note, a)) : null])]);
        lazy(d, function () {
          if (it.related && it.related.length) d.appendChild(h('p', { class: 'cc-place-note', text: fmt(U.related, { list: it.related.join(', ') }) }));
          var sn = snippet(files, it.file, it.line); if (sn) d.appendChild(sn);
        });
        ol.appendChild(h('li', null, [d]));
      });
      box.appendChild(ol);
    });
  }
  function groupEl(g, files, multi, S) {
    var t = T.rules[g.rule][lang];
    var first = g.items[0];
    var notes = t[3] || {};
    var a = noteArgs({ args: first.args, line: first.line, fn: first.fn, contract: first.contract });
    var meta = [g.rule];
    if (g.count === 1) meta.push(fmt(U.line, { n: first.line }));
    if (g.contract) meta.push(g.fn ? fmt(U.fnOf, { c: g.contract, f: g.fn }) : g.fns.length > 1 ? fmt(U.fnsOf, { c: g.contract, n: g.fns.length }) : g.contract);
    if (multi) meta.push(g.file || fmt(U.filesN, { n: g.files.length }));
    var d = h('details', { class: 'cc-finding', open: g.sev === 'critical' || g.sev === 'high' });
    d.appendChild(h('summary', null, [
      h('span', { class: 'cc-badge cc-s-' + g.sev, text: U.sev[g.sev] }),
      h('span', { class: 'cc-f-title' }, [t[0], g.count > 1 ? h('span', { class: 'cc-f-count', text: fmt(U.places, { n: g.count }) }) : null]),
      h('span', { class: 'cc-f-meta', text: meta.join(' · ') })
    ]));
    var body = h('div', { class: 'cc-f-body' });
    d.appendChild(body);
    return lazy(d, function () {
      var note = pickNote(first.args, notes);
      if (note) body.appendChild(h('p', { class: 'cc-f-note', text: (g.count > 1 ? fmt(U.line, { n: first.line }) + colon() : '') + fmt(note, a) }));
      if (first.related && first.related.length) body.appendChild(h('p', { class: 'cc-f-note', text: fmt(U.related, { list: first.related.join(', ') }) }));
      var sn = snippet(files, first.file, first.line); if (sn) body.appendChild(sn);
      if (g.count > 1) body.appendChild(placeList(g, files, multi, notes));
      body.appendChild(h('h4', { text: U.why })); body.appendChild(h('p', { text: fmt(t[1], a) }));
      body.appendChild(h('h4', { text: U.fix })); body.appendChild(h('p', { text: fmt(t[2], a) }));
      if (g.bugs) { body.appendChild(h('h4', { text: U.bugsTitle })); body.appendChild(bugList(g.bugs)); }
      body.appendChild(h('h4', { text: U.std })); body.appendChild(stdBlock(g.std, S));
    });
  }
  function table(cols, rows) {
    var tb = h('tbody');
    rows.forEach(function (r) { tb.appendChild(h('tr', null, r.map(function (cell, i) { var td = h('td', { 'data-k': cols[i] }); td.appendChild(typeof cell === 'string' ? document.createTextNode(cell) : cell); return td; }))); });
    return h('table', { class: 'cc-grid' }, [h('thead', null, [h('tr', null, cols.map(function (c) { return h('th', { text: c }); }))]), tb]);
  }
  function toText(to) { if (!to) return ''; var k = U.to[to.k] ? to.k : 'other'; return fmt(U.to[k], { x: to.text }); }
  function assetText(r) { if (r.asset === 'ETH') return 'ETH'; if (r.asset.indexOf('mint:') === 0) return U.assetMint; return fmt(U.assetToken, { x: r.asset.slice(6) }); }
  function section(title, intro, id) {
    var s = h('section', { class: 'cc-block' }, [h('h3', { text: title, id: id || null })]);
    if (intro) s.appendChild(h('p', { class: 'cc-intro', text: intro }));
    return s;
  }
  var last = null;
  function render(rep, files, meta, keepScroll, done) {
    last = { rep: rep, files: files, meta: meta };
    var box0 = $('cc-report');
    box0.textContent = '';
    box0.hidden = false;
    var multi = Object.keys(files).length > 1;
    var S = rep.stdTable;
    var depFiles = {};
    rep.input.files.forEach(function (x) { if (x.dependency) depFiles[x.path] = true; });
    var printBtn = h('button', { class: 'cc-btn cc-no-print', type: 'button', id: 'cc-print', text: U.print, title: U.printHint });
    printBtn.addEventListener('click', doPrint);
    var no = rep.resultDigest.slice(0, 4).toUpperCase() + '-' + rep.resultDigest.slice(4, 8).toUpperCase();
    box0.appendChild(h('div', { class: 'cc-rep-head' }, [h('div', null, [h('p', { class: 'cc-rep-no', text: fmt(U.reportNo, { no: no }) }), h('h2', { text: U.reportTitle, id: 'cc-rep-title' }), h('p', { class: 'cc-rep-meta', text: fmtTime(rep.time) + ' · sha256 ' + rep.input.fingerprint.slice(0, 16) + '…' })]), printBtn]));

    var sum = section(U.summary);
    var box = h('div', { class: 'cc-summary' });
    box.appendChild(h('p', { class: 'cc-verdict cc-v-' + rep.verdict, text: U.verdict[rep.verdict] }));
    var occ = rep.occurrences || rep.counts, anyOcc = false;
    box.appendChild(h('div', { class: 'cc-counts' }, SEVS.map(function (s) {
      var extra = occ[s] !== rep.counts[s]; if (extra) anyOcc = true;
      return h('span', { class: 'cc-count' }, [h('span', { class: 'cc-badge cc-s-' + s, text: U.sev[s] }), h('b', { text: String(rep.counts[s]) }), extra ? h('small', { text: fmt(U.occ, { n: occ[s] }) }) : null]);
    })));
    if (anyOcc) box.appendChild(h('p', { class: 'cc-counts-note', text: U.countsNote }));
    var names = rep.contracts.filter(function (c) { return !depFiles[c.file] && c.kind !== 'interface'; }).map(function (c) { return c.name; });
    var lines = h('ul', { class: 'cc-sum-lines' });
    var sel = rep.input.selection;
    if (sel) {
      if (sel.mode === 'target') { lines.appendChild(h('li', { class: 'cc-strong', text: fmt(U.selChecked, { n: sel.checked, m: sel.total }) })); lines.appendChild(h('li', { text: fmt(U.selTarget, { t: sel.target }) })); }
      else lines.appendChild(h('li', { class: 'cc-strong', text: sel.reason === 'targetMissing' ? fmt(U.selAllMissing, { t: sel.target, m: sel.total }) : fmt(U.selAllNoTarget, { m: sel.total }) }));
      if (sel.unresolvedCount) lines.appendChild(h('li', { text: fmt(U.selUnresolved, { n: sel.unresolvedCount, list: sel.unresolved.slice(0, 5).map(function (u) { return u.import; }).join(sep()) + (sel.unresolvedCount > 5 ? ' …' : '') }) }));
    }
    lines.appendChild(h('li', { text: fmt(U.checked, { n: names.length, list: names.slice(0, 12).join(sep()) + (names.length > 12 ? ' …' : '') }) }));
    lines.appendChild(h('li', { text: fmt(U.rulesLine, { n: rep.ruleCount }) }));
    if (rep.dependencyFindingsHidden) lines.appendChild(h('li', { text: fmt(U.depHidden, { n: rep.dependencyFindingsHidden }) }));
    box.appendChild(lines);
    if (rep.parseErrors.length) {
      var pe = rep.parseErrors[0];
      box.appendChild(h('div', { class: 'cc-warn' }, [h('b', { text: U.parseWarn }), h('br'), document.createTextNode(fmt(U.parseFatal, { line: pe.line, msg: pe.msg }) + (multi && pe.file ? ' · ' + pe.file : ''))]));
    }
    sum.appendChild(box);
    box0.appendChild(sum);

    var tasks = [];
    var fs = section(U.findings);
    var tb = h('div', { class: 'cc-toolbar cc-no-print' });
    var ex = h('button', { class: 'cc-btn', type: 'button', text: U.expandAll }), co = h('button', { class: 'cc-btn', type: 'button', text: U.collapseAll });
    ex.addEventListener('click', function () { setAll(true); }); co.addEventListener('click', function () { setAll(false); });
    tb.appendChild(ex); tb.appendChild(co);
    if (rep.groups.length) fs.appendChild(tb);
    if (!rep.groups.length) fs.appendChild(h('p', { class: 'cc-intro', text: U.noFindings }));
    var lastSev = null;
    box0.appendChild(fs);
    rep.groups.forEach(function (g) {
      tasks.push(function () {
        if (g.sev !== lastSev) { fs.appendChild(h('p', { class: 'cc-cat', text: U.sev[g.sev] })); lastSev = g.sev; }
        fs.appendChild(groupEl(g, files, multi, S));
      });
    });

    tasks.push(function () {
    var pm = section(U.perm, U.permIntro);
    if (!rep.permissions.length) pm.appendChild(h('p', { class: 'cc-intro', text: U.permNone }));
    else pm.appendChild(table([U.permFn, U.permOps, U.permWho], rep.permissions.map(function (r) {
      var who = h('span', { class: r.who === 'anyone' ? 'cc-who-any' : '', text: whoText(r.who) + (r.mixed ? ' ' + U.who.mixed : '') });
      return [h('span', null, [h('code', { text: r.contract + '.' + r.fn }), document.createTextNode(' · ' + fmt(U.line, { n: r.line }))]), r.ops.map(function (o) { return U.ops[o] || o; }).join(sep()), who];
    })));
    if (rep.owners.length) {
      pm.appendChild(h('h3', { class: 'cc-owners-h', text: U.owners }));
      pm.appendChild(h('ul', { class: 'cc-owners' }, rep.owners.map(function (o) {
        var extra = [o.multisigInCode ? U.msYes : null, o.timelockInCode ? U.tlYes : U.tlNo, o.twoStep ? U.twoStep : null].filter(Boolean).join(' ');
        return h('li', null, [document.createTextNode(fmt(o.kind === 'roles' ? U.ownRoles : U.ownSingle, { c: o.contract, h: o.holder })), h('span', { text: extra })]);
      })));
    }
    box0.appendChild(pm);
    });

    tasks.push(function () {
    var fl = section(U.flow, U.flowIntro);
    if (!rep.flows.length) fl.appendChild(h('p', { class: 'cc-intro', text: U.flowNone }));
    else fl.appendChild(table([U.flowFn, U.flowAsset, U.flowTo, U.flowAmt, U.flowWho], rep.flows.map(function (r) {
      return [h('span', null, [h('code', { text: r.contract + '.' + r.fn }), document.createTextNode(' · ' + fmt(U.line, { n: r.line }))]), assetText(r), toText(r.to), h('code', { text: r.amount || '' }), h('span', { class: r.who === 'anyone' ? 'cc-who-any' : '', text: whoText(r.who) })];
    })));
    box0.appendChild(fl);
    });

    tasks.push(function () {
    var fp = section(U.fp);
    var src = rep.input.source === 'sourcify'
      ? fmt(U.fpSourcify, { chain: (U.chains[meta.chainId] || '') + ' ' + meta.chainId, addr: meta.address, ver: rep.input.compiler || '?', n: rep.input.files.length })
      : fmt(U.fpPaste, { n: rep.input.files.length });
    var rows = [[U.fpSource, rep.input.fingerprint, true], [U.fpInput, src]];
    if (sel) rows.push([U.fpScope, sel.mode === 'target' ? fmt(U.selChecked, { n: sel.checked, m: sel.total }) + ' · ' + sel.target : fmt(U.selAllNoTarget, { m: sel.total })]);
    rows = rows.concat([[U.fpRules, rep.rulesVersion + ' · ' + rep.ruleCount], [U.fpEngine, rep.engine], [U.fpParser, rep.parser],
      [U.fpBugs, fmt(U.fpBugsVal, { v: rep.bugsData.versions, b: rep.bugsData.bugs, l: rep.bugsData.latest })], [U.fpTime, fmtTime(rep.time) + ' (' + rep.time + ')'], [U.fpResult, rep.resultDigest, true]]);
    var dl = h('dl', { class: 'cc-fp' });
    rows.forEach(function (r) { dl.appendChild(h('dt', { text: r[0] })); dl.appendChild(h('dd', { class: r[2] ? 'cc-mono' : '', text: r[1] })); });
    fp.appendChild(dl);
    fp.appendChild(h('p', { class: 'cc-fp-note', text: U.fpNote }));
    box0.appendChild(fp);

    var nt = section(U.notes);
    nt.appendChild(h('div', { class: 'cc-notes' }, [h('p', { text: U.disc1 }), h('p', { text: U.disc2 }), h('p', { text: U.disc3 })]));
    box0.appendChild(nt);
    var parts = U.contact.split('contact@dinamics.dev');
    box0.appendChild(h('p', { class: 'cc-contact', id: 'cc-contact-line' }, [parts[0], h('a', { href: 'mailto:contact@dinamics.dev', text: 'contact@dinamics.dev' }), parts[1] || '']));
    });
    if (!keepScroll) box0.scrollIntoView({ behavior: 'smooth', block: 'start' });
    // 一次只画一小段（大约一帧的时间），画完再告诉调用的人；换语言重画时，旧的那一轮自动停下
    var token = ++renderToken;
    (function pump() {
      if (token !== renderToken) return;
      var end = performance.now() + 12;
      while (tasks.length && performance.now() < end) tasks.shift()();
      if (tasks.length) setTimeout(pump, 0); else if (done) done();
    })();
  }
  var renderToken = 0;
  function setAll(open) { Array.prototype.forEach.call(root.querySelectorAll('details.cc-finding'), function (d) { if (open && d._ccFill) d._ccFill(); d.open = open; }); }
  var openState = null;
  function openForPrint() { var all = root.querySelectorAll('#cc-report details'); openState = Array.prototype.map.call(all, function (d) { return d.open; }); Array.prototype.forEach.call(all, function (d) { if (d._ccFill) d._ccFill(); }); all = root.querySelectorAll('#cc-report details'); Array.prototype.forEach.call(all, function (d) { if (d._ccFill) d._ccFill(); d.open = true; }); }
  function restoreAfterPrint() { if (!openState) return; Array.prototype.forEach.call(root.querySelectorAll('#cc-report details'), function (d, i) { d.open = i < openState.length ? !!openState[i] : false; }); openState = null; }
  function doPrint() { openForPrint(); window.print(); }

  /* ---------- 跑检查：后台线程优先，开不起来就在页面里分段跑 ---------- */
  var worker = null, workerFailed = false, pending = null, seq = 0, mainEngine = false;
  function startWorker() {
    if (worker || workerFailed || typeof Worker === 'undefined') { if (typeof Worker === 'undefined') workerFailed = true; return worker; }
    try {
      var url = engineUrl;
      if (!url) { var txt = engineText(); if (!txt) throw new Error('engine'); url = URL.createObjectURL(new Blob([txt], { type: 'text/javascript' })); }
      worker = new Worker(url);
      worker.onmessage = onWorkerMsg;
      worker.onerror = function (ev) { if (ev && ev.preventDefault) ev.preventDefault(); failWorker(); };
    } catch (e) { failWorker(); }
    return worker;
  }
  function failWorker() {
    if (worker) { try { worker.terminate(); } catch (e) { /* 已经停了 */ } }
    worker = null; workerFailed = true;
    if (pending) runLocal(pending);
  }
  function onWorkerMsg(ev) {
    var m = ev.data || {};
    if (!pending || m.id !== pending.id) return;
    if (m.type === 'progress') showProgress(m.p);
    else if (m.type === 'done') { var job = pending; pending = null; finish(job, m.report); }
    else if (m.type === 'error') { var j2 = pending; pending = null; fail(j2, m.message); }
  }
  function loadMainEngine(cb) {
    if (window.DNCheck) { mainEngine = true; cb(); return; }
    var s = document.createElement('script');
    if (engineUrl) { s.src = engineUrl; s.onload = function () { mainEngine = true; cb(); }; s.onerror = function () { var j = pending; pending = null; fail(j, 'cc-engine.js'); }; document.head.appendChild(s); }
    else { s.textContent = engineText() || ''; document.head.appendChild(s); mainEngine = !!window.DNCheck; cb(); }
  }
  function runLocal(job) {
    pending = job;
    loadMainEngine(function () {
      var E = window.DNCheck, it;
      if (!E) { pending = null; fail(job, 'engine'); return; }
      try { it = job.mode === 'sourcify' ? E.analyzeSourcifySteps(job.input, job.opts) : E.analyzeSteps(job.input, job.opts); } catch (e) { pending = null; fail(job, e && e.message); return; }
      (function step() {
        var end = performance.now() + 24, r = null;
        try {
          for (;;) { r = it.next(); if (r.done) { pending = null; finish(job, r.value); return; } if (performance.now() > end) break; }
        } catch (e) { pending = null; fail(job, e && e.message); return; }
        showProgress(r.value, true);
        setTimeout(step, 0);
      })();
    });
  }
  function setBusy(on) {
    ['cc-run', 'cc-fetch', 'cc-sample', 'cc-clear'].forEach(function (id) { $(id).disabled = on; });
    $('cc-progress').hidden = !on;
    if (on) $('cc-bar').style.width = '2%';
  }
  function setStatus(f, err) { statusState = { f: f, err: !!err }; status(f(), err); }
  function showProgress(p, local) {
    if (!p) return;
    var pct = p.phase === 'select' ? 4 : p.phase === 'parse' ? 5 + 40 * p.done / Math.max(1, p.total) : p.phase === 'prep' ? 45 + 15 * p.done / Math.max(1, p.total) : 60 + 38 * p.done / Math.max(1, p.total);
    $('cc-bar').style.width = Math.min(99, Math.round(pct)) + '%';
    setStatus(function () {
      var s = p.phase === 'select' ? fmt(U.stSelect, { n: p.done, m: p.total }) : p.phase === 'parse' ? fmt(U.stParse, { n: p.done, total: p.total }) : p.phase === 'prep' ? fmt(U.stPrep, { n: p.done, total: p.total }) : fmt(U.stRules, { n: p.done, total: p.total });
      return s + (local ? ' ' + U.stLocal : '');
    });
  }
  function analyzeJob(job) {
    if (pending) return;
    job.id = ++seq; job.t0 = performance.now();
    setBusy(true);
    setStatus(function () { return U.stRunning; });
    pending = job;
    var w = startWorker();
    if (w) { try { w.postMessage({ type: 'analyze', id: job.id, mode: job.mode, input: job.input, opts: job.opts }); } catch (e) { failWorker(); } }
    else runLocal(job);
  }
  function finish(job, rep) {
    $('cc-bar').style.width = '100%';
    var tr = performance.now();
    try {
      render(rep, job.files, job.meta || {}, false, function () {
        window.__lastReport = rep;
        var ms = Math.max(1, Math.round(performance.now() - job.t0));
        window.__ccTiming = { totalMs: ms, renderMs: Math.round(performance.now() - tr), engine: worker && !workerFailed ? 'worker' : 'page' };
        setStatus(function () { return fmt(U.stDone, { ms: ms }) + (mainEngine && workerFailed ? ' ' + U.stLocal : ''); });
        setBusy(false);
      });
    } catch (e) { setStatus(function () { return fmt(U.parseFatal, { line: 0, msg: e && e.message ? e.message : String(e) }); }, true); setBusy(false); }
  }
  function fail(job, msg) {
    setBusy(false);
    setStatus(function () { return fmt(U.parseFatal, { line: 0, msg: msg || '?' }); }, true);
  }
  function onRun() {
    var src = $('cc-src').value;
    if (!src.trim()) { setStatus(function () { return U.stEmpty; }, true); return; }
    var files = { 'input.sol': src };
    analyzeJob({ mode: 'files', input: { files: files }, opts: { source: 'paste' }, files: files, meta: {} });
  }
  function onFetch() {
    var addr = $('cc-addr').value.trim(), chain = $('cc-chain').value;
    if (!/^0x[0-9a-fA-F]{40}$/.test(addr)) { setStatus(function () { return U.stBadAddr; }, true); return; }
    setStatus(function () { return U.stFetching; });
    var btn = $('cc-fetch'); btn.disabled = true;
    fetch(SOURCIFY_API + chain + '/' + addr + '?fields=sources,compilation', { headers: { Accept: 'application/json' }, cache: 'no-store', referrerPolicy: 'no-referrer', credentials: 'omit' })
      .then(function (res) {
        if (res.status === 404) return { notFound: true };
        if (!res.ok) throw new Error('HTTP ' + res.status);
        return res.json();
      })
      .then(function (j) {
        btn.disabled = false;
        if (!j || j.notFound) { setStatus(function () { return U.stNotFound; }, true); return; }
        var files = {}, srcs = j.sources || {};
        Object.keys(srcs).forEach(function (p) { if (srcs[p] && typeof srcs[p].content === 'string') files[p] = srcs[p].content; });
        var comp = j.compilation || {};
        if (!Object.keys(files).length || (comp.language && comp.language !== 'Solidity')) { setStatus(function () { return U.stNotFound; }, true); return; }
        var n = Object.keys(files).length;
        setStatus(function () { return fmt(U.stFetched, { n: n }); });
        analyzeJob({ mode: 'sourcify', input: { sources: files, compilation: comp }, opts: { chainId: chain, address: addr }, files: files, meta: { chainId: chain, address: addr } });
      })
      .catch(function (e) { btn.disabled = false; setStatus(function () { return fmt(U.stNetErr, { msg: e && e.message ? e.message : String(e) }); }, true); });
  }

  /* ---------- 开始 ---------- */
  setLang(lang, false);
  $('cc-tab-src').addEventListener('click', function () { setTab('src'); });
  $('cc-tab-addr').addEventListener('click', function () { setTab('addr'); });
  $('cc-run').addEventListener('click', onRun);
  $('cc-fetch').addEventListener('click', onFetch);
  $('cc-sample').addEventListener('click', function () { $('cc-src').value = SAMPLE; $('cc-sample-note').hidden = false; statusState = null; status(''); });
  $('cc-clear').addEventListener('click', function () { $('cc-src').value = ''; $('cc-sample-note').hidden = true; $('cc-report').hidden = true; $('cc-report').textContent = ''; last = null; statusState = null; status(''); });
  $('cc-src').addEventListener('keydown', function (e) { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') onRun(); });
  Array.prototype.forEach.call($('cc-langs').querySelectorAll('a'), function (a) {
    a.addEventListener('click', function (e) { e.preventDefault(); setLang(a.getAttribute('data-cc-lang'), true); });
  });
  if (DN) DN.on(function (x) { setLang(validLang(x) || validLang(DN.lang) || lang, false); });
  window.addEventListener('beforeprint', openForPrint);
  window.addEventListener('afterprint', restoreAfterPrint);
  // 页面空闲时先把检查引擎在后台载入（网站版这时才下载 cc-engine.js）
  (window.requestIdleCallback || function (f) { return setTimeout(f, 1200); })(function () { startWorker(); }, { timeout: 4000 });
  }
})();
