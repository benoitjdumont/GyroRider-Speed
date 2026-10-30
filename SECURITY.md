# Politique de sécurité — GyroRider Speed

## Signaler une vulnérabilité

Merci de **ne pas** ouvrir de ticket public pour une faille de sécurité.

1. Utilise le signalement privé de GitHub : onglet **Security → Report a vulnerability** du dépôt
   <https://github.com/bigbadbenqc/GyroRider-Speed/security/advisories/new>.
2. Ou écris à **bigbadbenqc@gmail.com** avec l’objet « Sécurité GyroRider Speed », la version concernée et les étapes pour reproduire.

Tu recevras un accusé de réception sous 7 jours. Les correctifs sont publiés dans une nouvelle version et mentionnés dans les notes de version. Il n’y a pas de programme de prime.

## Versions prises en charge

| Version | Support |
|---|---|
| 1.0 (dernière publiée) | Correctifs de sécurité |
| Versions antérieures | Non prises en charge |

## Ce que fait l’application (et ne fait pas)

- Aucun compte, aucune publicité, aucun outil d’analyse ou de pistage, aucun serveur propre à l’application.
- Données manipulées : la position GPS (traitée en mémoire sur le téléphone, jamais enregistrée ni envoyée) ; tes préférences (langue, unité, profils d’alerte, apparence), stockées localement.
- Android : sauvegarde automatique désactivée (`allowBackup=false`) et trafic HTTP en clair interdit (`usesCleartextTraffic=false`).
- Les services tiers contactés sont uniquement Google Fonts (polices) ; voir la [politique de confidentialité](docs/privacy-policy.html).

## Permissions Android

| Permission | Pourquoi |
|---|---|
| Localisation précise (ACCESS_FINE_LOCATION / COARSE) | mesurer la vitesse, la distance et la durée, uniquement quand l’écran Compteur est affiché ou que l’option « vitesse dans la notification » est active. |
| Notifications (POST_NOTIFICATIONS) | afficher la vitesse dans la notification, seulement si tu actives cette option dans Réglages. |
| Service au premier plan de type localisation (FOREGROUND_SERVICE_LOCATION) | garder la notification de vitesse affichée pendant la sortie. |
| Maintien de l’écran allumé (WAKE_LOCK) | empêcher la mise en veille si tu actives l’option. |
| Internet (INTERNET) | charger les polices Google Fonts et le service worker ; aucune donnée de l’app n’est envoyée. |

## Vérifier l’intégrité d’un APK téléchargé

Chaque version publiée contient trois fichiers : `GyroRider-Speed.apk`, `GyroRider-Speed.apk.sha256` (empreinte) et `GyroRider-Speed.apk.certificat.txt` (certificat de signature).

```bash
# 1. Empreinte SHA-256 : doit correspondre à celle du fichier .sha256
sha256sum -c GyroRider-Speed.apk.sha256          # Linux / macOS (shasum -a 256 -c sous macOS)
certutil -hashfile GyroRider-Speed.apk SHA256    # Windows (compare avec le contenu du .sha256)

# 2. Signature de l’APK (outil Android « apksigner »)
apksigner verify --print-certs -v GyroRider-Speed.apk

# 3. Provenance de la compilation (GitHub CLI) : prouve que l’APK vient de ce dépôt et de ce workflow
gh attestation verify GyroRider-Speed.apk --repo bigbadbenqc/GyroRider-Speed
```

Une version marquée **préversion / TEST** est signée avec la clé *debug* d’Android : elle convient aux essais, pas à une diffusion publique. Les versions de production sont signées avec la clé du propriétaire (voir [docs/DISTRIBUTION.md](docs/DISTRIBUTION.md)). Télécharge toujours l’APK depuis le site officiel ou la page Releases du dépôt.

## Pour les contributeurs

- Ne jamais committer de clé de signature (`*.jks`, `*.keystore`), de mot de passe ou de jeton : ils sont ignorés par `.gitignore` et fournis uniquement par les secrets GitHub Actions.
- Garder les dépendances à jour (`npm audit`, mises à jour Capacitor).
