# Gruppenaufgabe: Funktionen – Mini-Webshop

Wir haben einen kleinen Shop in HTML. Deine Aufgabe ist es, das Javascript so zu schreiben, dass der Shop funktioniert.

Arbeitet in der gruppe in `script.js`.
Die Variablen (`geld = 100`, `warenkorb = 0`), alle HTML-Elemente und die drei `click`-Events sind bereits vorbereitet.

**Hilfsmittel:** Cheatsheet & Kapitel 7 (Funktionen) auf der Kurswebsite.

---

## Aufgabe 1: Grundfunktion (ohne eigene Funktionen)

Programmiert die Kauf-Logik direkt in den drei vorbereiteten `click`-Events:

- **Kopfhörer** (`buyButton1`): `60 CHF`
- **Powerbank** (`buyButton2`): `35 CHF`
- **Ladekabel** (`buyButton3`): `15 CHF`

Beim Klick auf ein Produkt soll Folgendes passieren:

1. Prüft mit `if / else`, ob genug `geld` vorhanden ist (`geld >= preis`).
2. **Wenn genug Geld da ist:**
   - Preis von `geld` abziehen und `warenkorb` um `1` erhöhen.
   - `moneyText` und `cartText` mit `.textContent` aktualisieren.
   - In `statusText` anzeigen, welches Produkt gekauft wurde (z. B. `"Kopfhörer gekauft!"`), Farbe grün (`.style.color`).
3. **Wenn nicht genug Geld da ist:**
   - Geld und Warenkorb nicht verändern.
   - In `statusText` eine Fehlermeldung anzeigen (z. B. `"Nicht genug Geld für Kopfhörer!"`), Farbe rot.

Testet alle drei Buttons – auch wenn das Geld nicht mehr reicht.

---

## Aufgabe 2: Mit Funktionen aufräumen

Baut euren Code aus Aufgabe 1 mit Funktionen um. Der Shop soll danach genau gleich funktionieren. Definiert dafür die folgenden Funktionen. Zur Erinnerung: Funktionen werden so definiert:

```js
function updateAnzeige() {
  // ... Hier kommt der code
}
```

1. **`updateAnzeige()`** (ohne Parameter): Aktualisiert `moneyText` und `cartText`.
2. **`zeigeStatus(nachricht, farbe)`**: Setzt Text und Farbe von `statusText`.
3. **`produktKaufen(name, preis)`**: Enthält die gesamte Kauf-Logik und ruft `updateAnzeige()` und `zeigeStatus(...)` auf.
4. **Events kürzen:** In jedem der drei `click`-Events soll am Schluss nur noch ein Aufruf von `produktKaufen(...)` stehen.

Testet nochmals alle drei Produkte im Browser.

---

## Bonus

- Fügt einen Button **Geld aufladen (+50 CHF)** mit einer passenden Funktion `geldAufladen(betrag)` hinzu.
