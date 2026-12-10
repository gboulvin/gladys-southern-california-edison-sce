# Southern California Edison

Verfolgt in Gladys den **TOU-D-PRIME**-Zeittarif von SCE: aktueller Preis, Tarifzeit und Spitzenzeiten.

## Installation

Öffnen Sie in Gladys **Integrationen** und dann den Store für externe Integrationen. Suchen Sie **Southern California Edison** und klicken Sie auf **Installieren**. Warten Sie, bis der Container startet.

## Konfiguration

Der Zeitplan ist eingebaut (Pazifikzeit, täglich): Spitzenzeit 16-21 Uhr, sehr günstige Zeit 8-16 Uhr von Oktober bis Mai, sonst Nebenzeit. SCE ändert die Preise oft, tragen Sie daher Ihre eigenen Preise ($/kWh) aus Ihrer Preisliste ein. Die Standardpreise sind Näherungswerte. Ein SCE-Konto ist nicht nötig: die Integration berechnet nur den Zeitplan. Nur für die USA (SCE-Kunden).

## Verwendung

Das Gerät **SCE TOU-D-PRIME** zeigt den Preis, die Tarifzeit (0 sehr günstig, 1 Nebenzeit, 2 Spitze), eine Spitzenanzeige und die Minuten bis zur nächsten Spitze. Mit der Schaltfläche **Aktuellen Tarif anzeigen** in der Konfiguration können Sie es prüfen.

## Szenen und Dashboards

- Auslöser **Beginn der Spitzenzeit** / **Ende der Spitzenzeit**, nach Saison filterbar, mit den Variablen `season` und `price`.
- Szenenaktion **Aktuellen Tarif abrufen**: Ausgaben `price`, `period`, `is_peak`, `minutes_to_next_peak`.
- Widget **SCE-Tarif**: Preis, Tarifzeit, Countdown und Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-southern-california-edison-sce/issues).
