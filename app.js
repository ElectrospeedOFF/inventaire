
let inventory = JSON.parse(localStorage.getItem("inventory")) || [];

const totalStock = document.getElementById("totalStock");
const itemCount = document.getElementById("itemCount");
const inventoryList = document.getElementById("inventoryList");

let scanner = null;
let scannerRunning = false;

// Sauvegarder les données
function saveInventory() {
    localStorage.setItem("inventory", JSON.stringify(inventory));
}

// Afficher l'inventaire
function renderInventory() {
    inventoryList.innerHTML = "";

    const search = document.getElementById("search").value.toLowerCase();

    const filtered = inventory.filter(item =>
        item.name.toLowerCase().includes(search) ||
        item.code.includes(search)
    );

    const total = inventory.reduce((sum, item) => sum + item.quantity, 0);

    totalStock.textContent = total;
    itemCount.textContent = inventory.length + " articles";

    if (filtered.length === 0) {
        inventoryList.innerHTML =
            '<p class="empty">Aucun article trouvé.</p>';
        return;
    }

    filtered.forEach(item => {
        const card = document.createElement("div");
        card.className = "inventory-item";

        const top = document.createElement("div");
        top.className = "item-top";

        const info = document.createElement("div");

        const name = document.createElement("div");
        name.className = "item-name";
        name.textContent = item.name;

        const code = document.createElement("div");
        code.className = "item-code";
        code.textContent = "Code : " + item.code;

        info.append(name, code);

        const quantity = document.createElement("div");
        quantity.className = "item-quantity";
        quantity.textContent = "x" + item.quantity;

        top.append(info, quantity);

        const actions = document.createElement("div");
        actions.className = "item-actions";

        const add = document.createElement("button");
        add.className = "add-button";
        add.textContent = "+ Ajouter au stock";
        add.onclick = () => updateStock(item.code, 1);

        const remove = document.createElement("button");
        remove.className = "remove-button";
        remove.textContent = "- Retirer du stock";
        remove.onclick = () => updateStock(item.code, -1);

        actions.append(add, remove);
        card.append(top, actions);

        inventoryList.appendChild(card);
    });
}

// Ajouter ou retirer des unités
function updateStock(code, amount) {
    const item = inventory.find(i => i.code === code);

    if (!item) return;

    if (amount < 0 && item.quantity <= 0) {
        alert("Stock déjà à zéro.");
        return;
    }

    item.quantity += amount;

    saveInventory();
    renderInventory();
}

// Traiter un code scanné
function handleScannedCode(code) {
    const existing = inventory.find(item => item.code === code);

    if (existing) {
        const choice = confirm(
            existing.name + "\n\nStock actuel : " +
            existing.quantity +
            "\n\nOK = Ajouter au stock\nAnnuler = Autre action"
        );

        if (choice) {
            updateStock(code, 1);
        } else {
            const remove = confirm("Supprimer une unité du stock ?");
            if (remove) updateStock(code, -1);
        }

        return;
    }

    const name = prompt("Nouvel article détecté.\nEntrez son nom :");

    if (!name || !name.trim()) {
        alert("Article non ajouté.");
        return;
    }

    inventory.push({
        code: code,
        name: name.trim(),
        quantity: 1
    });

    saveInventory();
    renderInventory();

    alert("Article ajouté à l'inventaire !");
}

// Scanner
async function openScanner() {
    const section = document.getElementById("scannerSection");
    section.hidden = false;

    if (!scanner) {
        scanner = new Html5Qrcode("reader");
    }

    if (scannerRunning) return;

    try {
        await scanner.start(
            { facingMode: "environment" },
            {
                fps: 10,
                qrbox: { width: 250, height: 150 }
            },
            async (decodedText) => {
                await closeScanner();
                handleScannedCode(decodedText);
            },
            () => {}
        );

        scannerRunning = true;

    } catch (error) {
        alert("Impossible d'ouvrir la caméra. Vérifie les autorisations et utilise une connexion HTTPS.");
        section.hidden = true;
    }
}

// Fermer le scanner
async function closeScanner() {
    if (scanner && scannerRunning) {
        await scanner.stop();
        scannerRunning = false;
    }

    document.getElementById("scannerSection").hidden = true;
}

// Ajouter manuellement
function manualAdd() {
    const code = prompt("Code-barres de l'article :");
    if (!code || !code.trim()) return;

    const existing = inventory.find(item => item.code === code.trim());

    if (existing) {
        const choice = confirm(
            "Article déjà présent.\nAjouter une unité au stock ?"
        );

        if (choice) updateStock(code.trim(), 1);
        return;
    }

    const name = prompt("Nom de l'article :");
    if (!name || !name.trim()) return;

    inventory.push({
        code: code.trim(),
        name: name.trim(),
        quantity: 1
    });

    saveInventory();
    renderInventory();
}

// Événements
document.getElementById("openScanner").addEventListener(
    "click", openScanner
);

document.getElementById("closeScanner").addEventListener(
    "click", closeScanner
);

document.getElementById("manualAdd").addEventListener(
    "click", manualAdd
);

document.getElementById("search").addEventListener(
    "input", renderInventory
);

// Navigation
document.querySelectorAll("nav span").forEach((tab, index) => {
    tab.style.cursor = "pointer";

    tab.addEventListener("click", () => {
        if (index === 0) {
            window.scrollTo({ top: 0, behavior: "smooth" });
        }

        if (index === 1) {
            document.querySelector(".inventory").scrollIntoView({
                behavior: "smooth"
            });
        }

        if (index === 2) {
            openScanner();
        }
    });
});

// Initialisation
renderInventory();
