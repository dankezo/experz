[![Experz · Les méthodes de travail des spécialistes](../media/experz.png)](https://dankezo.github.io/experz/fr/)

<p align="center"><a href="../../README.md">English</a> · <a href="vi.md">Tiếng Việt</a> · <a href="zh.md">中文</a> · <strong>Français</strong> · <a href="ru.md">Русский</a> · <a href="es.md">Español</a> · <a href="fil.md">Filipino</a> · <a href="th.md">ไทย</a> · <a href="ja.md">日本語</a> · <a href="ko.md">한국어</a></p>

# Experz

**Partez d’un problème. Découvrez comment un spécialiste l’a abordé. Vérifiez la source.**

Experz est un wiki indépendant qui rassemble des conférences, des articles et des méthodes de travail en technologie, en finance, en gestion et en santé. Les lecteurs accèdent directement au passage qui les intéresse. Les agents peuvent retrouver les mêmes références dans un petit fichier versionné.

[Explorer le wiki](https://dankezo.github.io/experz/fr/) · [▶ Voir la vidéo de 32 secondes · EN](https://dankezo.github.io/experz/media/) · [Dernières publications](https://dankezo.github.io/experz/fr/#news) · [Accès pour les agents](https://dankezo.github.io/experz/llms.txt) · [État des sources](../../research/video-backlog.md)

## Trois problèmes concrets

| Question | Point de départ |
| --- | --- |
| Pourquoi mon modèle confond-il deux classes ? | [Examinez un échantillon avant l’entraînement](https://dankezo.github.io/experz/fr/#lesson/inspect-training-data) et vérifiez que les étiquettes correspondent aux données. |
| Quels défauts de l’interface échappent aux scénarios de test prédéfinis ? | [Écoutez Lauren Tan à 36:08](https://dankezo.github.io/experz/fr/#original/tan-palmer-factory/2168), puis essayez un test fondé sur les propriétés d’un champ de recherche. |
| Un deuxième GPU serait-il rentable ? | [Faites varier le temps d’attente](https://dankezo.github.io/experz/fr/#read/musk-tomorrowx-training) et comparez le nombre d’images traitées par seconde au coût par image. |

Ouvrez un profil pour parcourir les leçons, les publications, les étapes du parcours professionnel et les événements. Le bouton **Copier pour l’agent** permet de transmettre la source choisie avec son contexte. Si la lecture intégrée est bloquée, la page de la vidéo propose un lien vers le site qui l’a publiée.

## Récupérer une fiche technique

Consultez le [manifeste](https://dankezo.github.io/experz/manifest.json), recherchez une méthode dans [l’index de la langue choisie](https://dankezo.github.io/experz/index/en/search.json), puis téléchargez [la fiche correspondante](https://dankezo.github.io/experz/techniques/inspect-training-data.json). Avant de l’utiliser, vérifiez sa version, sa source d’origine et ses limites d’application.

Une fois le site généré en local, exécutez ces commandes à la racine du dépôt.

```sh
python tools/experz.py search "inspect training data" --lang en
python tools/experz.py get inspect-training-data --lang en
python tools/experz.py study --id tan-judges
```

Pour étudier une vidéo, commencez par [l’index des transcriptions de la personne concernée](https://dankezo.github.io/experz/people/lauren-tan/transcript-sources.json). La présence de sous-titres ne suffit pas à établir les propos d’une personne. Si les éléments disponibles sont insuffisants, précisez ce qui manque.

## Lancer le site en local

Utilisez **Node.js 24** et **Python 3.12**.

```sh
npm ci
python -m pip install -r tools/requirements.txt
npm run build
npm run preview -- --host 127.0.0.1 --port 4321
```

Ouvrez le [site local](http://127.0.0.1:4321/fr/). Pour modifier l’interface, lancez `npm run dev`. La compilation de production génère aussi les fichiers Markdown, JSON et RSS. Avant de tester le formulaire, définissez `PUBLIC_EXPERZ_API` sur l’URL d’un Worker local. Par défaut, le formulaire envoie les demandes dans la file de production.

<details>
<summary><strong>Vérifications avant d’ouvrir une pull request</strong></summary>

```sh
npm test
python -m unittest discover -s tests -v
python tools/experz.py validate --dist dist
python tools/experz.py eval
npx playwright install chromium
node scripts/browser.mjs
```

Définissez `BASE_PATH=/experz/` pour la compilation et les tests dans le navigateur afin de reproduire le chemin utilisé sur GitHub Pages.

</details>

## Langues et sources

L’interface est disponible en anglais, vietnamien, chinois, français, russe, espagnol, filipino, thaï, japonais et coréen. Les fiches techniques existent dans les six premières langues. Les analyses détaillées sont principalement rédigées en vietnamien. En l’absence de traduction, certaines entrées s’affichent dans leur langue d’origine.

Chaque jour, le système parcourt des sources publiques et soumet les nouveautés à la rédaction. Pour suggérer une personne, ouvrez le wiki et envoyez un lien public. Un seul article peut suffire s’il apporte un enseignement utile. La rédaction vérifie les attributions et les éléments à l’appui avant la publication par pull request.

Experz rédige les profils en toute indépendance. La présence d’une personne dans le wiki n’implique pas qu’elle approuve le projet. Les droits sur les œuvres originales restent la propriété de leurs titulaires respectifs.

[Traitement des données](../../tools/README.md) · [Vérification des transcriptions](../../tools/TRANSCRIPTS.md) · [Utiliser Dot](../../DOT.md) · [API de suggestion](../../worker/README.md) · [Étude des projets](../../RESEARCH.md) · [Illustrations](../../ART.md)
