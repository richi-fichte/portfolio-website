//Standard-Highscores
const defaultHighscores = [
    { platz: 1, spieler: "Max", datum: "28.10.2025, 20:10 Uhr", spieldauer: 123, zuege: 20, level: 3 },
    { platz: 2, spieler: "Lena", datum: "28.10.2025, 20:15 Uhr", spieldauer: 130, zuege: 21, level: 3 },
    { platz: 3, spieler: "Richard", datum: "28.10.2025, 15:20 Uhr", spieldauer: 133, zuege: 15, level: 2 },
    { platz: 4, spieler: "Maxim", datum: "28.10.2025, 17:59 Uhr", spieldauer: 30, zuege: 8, level: 1 },
    { platz: 5, spieler: "Paul", datum: "28.10.2025, 17:40 Uhr", spieldauer: 210, zuege: 30, level: 3 }
];

// durch linken Teil bleibt Tabelle leer, auch nach reload ODER Standardwerte
let highscores = JSON.parse(localStorage.getItem("highscoreList")) || defaultHighscores;

// Funktion: Highscores vom Backend holen, sortieren und Tabelle rendern
async function ladeHighscores() { //asynchrone Funktion, d.h. man kann innerhalb der Funktion auf z.B. Daten vom Server warten
    try { //Versuch-Block, um Fehler abzufangen, wenn etwas schiefgeht (z.B. Server offline), springt es automatisch in den catch-Block
        const res = await fetch("http://localhost:3000/highscores"); //fragt die Highscores vom Server ab, 
        const highscores = await res.json(); //Antwort als Array mit allen Highscore-Einträgen.

        const tbody = document.querySelector("#highscore-table tbody"); //Tabelle suchen im html
        tbody.innerHTML = ""; //Werte löschen, damit nicht doppelt erscheint

        if (highscores.length === 0) { //wenn keine Werte darin vorhanden, dann Meldung
            tbody.innerHTML = "<tr><td colspan='6'>Keine Highscores vorhanden...</td></tr>";
            return;
        }

        highscores.forEach(score => { //jede Zeile durchgehen
            const tr = document.createElement("tr"); //neue Zeile erzeugen
            tr.innerHTML = `
                <td>${score.platz}</td>
                <td>${score.spieler}</td>
                <td>${new Date(score.datum).toLocaleString()}</td> 
                <td>${score.spieldauer}</td>
                <td>${score.zuege}</td>
                <td>${score.level}</td>
            `;
            tbody.appendChild(tr); //zur tabelle hinzufügen
        });
    } catch (err) {
        console.error(err); //falls ein Fehler passiert, z.B. Server nicht erreichbar, wird er hier in der Konsole angezeigt
    }
}

// Formular
document.addEventListener("DOMContentLoaded", () => { //warten bis ganze Webseite geladen ist, erst danach den Code ausführen
    ladeHighscores(); //beim laden alle Highscores direkt zur Tabelle eingefügt

    document.getElementById("scoreForm").addEventListener("submit", async e => { //formular von html suchen + wenn abgeschickt, folgende Aktion ausführen
        e.preventDefault(); //Verhindert, dass die Seite neu geladen wird, wenn man das Formular abschickt.

        const form = e.target; //abgeschicktes Formular, möglich, auf einzelne Eingaben zuzugreifen

        const data = { //objekt mit allen eingegebenen Werten
            spieler: form.spieler.value,
            spieldauer: +form.spieldauer.value, //+ wandelt Strings in Zahlen um.
            zuege: +form.zuege.value,
            level: +form.level.value
        };

        await fetch("http://localhost:3000/highscores", { //Daten an Server schicken + warten bis Server geantwortet hat
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(data) //als JSON
        });

        form.reset(); //eingaben im Formular löschen
        ladeHighscores(); //Tabelle mit neuen Eingaben darstellen
    });

    // Löschen
    document.getElementById("myButton").addEventListener("click", async () => {
        if (!confirm("Alle Highscores löschen?")) return;

        await fetch("http://localhost:3000/highscores", { method: "DELETE" }); //Meldung an Server zum Löschen
        ladeHighscores(); //Tabelle aktualisieren
    });
});