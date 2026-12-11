# Audit de sécurité et de qualité : portfolio Raphalfrr/FINAL

**Date :** 11 décembre 2026
**Périmètre :** dépôt `Raphalfrr/FINAL`, commit `d4feb28`. Il comprend 5 pages HTML, 14 PDF en double, 1 fichier Packet Tracer et 6 images.
**Méthode :** relecture manuelle du code, contrôle des liens, analyse des métadonnées et du contenu des PDF, recherche de secrets.

## Synthèse

| Gravité | Nombre | Corrigés dans la nouvelle version |
|---|---|---|
| Élevée | 3 | 3 |
| Moyenne | 6 | 6 |
| Faible / qualité | 9 | 9 |

Le site est statique : il n'a ni serveur applicatif ni base de données, ce qui le rend peu exposé. Les risques réels viennent de trois sources : les scripts chargés depuis des services tiers sans contrôle d'intégrité, l'exposition de données personnelles, et le formulaire de contact, qui peut être utilisé pour envoyer du spam.

## Constats et corrections

### Gravité élevée

**H1. Exécution de JavaScript tiers non maîtrisé (chaîne d'approvisionnement)**
Toutes les pages chargent `https://cdn.tailwindcss.com`. C'est le compilateur Tailwind « Play CDN », qui exécute du JavaScript à chaque visite. Tailwind indique lui-même qu'il n'est pas destiné à la production. Il est chargé sans attribut `integrity` (SRI) : si ce CDN était compromis, il pourrait exécuter n'importe quel code sur le site, par exemple pour lire ou modifier le formulaire de contact.
→ **Corrigé :** Tailwind est supprimé. Le CSS est écrit dans `assets/css/style.css`, servi par le site lui-même, et aucun script tiers n'est chargé.

**H2. Absence de Content Security Policy**
Aucune page ne définit de CSP. Le site utilise de plus des gestionnaires `onclick` inline, qui empêchent d'en appliquer une stricte.
→ **Corrigé :** une CSP stricte est déclarée en `<meta>` : `default-src 'self'`, `script-src 'self'`, `style-src 'self'`, `object-src 'none'`, `base-uri 'self'`, et `form-action` / `connect-src` limités à `api.web3forms.com`. Le code ne contient plus aucun script, style ou gestionnaire inline.

**H3. Données personnelles exposées en clair**
Le numéro de téléphone portable et l'adresse e-mail figurent en clair dans le HTML. Ils peuvent être collectés par des robots, ce qui expose à du spam, du démarchage, de l'hameçonnage ciblé ou du SIM-swapping.
→ **Corrigé :** le numéro de téléphone est retiré du site. L'adresse e-mail est reconstituée en JavaScript au chargement de la page, et le HTML ne contient qu'une version masquée (« [at] »). C'est une protection partielle : elle arrête les robots simples, pas les plus avancés. Le formulaire reste le canal de contact principal.

### Gravité moyenne

**M1. Abus possible du formulaire Web3Forms**
La clé `access_key` est publique par conception, n'importe qui peut donc envoyer des messages via votre formulaire. Le pot de miel existant était correct.
→ **Corrigé dans le code :** le pot de miel est conservé. Une validation côté client a été ajoutée (longueurs minimales et maximales, format de l'e-mail), ainsi qu'un délai anti-rafale de 30 secondes. L'envoi se fait en JSON, sans cookies ni référent.
→ **À faire de votre côté :** dans le tableau de bord Web3Forms, restreignez la clé au seul domaine du site et activez le hCaptcha si du spam apparaît. Si la clé a déjà servi à du spam, régénérez-la.

**M2. Font Awesome en version bêta, chargé depuis un CDN sans SRI**
Les pages chargent deux versions différentes (`6.0.0-beta3` et `6.0.0`), sans attribut `integrity`.
→ **Corrigé :** Font Awesome est remplacé par des icônes SVG intégrées à la page, sans aucune requête externe.

**M3. Liens `target="_blank"` sans `rel="noopener noreferrer"`**
Cette configuration permet le *reverse tabnabbing* sur les anciens navigateurs et transmet l'URL d'origine aux sites tiers.
→ **Corrigé :** tous les liens externes portent `rel="noopener noreferrer"`. Une politique `Referrer-Policy: strict-origin-when-cross-origin` est aussi déclarée.

**M4. Métadonnées des PDF**
Le champ « Auteur » de plusieurs PDF contient le nom complet de camarades de classe (Kaïs P., Régis M., Eren K., Valentin L.), ainsi que « python-docx » ou « Work2 ».
→ **Corrigé :** les métadonnées sont supprimées et remplacées par un titre propre et votre nom.
→ **À vérifier :** le **contenu** de certains TP (HSRP, SNMP, ACL) cite aussi des camarades. Obtenez leur accord avant de publier, ou anonymisez ces passages.

**M5. Identifiants d'exemple dans les procédures**
Les procédures Zabbix et GLPI contiennent `IDENTIFIED BY 'password'`, `DBPassword=password` et `admin / zabbix`. Ce sont des valeurs de laboratoire, pas de vrais secrets. Mais un recruteur ou un jury qui les lit y verra une mauvaise pratique.
→ **Recommandé :** remplacez-les dans les fichiers Word sources par `<MOT_DE_PASSE_FORT>` et ajoutez une ligne « changer le mot de passe par défaut d'admin dès la première connexion ».

**M6. Fichiers en double et noms de fichiers fragiles**
Les 14 documents sont présents deux fois (racine et `docs/`). Leurs noms contiennent des espaces, des parenthèses, des crochets et des accents. Le dépôt est donc plus lourd, et des liens se cassent : `/docs/Feuille de compétence 2.pdf` est un chemin absolu, qui ne fonctionne pas sur un site GitHub Pages de projet. Le fichier `tpxxxx .pdf` n'est utilisé nulle part.
→ **Corrigé :** il ne reste qu'une copie dans `docs/`, sous des noms normalisés (`tp-vpn-radius.pdf`, etc.), et le fichier orphelin est supprimé.

### Gravité faible / qualité

| # | Constat | Correction |
|---|---|---|
| F1 | Lien « Contact » vide (`href=""`) sur la page d'accueil | Navigation par ancres, vérifiée |
| F2 | Deux URL LinkedIn différentes (`raphael-ferreira-…` et `raphael-f-…`) | Une seule URL, `raphael-f-729936234` |
| F3 | `id="projetsList"` en double, balises `<li>` et `<div>` non fermées, classes invalides (`bg--200`) | HTML réécrit sans erreur et sans id en double |
| F4 | Icônes Flaticon (`fi fi-rs-…`) utilisées sans leur feuille de style : rien ne s'affichait | Remplacées par des SVG |
| F5 | Menu déroulant « Catégories » sans CSS : la liste restait toujours affichée, en double | Filtres accessibles (`aria-pressed`) |
| F6 | Description du HSRP copiée de celle du VPN ; « Fail2Ban » sans description | Textes corrigés |
| F7 | Pas de menu mobile : la navigation débordait sur téléphone | Menu mobile accessible ; aucun débordement à 390 px |
| F8 | Photo de profil de 464 Ko | Remplacée par une photo de 12 Ko |
| F9 | Pas de `meta description`, de favicon, de lien d'évitement ni de focus visible | Ajoutés |

## Renforcements, version 2 (11 décembre 2026)

**Sécurité**
- CSP durcie : `default-src 'none'` (tout est interdit sauf ce qui est explicitement autorisé), `base-uri 'none'`, `connect-src` limité à Web3Forms.
- **Trusted Types** activés (`require-trusted-types-for 'script'`) : le code n'utilise aucune injection de HTML (`innerHTML`, `eval`…). Le navigateur refusera donc toute injection future, même si une faille était introduite dans le code.
- **Anti-clickjacking** : sur github.io, le site refuse d'être affiché dans un cadre (`iframe`) d'un autre site. Il le fait en JavaScript, puisque l'en-tête `frame-ancestors` est impossible à définir sur GitHub Pages.
- **Formulaire** : un envoi moins de 3 secondes après l'ouverture de la page est refusé (comportement typique d'un robot). Un message contenant plus de 2 liens est refusé (spam). Les caractères de contrôle sont supprimés et chaque champ est limité à 3 000 caractères.
- Ajout de `/.well-known/security.txt` (RFC 9116), pour signaler une vulnérabilité.
- Page `404.html` personnalisée, avec sa propre CSP.
- Les PDF publiés sont désormais les versions renommées et **sans métadonnées** (le champ auteur ne contient plus les noms des camarades).

**Performance** (mesurée avec un processeur ralenti 4 fois, pendant un défilement complet de la page)

| Mesure | Avant | Après |
|---|---|---|
| Images/s en défilement sur PC | 14 | 58 |
| Images/s au repos sur PC | 12,5 | 60 |
| Images saccadées sur PC | 96 % | 0 % |
| Images/s en défilement sur mobile | 56 | 60 |

Causes corrigées :
- les formes floues du fond (`filter: blur(70px)` animé) étaient recalculées à chaque image. Elles sont remplacées par des dégradés radiaux, déplacés par la carte graphique ;
- le sol en perspective animait `background-position`, ce qui forçait un nouveau dessin à chaque image. Il anime désormais `transform` ;
- le flou d'arrière-plan (`backdrop-filter`) était appliqué à une trentaine d'éléments. Il ne reste que sur la barre de navigation, la carte de profil et le formulaire, et uniquement sur grand écran ;
- les effets d'inclinaison sont limités à un calcul par image, et la position des éléments est mise en cache ;
- les animations hors écran sont mises en pause, et les sections hors écran ne sont pas dessinées (`content-visibility: auto`).

## Ce qui ne peut pas être fait en HTML (à configurer chez l'hébergeur)

GitHub Pages ne permet pas de définir des en-têtes HTTP. Si vous passez un jour derrière Cloudflare ou sur votre propre serveur Nginx, ajoutez ces en-têtes :

```
Strict-Transport-Security: max-age=31536000; includeSubDomains
Content-Security-Policy: (la même que dans le <meta>) + frame-ancestors 'none'
X-Content-Type-Options: nosniff
Permissions-Policy: camera=(), microphone=(), geolocation=()
```

Dans les paramètres GitHub Pages, cochez aussi **Enforce HTTPS**. 

## Comportement conservé volontairement

- Les anciennes URL (`projet.html`, `Parcours.html`, `Mes outils.html`, `contact.html`) redirigent vers la bonne section, pour ne pas casser les liens déjà partagés (CV, LinkedIn).
- Le CV en PDF reste public, puisque c'est l'objectif d'un portfolio. Vérifiez cependant que votre numéro de téléphone n'y figure pas si vous voulez qu'il disparaisse vraiment du Web.
