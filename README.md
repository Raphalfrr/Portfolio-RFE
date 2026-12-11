# Portfolio de Raphael Ferreira

Le portfolio de Raphael Ferreira, administrateur réseaux & systèmes, titulaire d'un BTS SIO option SISR et étudiant en master Cybersécurité & Cloud Computing.

C'est un site statique sans dépendance externe : le HTML, le CSS, le JavaScript et les polices sont tous servis par le site lui-même. Il est protégé par une Content Security Policy stricte.

```
index.html             page unique (sections : expertise, projets, parcours, outils, BTS, contact)
assets/css/style.css   styles
assets/js/main.js      menu, filtres, animations, formulaire
assets/fonts/          Inter, Space Grotesk, JetBrains Mono (auto-hébergées)
assets/img/            photo de profil
docs/                  TP, procédures, rapports de stage, CV
*.html (anciens)       redirections vers les sections de index.html
AUDIT-SECURITE.md      audit de sécurité et corrections apportées
```

Pour publier le site, poussez ces fichiers sur la branche `main`, puis activez GitHub Pages (Settings → Pages → Deploy from branch → `main` / root) et cochez **Enforce HTTPS**.
