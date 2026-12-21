[![Experz · Gabay sa mga paraan ng pagtatrabaho ng mga eksperto](../media/experz.png)](https://dankezo.github.io/experz/fil/)

<p align="center"><a href="../../README.md">English</a> · <a href="vi.md">Tiếng Việt</a> · <a href="zh.md">中文</a> · <a href="fr.md">Français</a> · <a href="ru.md">Русский</a> · <a href="es.md">Español</a> · <strong>Filipino</strong> · <a href="th.md">ไทย</a> · <a href="ja.md">日本語</a> · <a href="ko.md">한국어</a></p>

# Experz

**Magsimula sa problema. Alamin kung paano ito hinarap ng isang eksperto. Suriin ang pinagmulan.**

Ang Experz ay isang independiyenteng wiki ng mga talakayan, artikulo at pamamaraan sa teknolohiya, pananalapi, negosyo at kalusugan. Puwedeng dumiretso ang mambabasa sa eksaktong bahagi ng isang talakayan. Makukuha rin ng AI agent ang mga sangguniang iyon sa isang maliit na file na may numero ng bersyon.

[Tuklasin ang wiki](https://dankezo.github.io/experz/fil/) · [▶ Panoorin ang 32-segundong trailer · EN](https://dankezo.github.io/experz/media/) · [Mga pinakabagong post](https://dankezo.github.io/experz/fil/#news) · [Gabay para sa mga agent](https://dankezo.github.io/experz/llms.txt) · [Saklaw ng mga sanggunian](../../research/video-backlog.md)

## Subukan sa isang tunay na problema

| Tanong | Saan magsisimula |
| --- | --- |
| Bakit napagpapalit ng modelo ko ang dalawang klase? | [Suriin ang ilang halimbawa bago sanayin ang modelo](https://dankezo.github.io/experz/fil/#lesson/inspect-training-data) at tingnan kung tugma ang mga label sa datos. |
| Anong mga bug sa interface ang nakakalusot kapag iisang script ang sinusunod sa pag-test? | [Pakinggan si Lauren Tan sa 36:08](https://dankezo.github.io/experz/fil/#original/tan-palmer-factory/2168) at subukan ang property-based testing sa isang search field. |
| Sulit bang magdagdag ng pangalawang GPU? | [Baguhin ang oras ng paghihintay](https://dankezo.github.io/experz/fil/#read/musk-tomorrowx-training) at ihambing ang dami ng larawang napoproseso bawat segundo sa gastos para sa bawat larawan. |

Magbukas ng profile para makita ang mga aralin, post, mahahalagang yugto ng karera at kaganapan. Piliin ang **Kopyahin para sa agent** para maibahagi ang napiling sanggunian kasama ang konteksto nito. Kung hindi mapanood ang video sa wiki, gamitin ang link papunta sa site ng naglathala.

## Kumuha ng isang teknik

Tingnan ang [manifest](https://dankezo.github.io/experz/manifest.json), maghanap sa [index para sa napiling wika](https://dankezo.github.io/experz/index/en/search.json) at kunin ang [file ng teknik na kailangan mo](https://dankezo.github.io/experz/techniques/inspect-training-data.json). Suriin ang bersyon, orihinal na sanggunian at mga limitasyon bago gamitin ang teknik.

Pagkatapos ng lokal na build, patakbuhin ang mga command na ito mula sa root directory ng repository.

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
```

Para sa pananaliksik gamit ang video, magsimula sa [index ng mga transcript ng isang tao](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json). Ang pagkakaroon ng mga subtitle ay hindi sapat para matiyak kung ano ang sinabi niya. Kung kulang ang ebidensiya, tukuyin kung ano pa ang kailangan.

## Patakbuhin sa sariling computer

Gamitin ang **Node.js 24** at **Python 3.12**.

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Buksan ang [lokal na site](http://127.0.0.1:4321/fil/). Gamitin ang `npm run dev` para baguhin ang interface. Gumagawa rin ang production build ng mga file na Markdown, JSON at RSS. Bago subukang magsumite sa form, itakda ang `PUBLIC_EXPERZ_API` sa URL ng lokal na Worker. Sa default na setting, ipinapadala ang mga kahilingan sa aktuwal na pila para sa pagsusuri.

<details>
<summary><strong>Mga dapat suriin bago magbukas ng pull request</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

Itakda ang `BASE_PATH=/experz/` sa pagbuo ng site at sa pagpapatakbo ng mga browser test para tumugma ang path sa ginagamit ng GitHub Pages.

</details>

## Mga wika at sanggunian

Magagamit ang interface sa Ingles, Vietnamese, Tsino, Pranses, Ruso, Espanyol, Filipino, Thai, Hapones at Koreano. Ang mga file ng teknik ay nasa unang anim na wika. Karamihan sa mahahabang pagsusuri ng mga editor ay nasa Vietnamese. Kapag walang salin, ipinapakita sa orihinal na wika ang ilang materyal.

Araw-araw, naghahanap ang sistema ng mga bagong materyal mula sa mga pampublikong sanggunian at ipinipila ang mga ito para sa pagsusuri. Para magmungkahi ng isang tao, buksan ang wiki at magsumite ng isang pampublikong link. Sapat na ang isang artikulo kung may kapaki-pakinabang itong itinuturo. Sinusuri ng mga editor ang pagkakakilanlan ng may-akda at ang ebidensiya bago ilathala ang mga pagbabago sa pamamagitan ng pull request.

Sariling pananaliksik ng Experz ang batayan ng mga profile. Ang pagbanggit sa isang tao ay hindi nangangahulugang iniendorso niya ang proyekto. Nananatili sa kani-kanilang may-ari ang mga karapatan sa orihinal na mga gawa.

[Pagproseso ng datos](../../tools/README.md) · [Pagsusuri ng transcript](../../tools/TRANSCRIPTS.md) · [Paggamit ng Dot](../../DOT.md) · [API para sa mga mungkahi](../../worker/README.md) · [Pananaliksik](../../RESEARCH.md) · [Mga ilustrasyon](../../ART.md)
