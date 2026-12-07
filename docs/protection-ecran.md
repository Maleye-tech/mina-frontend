# Protection des données contre les captures d’écran — Audit et implémentation

Date : 6 décembre 2026
Projet : Mina — `mina-frontend`

## 1. Synthèse

L’audit montre que Mina est une **application web React 19 / Vite 8 / PWA**, et non une application mobile native. Le dépôt ne contient **aucun projet React Native, Expo, Capacitor, Android ou iOS**. Il est donc impossible d’activer directement `FLAG_SECURE` ou les API de confidentialité iOS dans le code actuel.

Deux niveaux ont été distingués :

1. **Ce qui est réellement implémenté dans ce dépôt** : une couche de confidentialité web/PWA, centralisée et réutilisable, qui masque les écrans sensibles en arrière-plan, bloque l’impression, désactive les interactions de copie/enregistrement et détecte certaines tentatives de capture au clavier.
2. **Ce qui nécessite un conteneur natif** : le blocage système réel des captures d’écran, de l’enregistrement vidéo et des aperçus du multitâche. Le code web prévoit déjà le pont vers un futur conteneur natif, mais **aucun code natif n’est présent ou actif aujourd’hui**.

Cette distinction est essentielle : sur le web, une capture d’écran déclenchée par le système d’exploitation **ne peut pas être bloquée**. Elle peut seulement être détectée dans certains cas, ou contournée par un masquage préventif.

## 2. Architecture identifiée

| Élément | Constat |
| --- | --- |
| Framework | React 19.0 |
| Build | Vite 8.0 |
| Routage | React Router 7.18 (`createBrowserRouter`) |
| État | Zustand 5 |
| Styles | Tailwind CSS 4 |
| PWA | `vite-plugin-pwa` 2.0, mode `standalone` |
| API | Backend HTTP via proxy Vite `/api` |
| Mobile natif | **Absent** : pas de `android/`, pas de `ios/`, pas de `capacitor.config.*`, pas de `app.json` Expo |
| Bibliothèques de sécurité écran | **Aucune** installée |

Le manifeste PWA est défini dans `vite.config.ts`. L’application peut être installée sur Android/iOS, mais elle reste exécutée par le navigateur ou le moteur de la PWA, sans accès aux API natives de sécurité d’écran.

## 3. Écrans sensibles

Le registre central se trouve dans `src/lib/privacy/sensitiveRoutes.ts`.

### Protégés

| Zone | Routes |
| --- | --- |
| Espace étudiant personnel | `/app/student`, `/app/student/profil`, `/app/student/abonnement`, `/app/student/progression`, `/app/student/onboarding`, `/app/student/coach`, `/app/student/care` |
| Historique d’apprentissage | `/app/student/qcm`, `/app/student/flashcards`, `/app/student/cas` |
| Toute sous-route étudiante inconnue | `/app/student/*` (sauf `/app/student/cours` ci-dessous) |
| Menu identité du tableau de bord | Nom et e-mail affichés dans le menu profil, protégés tant que le menu est ouvert |
| Mina Care étudiant | `/espace/*` (accompagnement, rendez-vous, consentement, anonymat) |
| Mina Care professionnel | `/pro/*`, `/app/professional/*` |
| Espace ambassadeur | `/app/ambassador/*` |
| Espace partenaire | `/app/partner/*` |
| Administration | `/app/admin/*` |
| Authentification | `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email/*`, `/two-factor` |

### Non protégés volontairement

| Zone | Routes |
| --- | --- |
| Pages publiques | `/`, `/mina-care`, `/tarifs`, `/partenaires`, `/contact`, `/403` |
| Bibliothèque de cours | `/app/student/cours` et ses sous-chemins |

La bibliothèque de cours ne contient que du contenu pédagogique. Elle reste capturable pour ne pas dégrader l’expérience d’étude et préserver la copie de contenu. Les pages QCM, flashcards et cas cliniques sont protégées car elles exposent l’historique et les résultats personnels.

### Mécanisme réutilisable

- Ajouter une route sensible : compléter `SENSITIVE_AREAS`, `SENSITIVE_AUTH_PREFIXES` ou les exceptions de contenu dans `sensitiveRoutes.ts`.
- Le gestionnaire `PrivacyManager` applique automatiquement la protection à toute navigation correspondante.
- Pour une interface sensible temporaire (menu, tiroir, modale) sur une route non protégée, utiliser `usePrivacySource("identifiant-unique", actif)` depuis `src/store/privacyStore.ts`. La sensibilité de route et les sources complémentaires sont fusionnées avant d’appliquer une seule couche de protection.
- Le hook `useScreenPrivacy(boolean)` reste disponible pour un cas ponctuel, mais le store de sources est préférable pour éviter les conflits entre plusieurs composants sensibles.

## 4. Implémentation web/PWA

### 4.1 Détection centralisée

`PrivacyManager` s’abonne au routeur (`router.subscribe`) et calcule la sensibilité de chaque chemin via `isSensitivePath`. Un seul point d’entrée couvre toutes les pages, sans modifier les écrans métier.

### 4.2 Protection appliquée sur un écran sensible

`useScreenPrivacy` :

- Ajoute `data-privacy-sensitive="true"` sur `<html>`.
- Active le pont natif si un conteneur natif est présent.
- Masque l’interface avec un voile de confidentialité lorsque :
  - l’onglet devient caché (`visibilitychange`) ;
  - la fenêtre perd le focus (`blur`) ;
  - la page est quittée (`pagehide`).
- Restaure l’affichage au retour (`visibilitychange` visible, `focus`, `pageshow`).
- Bloque le menu contextuel sur le contenu (mais pas dans les champs de saisie, pour préserver le collage des mots de passe).
- Bloque le glisser-déposer.
- Désactive la sélection de texte sur les zones non éditables, tout en la conservant dans les champs.
- Détecte les tentatives de capture clavier :
  - touche `PrintScreen` ;
  - raccourcis macOS `Cmd+Shift+3/4/5`.
  - Un message non intrusif est affiché, au maximum une fois toutes les 4 secondes.
- Désactive l’impression des écrans sensibles via `@media print` (le contenu est masqué, un message de confidentialité est imprimé à la place).
- Nettoie tous les attributs et écouteurs en quittant l’écran sensible, sans désactivation intempestive lors d’une navigation entre deux écrans sensibles.

### 4.3 Voile de confidentialité

`PrivacyShield` est monté une seule fois au niveau racine. Il est masqué en temps normal (`display: none`) et devient visible via l’attribut `data-privacy-veil="visible"`. Le basculement est synchrone en JavaScript, ce qui améliore les chances que le voile soit présent dans l’aperçu du multitâche.

Le voile affiche un message neutre et la marque Mina, sans écran noir brutal.

### 4.4 Pont natif préparé

`src/lib/privacy/nativeBridge.ts` cherche, dans cet ordre :

```js
window.MinaNativeSecurity.setSecureScreen(true | false)
window.AndroidSecurity.setSecureScreen(true | false)
window.Capacitor.Plugins.MinaPrivacy.setSecureScreen({ enabled: true | false })
```

Aujourd’hui, aucun de ces ponts n’existe : l’appel est un no-op. Dès qu’un conteneur natif est ajouté et expose l’un de ces contrats, la protection native peut être activée sans modifier le reste de l’application.

### 4.5 Sources complémentaires de sensibilité

Un petit store Zustand (`src/store/privacyStore.ts`) permet de déclarer une protection temporaire indépendante de la route. C’est le cas du menu profil du tableau de bord, qui affiche le nom et l’e-mail : `usePrivacySource("dashboard-profile-menu", profile)` active la protection tant que le menu est ouvert, y compris sur la bibliothèque de cours. La route et les sources complémentaires sont fusionnées dans `PrivacyManager` avant l’application d’une couche unique, ce qui évite toute désactivation accidentelle liée à plusieurs hooks concurrents.

## 5. Passage à une protection native réelle

Cette section décrit le chemin recommandé si Mina doit être distribuée comme application mobile native. Elle n’a pas été appliquée, car elle nécessiterait d’ajouter un conteneur natif et de modifier l’architecture de build.

### 5.1 Android — `FLAG_SECURE`

Android permet un vrai blocage des captures et de l’enregistrement d’écran, ainsi que la suppression de l’aperçu dans le multitâche.

Référence Kotlin :

```kotlin
package com.mina.app

import android.os.Bundle
import android.view.WindowManager
import android.webkit.JavascriptInterface
import androidx.appcompat.app.AppCompatActivity

class MainActivity : AppCompatActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        // Chargement WebView / Capacitor
    }

    fun setSecureScreen(enabled: Boolean) {
        runOnUiThread {
            if (enabled) {
                window.setFlags(
                    WindowManager.LayoutParams.FLAG_SECURE,
                    WindowManager.LayoutParams.FLAG_SECURE
                )
            } else {
                window.clearFlags(WindowManager.LayoutParams.FLAG_SECURE)
            }
        }
    }

    inner class SecurityBridge {
        @JavascriptInterface
        fun setSecureScreen(enabled: Boolean) = this@MainActivity.setSecureScreen(enabled)
    }
}
```

Enregistrement du pont dans la WebView :

```kotlin
webView.addJavascriptInterface(MainActivity.SecurityBridge(), "MinaNativeSecurity")
```

Avec Capacitor, le même comportement doit être exposé par un plugin nommé `MinaPrivacy` avec la méthode `setSecureScreen({ enabled })`.

### 5.2 iOS — API publiques disponibles

iOS **ne propose pas d’équivalent public direct à `FLAG_SECURE`**. Il n’existe pas de moyen public de bloquer universellement une capture d’écran. Les mécanismes disponibles permettent :

- de détecter une capture : `UIApplication.userDidTakeScreenshotNotification` ;
- de détecter un enregistrement ou une recopie d’écran : `UIScreen.main.isCaptured` et `UIScreen.capturedDidChangeNotification` ;
- de masquer l’interface dans le sélecteur multitâche : ajouter une vue de confidentialité lors de `willResignActiveNotification` et la retirer lors de `didBecomeActiveNotification` ;
- de masquer les données sensibles lorsqu’une capture vidéo ou un partage d’écran est détecté.

Référence Swift :

```swift
import UIKit

final class ScreenPrivacyController {
    private let shield = UIView()
    private var observers: [NSObjectProtocol] = []

    func start(in window: UIWindow) {
        shield.backgroundColor = .systemBackground
        shield.frame = window.bounds
        shield.autoresizingMask = [.flexibleWidth, .flexibleHeight]
        shield.isHidden = true
        window.addSubview(shield)

        observers.append(NotificationCenter.default.addObserver(
            forName: UIApplication.willResignActiveNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.shield.isHidden = false
        })

        observers.append(NotificationCenter.default.addObserver(
            forName: UIApplication.didBecomeActiveNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.shield.isHidden = !UIScreen.main.isCaptured
        })

        observers.append(NotificationCenter.default.addObserver(
            forName: UIScreen.capturedDidChangeNotification,
            object: nil,
            queue: .main
        ) { [weak self] _ in
            self?.shield.isHidden = !UIScreen.main.isCaptured
        })

        observers.append(NotificationCenter.default.addObserver(
            forName: UIApplication.userDidTakeScreenshotNotification,
            object: nil,
            queue: .main
        ) { _ in
            // Afficher une alerte non bloquante : capture détectée.
        })
    }
}
```

Une capture d’écran iOS peut être **détectée**, pas empêchée. Un enregistrement d’écran peut être **détecté**, et l’application peut **masquer son contenu** pendant l’enregistrement, mais elle ne peut pas empêcher l’enregistrement lui-même.

### 5.3 Option d’architecture

Pour obtenir une protection native réelle, il faudrait ajouter un conteneur tel que Capacitor (ou reconstruire un client React Native), puis reconnecter la PWA ou les écrans dans ce conteneur. Cette opération dépasse le périmètre « ne pas reconstruire Mina » et n’a pas été réalisée sans validation explicite.

## 6. Tests réalisés

### 6.1 Vérifications automatisées

| Test | Résultat |
| --- | --- |
| `npm run build` | Succès |
| `npm run typecheck` | 1 erreur préexistante, sans rapport : `src/pages/auth/ForgotPasswordPage.tsx:16` appelle `authService.requestPasswordReset`, méthode absente de `authService.ts` sur `HEAD` également |
| Classification des routes (21 cas) | Tous les cas passent |
| Rendu runtime dans Chrome headless | Succès |

Cas de classification vérifiés : pages publiques non protégées, bibliothèque de cours non protégée, profil/abonnement/care/progression/onboarding/coach protégés, QCM/flashcards/cas protégés, espace Care, espace professionnel, administration, partenaire, ambassadeur, authentification, route étudiante inconnue protégée.

### 6.2 Tests runtime (Chrome headless via CDP)

Sur `/login`, route sensible :

- `data-privacy-sensitive="true"` ;
- `data-privacy-veil="hidden"` au premier plan ;
- voile `display: none` ;
- sélection de texte désactivée (`user-select: none`).

Après événement `blur` :

- voile `visible` ;
- `display: flex`.

Après événement `focus` :

- voile `hidden` ;
- `display: none`.

Menu contextuel :

- bloqué sur le corps de page ;
- autorisé dans les champs de saisie (`input`).

Détection de capture :

- `PrintScreen` déclenche bien le message « Capture d’écran détectée… ».

Navigation :

- `/` (public) : aucun attribut de confidentialité, menu contextuel non bloqué ;
- `/` → `/login` : protection activée ;
- `/login` → `/` : protection entièrement nettoyée, voile masqué, menu contextuel de nouveau autorisé.

### 6.3 Tests physiques Android/iOS

Ces tests n’ont pas pu être exécutés dans cet environnement (pas d’appareil connecté). Protocole restant à réaliser :

**Android**

1. Ouvrir un écran sensible (`/app/student/profil`, `/espace/rendez-vous`, `/pro/alertes`).
2. Tenter une capture (Power + Volume bas) : sur web/PWA, elle n’est pas bloquée par le système. Vérifier si la tentative est détectée selon la plateforme.
3. Tenter un enregistrement d’écran : même limite en web/PWA.
4. Ouvrir le sélecteur d’applications récentes : vérifier que le voile Mina remplace l’aperçu sensible. La synchronisation dépend du moment où le navigateur fige l’aperçu.
5. Naviguer d’un écran sensible vers un écran public (`/tarifs`) puis revenir : vérifier l’activation/désactivation.
6. Fermer et rouvrir l’application : vérifier que la protection est recalculée correctement à l’ouverture de la route.

**iOS**

1. Ouvrir un écran sensible.
2. Tenter une capture : iOS ne fournit pas de blocage public. Vérifier la détection si un conteneur natif est ajouté.
3. Lancer un enregistrement d’écran ou une recopie (AirPlay) : en web/PWA, non détectable. Avec un conteneur natif, `UIScreen.isCaptured` doit masquer le contenu.
4. Ouvrir le sélecteur multitâche : vérifier le voile de confidentialité.
5. Passer en arrière-plan puis revenir : vérifier que l’interface réapparaît sans écran noir persistant.

## 7. Limites techniques

- Une application web/PWA **ne peut pas bloquer** une capture d’écran ou un enregistrement déclenché par le système.
- Le voile multitâche est une mitigation **au mieux** : selon le navigateur et le moment de la capture de l’aperçu, l’aperçu peut être pris avant l’exécution du JavaScript.
- La détection de `PrintScreen` et des raccourcis macOS est **au mieux** : le système peut intercepter le raccourci avant la page.
- Le blocage du menu contextuel, du glisser-déposer et de la sélection sont des **dissuasifs**, pas des mesures de sécurité absolues.
- Les outils de développement du navigateur, les extensions et un navigateur modifié peuvent contourner ces protections.
- Les photographies prises avec un autre appareil ne sont pas concernées.
- Les appareils rootés/jailbreakés ou compromis peuvent contourner les protections natives.
- L’impression est bloquée sur les écrans sensibles, mais la page reste visible à l’écran.
- `FLAG_SECURE` et les API iOS ne sont actifs que dans un conteneur natif. Le pont web est prêt, mais aucun conteneur natif n’est présent dans ce dépôt.

## 8. Fichiers créés ou modifiés

### Créés

- `src/lib/privacy/sensitiveRoutes.ts` — registre central des routes sensibles.
- `src/lib/privacy/nativeBridge.ts` — pont vers un futur conteneur natif.
- `src/hooks/useScreenPrivacy.ts` — logique de protection et de détection.
- `src/components/privacy/PrivacyManager.tsx` — abonnement au routeur et activation centralisée.
- `src/components/privacy/PrivacyShield.tsx` — voile de confidentialité.
- `src/store/privacyStore.ts` — sources de sensibilité complémentaires (interfaces temporaires).
- `docs/protection-ecran.md` — présent rapport.

### Modifiés

- `src/app/App.tsx` — montage de `PrivacyManager`.
- `src/index.css` — voile, désactivation de sélection, protection à l’impression.
- `src/components/layout/DashboardLayout.tsx` — protection du menu profil lorsqu’il est ouvert.

Aucune dépendance n’a été ajoutée. Aucun écran métier, design existant ou donnée n’a été modifié.

## 9. Ajouter un nouvel écran sensible

1. Si la route est déjà couverte par une zone existante (`/app/admin`, `/espace`, `/pro`, etc.), aucune action n’est nécessaire.
2. Sinon, ajouter le préfixe dans `SENSITIVE_AREAS` ou `SENSITIVE_AUTH_PREFIXES` dans `src/lib/privacy/sensitiveRoutes.ts`.
3. Si une sous-route doit rester capturable, l’ajouter dans `STUDENT_CONTENT_PREFIXES` ou créer une exception équivalente.
4. Vérifier avec un test de classification et un test runtime sur la nouvelle route.

## 10. Conclusion

La couche de confidentialité web/PWA est en place, centralisée et testée sur le navigateur. Elle protège les écrans sensibles contre l’exposition dans les aperçus, l’impression, la copie rapide et certaines tentatives de capture clavier.

Elle ne remplace pas une protection native. Pour bloquer réellement les captures et enregistrements sur Android, et pour exploiter la détection/masquage natif sur iOS, Mina doit être encapsulée dans un conteneur natif (Capacitor, WebView ou React Native) et exposer le pont `setSecureScreen` décrit ci-dessus. Cette évolution doit être validée explicitement, car elle modifie l’architecture de distribution de l’application.
