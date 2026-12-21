[![Experz · คู่มือเรียนรู้วิธีทำงานของผู้เชี่ยวชาญ](../media/experz.png)](https://dankezo.github.io/experz/th/)

<p align="center"><a href="../../README.md">English</a> · <a href="vi.md">Tiếng Việt</a> · <a href="zh.md">中文</a> · <a href="fr.md">Français</a> · <a href="ru.md">Русский</a> · <a href="es.md">Español</a> · <a href="fil.md">Filipino</a> · <strong>ไทย</strong> · <a href="ja.md">日本語</a> · <a href="ko.md">한국어</a></p>

# Experz

**ค้นหาจากปัญหาที่เจอ ดูว่าผู้เชี่ยวชาญรับมืออย่างไร แล้วตรวจสอบกับต้นฉบับ**

Experz เป็นวิกิอิสระที่รวบรวมวิดีโอบรรยาย บทความ และวิธีทำงานด้านเทคโนโลยี การเงิน ธุรกิจ และสุขภาพ ผู้อ่านข้ามไปยังช่วงที่สนใจในวิดีโอได้ทันที ส่วนเอเจนต์ AI ก็ดึงหลักฐานชุดเดียวกันได้จากไฟล์ขนาดเล็กที่ระบุเวอร์ชันไว้

[สำรวจวิกิ](https://dankezo.github.io/experz/th/) · [▶ ชมตัวอย่าง 32 วินาที · EN](https://dankezo.github.io/experz/media/) · [โพสต์ล่าสุด](https://dankezo.github.io/experz/th/#news) · [จุดเริ่มต้นสำหรับเอเจนต์](https://dankezo.github.io/experz/llms.txt) · [ขอบเขตของแหล่งข้อมูล](../../research/video-backlog.md)

## ลองแก้ปัญหาที่เจอจริง

| คำถาม | เริ่มจากตรงไหน |
| --- | --- |
| ทำไมโมเดลถึงแยกสองคลาสนี้ผิดบ่อย ๆ | [สุ่มตรวจตัวอย่างก่อนฝึกโมเดล](https://dankezo.github.io/experz/th/#lesson/inspect-training-data) แล้วดูว่าป้ายกำกับตรงกับข้อมูลแต่ละรายการหรือไม่ |
| การทดสอบตามสคริปต์อาจพลาดบั๊กแบบไหนในหน้าจอผู้ใช้ | [ฟัง Lauren Tan ที่นาที 36:08](https://dankezo.github.io/experz/th/#original/tan-palmer-factory/2168) แล้วลองทดสอบช่องค้นหาโดยกำหนดคุณสมบัติที่ต้องเป็นจริงเสมอ (property-based testing) |
| เพิ่ม GPU อีกตัวจะคุ้มไหม | [ปรับเวลาที่ต้องรอ](https://dankezo.github.io/experz/th/#read/musk-tomorrowx-training) แล้วเปรียบเทียบจำนวนภาพที่ประมวลผลได้ต่อวินาทีกับต้นทุนต่อภาพ |

เปิดโปรไฟล์เพื่อดูบทเรียน โพสต์ จุดเปลี่ยนสำคัญในเส้นทางอาชีพ และกิจกรรม เลือก **คัดลอกให้เอเจนต์** เพื่อส่งต่อแหล่งข้อมูลที่เลือกพร้อมบริบท หากเล่นวิดีโอในวิกิไม่ได้ ให้ใช้ลิงก์บนหน้าวิดีโอเพื่อเปิดดูจากเว็บไซต์ของผู้เผยแพร่โดยตรง

## ดึงข้อมูลทีละเทคนิค

เริ่มที่ [ไฟล์ manifest](https://dankezo.github.io/experz/manifest.json) ค้นหาใน [ดัชนีของภาษาที่เลือก](https://dankezo.github.io/experz/index/en/search.json) แล้วดาวน์โหลด [ไฟล์ของเทคนิคที่ต้องการ](https://dankezo.github.io/experz/techniques/inspect-training-data.json) ตรวจสอบเวอร์ชัน แหล่งข้อมูลต้นฉบับ และข้อจำกัดก่อนนำไปใช้

หลังจากบิลด์เว็บไซต์ในเครื่องแล้ว ให้รันคำสั่งเหล่านี้จากโฟลเดอร์หลักของรีโพซิทอรี

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
```

เมื่อต้องการค้นข้อมูลจากวิดีโอ ให้เริ่มจาก [ดัชนีบทถอดเสียงของแต่ละคน](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json) การมีคำบรรยายเพียงอย่างเดียวยังยืนยันไม่ได้ว่าใครพูดอะไร หากหลักฐานไม่ครบ ให้ระบุว่ายังขาดข้อมูลส่วนใด

## รันเว็บไซต์ในเครื่อง

ใช้ **Node.js 24** และ **Python 3.12**

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

เปิด [เว็บไซต์ในเครื่อง](http://127.0.0.1:4321/th/) ใช้ `npm run dev` เมื่อต้องการแก้ไขหน้าตาเว็บไซต์ การบิลด์สำหรับเผยแพร่จะสร้างไฟล์ Markdown, JSON และ RSS ด้วย ก่อนทดสอบส่งแบบฟอร์ม ให้ตั้งค่า `PUBLIC_EXPERZ_API` เป็น URL ของ Worker ที่รันในเครื่อง เพราะค่าเริ่มต้นจะส่งคำขอเข้าคิวจริง

<details>
<summary><strong>รายการตรวจสอบก่อนเปิด pull request</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

ตั้งค่า `BASE_PATH=/experz/` ทั้งตอนบิลด์และตอนทดสอบผ่านเบราว์เซอร์ เพื่อให้เส้นทางตรงกับที่ใช้บน GitHub Pages

</details>

## ภาษาและแหล่งข้อมูล

อินเทอร์เฟซรองรับภาษาอังกฤษ เวียดนาม จีน ฝรั่งเศส รัสเซีย สเปน ฟิลิปิโน ไทย ญี่ปุ่น และเกาหลี ชุดข้อมูลเทคนิคมีให้ใช้ในหกภาษาแรก บทวิเคราะห์ขนาดยาวส่วนใหญ่เขียนเป็นภาษาเวียดนาม บางรายการจะแสดงภาษาต้นฉบับหากยังไม่มีคำแปล

ระบบจะสแกนแหล่งข้อมูลสาธารณะทุกวันและส่งเนื้อหาใหม่เข้าคิวตรวจสอบ หากต้องการเสนอชื่อใคร ให้เปิดวิกิแล้วส่งลิงก์ที่เปิดอ่านได้สาธารณะเพียงหนึ่งลิงก์ บทความเดียวก็เพียงพอหากมีเรื่องที่เป็นประโยชน์ให้เรียนรู้ ทีมบรรณาธิการจะตรวจสอบที่มา ผู้เขียน และหลักฐานก่อนเผยแพร่ผ่าน pull request

Experz จัดทำโปรไฟล์โดยอิสระ การปรากฏชื่อในวิกิไม่ได้หมายความว่าบุคคลนั้นรับรองโครงการนี้ สิทธิ์ในผลงานต้นฉบับยังคงเป็นของเจ้าของผลงานแต่ละราย

[ขั้นตอนประมวลผลข้อมูล](../../tools/README.md) · [ตรวจสอบบทถอดเสียง](../../tools/TRANSCRIPTS.md) · [ขั้นตอนการใช้ Dot](../../DOT.md) · [API เสนอชื่อ](../../worker/README.md) · [งานค้นคว้า](../../RESEARCH.md) · [ภาพประกอบ](../../ART.md)
