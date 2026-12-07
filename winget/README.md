# Winget

Manifeste prêt pour `Artleboss2.Unslop` 1.2.0 (installeur Inno, portée utilisateur).

L'installeur écrit `Unslop` dans Applications et fonctionnalités : c'est ce nom, déclaré dans `AppsAndFeaturesEntries`, qui rattache l'application installée au paquet `Artleboss2.Unslop`.

## Vérifier localement

```bash
winget validate --manifest winget/manifests/a/Artleboss2/Unslop/1.2.0
winget install --manifest winget/manifests/a/Artleboss2/Unslop/1.2.0
```

## Soumettre à winget-pkgs

1. Forker [microsoft/winget-pkgs](https://github.com/microsoft/winget-pkgs).
2. Copier le dossier `1.2.0` dans `manifests/a/Artleboss2/Unslop/` (même arborescence).
3. Ouvrir une pull request « New package: Artleboss2.Unslop version 1.2.0 ».

## Mettre à jour

À chaque release, ajouter un dossier de version avec la nouvelle URL d'installeur et son
`InstallerSha256` (`sha256sum dist/Unslop-Setup-<version>.exe`), puis une PR de mise à jour.
