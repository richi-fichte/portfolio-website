// HEADER einfügen
fetch("header.html")
    .then(res => res.text())
    .then(data => {
        document.getElementById("header-placeholder").innerHTML = data;
        highlightCurrentMenu();
    });

// FOOTER einfügen
fetch("footer.html")
    .then(res => res.text())
    .then(data => {
        document.getElementById("footer-placeholder").innerHTML = data;
    });

// aktueller Menüpunkt highlighten
function highlightCurrentMenu() {
    const currentPage = location.pathname.split("/").pop(); //→ liefert Pfad der aktuellen URL, .split("/") teilt den Pfad an jedem / in ein Array, .pop() nimmt das letzte Element
    const links = document.querySelectorAll("#header-placeholder a"); //holt alle a-Elemente aus der id
    links.forEach(link => { //geht jedes a-Element durch links, "link" ist dabei der aktuelle Link, den man prüft
        const linkPage = link.getAttribute("href")?.split("/").pop();
        if (linkPage === currentPage) link.classList.add("current"); //Stimmt der Dateiname des Links mit der aktuellen Seite überein? -> Hervorheben
    });
}

// Daten für jeden Stapel anhand Klasse .data-stapel erkennen
const defaultData = {
    "1": [
        { image: "Bilder/memory-bilder/hellgrün.png" },
        { image: "Bilder/memory-bilder/orange.png" },
        { image: "Bilder/memory-bilder/dunkelgrün.png" },
        { image: "Bilder/memory-bilder/eichel.png" },
        { image: "Bilder/memory-bilder/kastanie.png" },
        { image: "Bilder/memory-bilder/vogel.png" },
        { image: "Bilder/memory-bilder/pilz.png" },
        { image: "Bilder/memory-bilder/walnuss.png" }
    ],
    "2": [
        { image: "Bilder/memory-bilder-2/astronaut.png" },
        { image: "Bilder/memory-bilder-2/erde.png" },
        { image: "Bilder/memory-bilder-2/jupiter.png" },
        { image: "Bilder/memory-bilder-2/komet.png" },
        { image: "Bilder/memory-bilder-2/mars.png" },
        { image: "Bilder/memory-bilder-2/rakete.png" },
        { image: "Bilder/memory-bilder-2/saturn.png" },
        { image: "Bilder/memory-bilder-2/sonne.png" },
        { image: "Bilder/memory-bilder-2/erde-mars.png" },
        { image: "Bilder/memory-bilder-2/saturn-rot.png" },
        { image: "Bilder/memory-bilder-2/mond-erde.png" },
        { image: "Bilder/memory-bilder-2/sonne-erde.png" },
    ],
    "3": [
        { image: "Bilder/memory-bilder-3/blau-blitz.png" },
        { image: "Bilder/memory-bilder-3/blau-gelb-rot.png" },
        { image: "Bilder/memory-bilder-3/gelb-rot-blau.png" },
        { image: "Bilder/memory-bilder-3/gelb-rot-gelb.png" },
        { image: "Bilder/memory-bilder-3/orange-blitz.png" },
        { image: "Bilder/memory-bilder-3/rot-blitz.png" },
        { image: "Bilder/memory-bilder-3/rot-gelb.png" },
        { image: "Bilder/memory-bilder-3/stern-rot.png" },
        { image: "Bilder/memory-bilder-3/gob.png" },
        { image: "Bilder/memory-bilder-3/orb.png" },
        { image: "Bilder/memory-bilder-3/bgrb.png" },
        { image: "Bilder/memory-bilder-3/gbgg.png" },
        { image: "Bilder/memory-bilder-3/gorg.png" },
        { image: "Bilder/memory-bilder-3/gbrgr.png" },
        { image: "Bilder/memory-bilder-3/gbg.png" },
        { image: "Bilder/memory-bilder-3/obr.png" },
        { image: "Bilder/memory-bilder-3/rgb.png" },
        { image: "Bilder/memory-bilder-3/rg.png" },
    ]
};

// Welcher Stapel wird gerade genutzt?
const stapelId = document.body.dataset.stapel;

// Daten für diesen Stapel
const defaultStapel = defaultData[stapelId] || []; // [] → Falls Stapel nicht existiert, wird ein leeres Array genommen, um Fehler zu vermeiden.

// gespeicherter Stapel aus dem Browser laden ODER (||) Standardstapel verwenden 
// ohne linken Teil wären sonst alle eigenen Karten nach Neuladen weg
// parse: macht aus gespeicherten Daten wieder echte JS-Daten
// slice: macht eine Kopie, damit Original nicht verändert wird
let stapel = JSON.parse(localStorage.getItem("stapel" + stapelId)) || defaultStapel.slice();

const maxPairsData = { //max. Anzahl Paare je nach Stapel
    "1": 8,   // 8 Paare
    "2": 12,  // 12 Paare
    "3": 18   // 18 Paare
};

//Anzahl Paare dynamisch bestimmen wegen max. Anzahl Karten später
const maxPairs = maxPairsData[stapelId] || (stapel.length);

// Man startet den ganzen Code darin erst, wenn die Webseite fertig geladen bzw. DOMContentLoaded=true.
// DOMContentLoaded = HTML-Dokument ist vollständig geladen/aufgebaut.
// -> Bilder, Videos etc. müssen noch nicht fertig geladen sein, aber alle HTML-Elemente existieren schon
document.addEventListener("DOMContentLoaded", () => {
    function updateAddFormVisibility() { //wurden maximale Karten schon erreicht?
        // const maxPairs = 8;
        if (stapel.length >= maxPairs) {
            addForm.classList.add("hidden");
            maxMsg.classList.remove("hidden");
        } else {
            // Standard-Zustand: Formular versteckt, Meldung versteckt
            addForm.classList.add("hidden");
            maxMsg.classList.add("hidden");
        }
    }

    const gridDeck = document.querySelector(".grid_deck"); //Bereich Memory-Karten einbauen
    const addLink = document.querySelector('a[href="#add"]'); //Button zum Bereich einblenden lassen für Karten hinzufügen
    const addForm = document.getElementById("add-form"); //damit Code lesen kann, welche Bild-URL eingegeben wurde und damit er das "absenden" abfangen kann
    const maxMsg = document.getElementById("max-msg"); //Warnung, wenn schon max. Anzahl an Karten erreicht
    const addButton = document.getElementById("add-button"); //Button zum URL abschicken

    // Karten richtig nummerieren nach löschen
    //forEach: geht alle Elemente im Arraystapel durch
    function renderCards() {
        gridDeck.innerHTML = ""; //Beschriftungen aller Karten im Stapel löschen.
        stapel.forEach((card, i) => { //card = aktuelle Karte, i = aktueller Index (0, 1, 2...)
            const p = document.createElement("p"); //neues leeres p-Element jeweils erzeugen
            p.innerHTML = `<img src="${card.image}" alt="Karte"><br>Karten ${i * 2 + 1} & ${i * 2 + 2}`;
            gridDeck.appendChild(p); //hängt das neue p-Element an
        });
    }

    renderCards(); //Funktion ausführen
    updateAddFormVisibility(); //nach jedem Löschen oder Laden prüfen, ob max. Anzahl erreicht

    // Bereich einblenden lassen für Neues Paar hinzufügen
    addLink.addEventListener("click", e => {
        if (stapel.length < maxPairs) { // Wenn noch nicht max Anzahl erreicht //oder 8 stattdessen rein
            addForm.classList.remove("hidden");
            maxMsg.classList.add("hidden");
        } else {
            updateAddFormVisibility(); // Hier wird jetzt sauber geprüft
        }
    });


    addButton.addEventListener("click", () => { //wenn auf "URL hinzufügen" geklickt wird:
        const input = addForm.querySelector("input"); //Holt das Input-Element
        const url = input.value.trim(); //Holt den Text aus dem Input + entfernt Leerzeichen vorne & hinten
        // const maxPairs = 8; //max. 8 Paare

        if (!url) { //wenn kein Link eingegeben
            alert("Bitte einen Bildlink eingeben!");
            return;
        }

        stapel.push({ image: url }); //fügt dem Stapel neue Karte hinzu mit url Bild
        localStorage.setItem("stapel" + stapelId, JSON.stringify(stapel)); //speichert den neuen Array-Stapel dauerhaft im Browser als String.
        renderCards(); //Karten neu nummerieren 
        updateAddFormVisibility(); //nach jedem Löschen oder Laden prüfen, ob max. Anzahl erreicht
        input.value = ""; //Inputfeld leeren

        if (stapel.length >= maxPairs) { //Wenn max. Anzahl erreicht?
            addForm.classList.add("hidden"); //Formular ausblenden
            maxMsg.classList.remove("hidden"); //Warnmeldung anzeigen
        }
    });

    // Karten löschen
    const deleteLink = document.getElementById("delete-cards-link"); //Button mit Karten löschen herholen
    deleteLink.addEventListener("click", e => { //Wenn Klick darauf:
        e.preventDefault(); //damit nicht automatisch hochscrollen nach draufklicken
        if (document.getElementById("delete-btn")) return; //Existiert "Ausgewählte Karten löschen"--Button schon? -> damit bei wiederholtem Klick mehrere Buttons und Checkboxen erstellt werden.

        // Checkboxen erstellen
        gridDeck.querySelectorAll("p").forEach((card, i) => { //holt alle <p>-Elemente/Karten von gridDeck
            const cb = document.createElement("input"); //neuen Input erstellen
            cb.type = "checkbox"; //im Style einer Checkbox
            cb.dataset.index = i;
            cb.classList.add("checkbox-card"); //siehe css Style 
            card.prepend(cb); //Checkbox links neben der Karte
        });

        // "Ausgewählte Karten löschen"-Button erstellen
        const btn = document.createElement("button"); //button wird erstellt
        btn.id = "delete-btn"; //mit id
        btn.textContent = "Ausgewählte Karten löschen"; //Textinhalt
        btn.classList.add("delete-card"); //siehe css Style
        gridDeck.after(btn); //fügt button nach dem grid ein

        btn.addEventListener("click", () => { //Klick auf "Ausgewählte Karten löschen"-Button
            const checkboxes = gridDeck.querySelectorAll("input[type=checkbox]"); //Holt alle Checkboxen in gridDeck
            let anyChecked = false; //prüfen, ob überhaupt etwas ausgewählt wurde

            // Rückwärts durchgehen, damit beim Löschen die Indizes nicht verschoben werden.
            for (let i = checkboxes.length - 1; i >= 0; i--) {
                const cb = checkboxes[i];
                if (cb.checked) { //wenn mind. eine Checkbox angekreuzt wurde
                    anyChecked = true;
                    stapel.splice(cb.dataset.index, 1); //Karte aus Array stapel wird gelöscht
                }
            }

            if (!anyChecked) { //Warnung wenn keins ausgewählt
                alert("Bitte wähle mindestens eine Karte aus!");
                return;
            }

            localStorage.setItem("stapel" + stapelId, JSON.stringify(stapel)); //stapel als JSON im localStorage speichern, damit Löschung dauerhaft
            renderCards(); //neue Reihenfolge neu nummerieren
            updateAddFormVisibility(); //nach jedem Löschen oder Laden prüfen, ob max. Anzahl erreicht
            btn.remove(); //button wieder entfernen
        });
    });
});

//Server ansprechen
fetch("http://localhost:3000/highscores")
    .then(res => res.json())
    .then(data => console.log(data));