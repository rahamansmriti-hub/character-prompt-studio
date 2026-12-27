const STORAGE_KEY = "character-studio-characters";

const defaults = [
    {
        id: "ren",
        name: "Ren",
        height: "6 feet",
        personality: "Quiet, responsible and observant",
        occupation: "Personal Assistant",
        category: "character",
        badge: "RN",
        graveyard: false,
        hair: "Black hair",
        eyes: "Brown eyes",
        appearance: "Slim and well-kept",
        outfits: ["Assistant uniform"],
        expressions: ["Calm"],
        poses: ["Standing"],
        backgrounds: ["A quiet, sunlit office"],
        portrait: "assets/ren.svg"
    },
    {
        id: "hana",
        name: "Hana",
        height: "5 feet",
        personality: "Confident, curious and independent",
        occupation: "Business Owner",
        category: "npc",
        badge: "NPC",
        graveyard: false,
        hair: "Brown hair",
        eyes: "Green eyes",
        appearance: "Stylish and polished",
        outfits: ["Business suit"],
        expressions: ["Confident"],
        poses: ["Leaning forward"],
        backgrounds: ["A modern city office"],
        portrait: "assets/hana.svg"
    }
];

let characters = loadCharacters();
let editingId = null;
let deletingId = null;
let activeFilter = "all";

// DOM references
const characterForm = document.getElementById("characterForm");
const characterDialog = document.getElementById("characterDialog");
const deleteDialog = document.getElementById("deleteDialog");
const characterList = document.getElementById("characterList");
const emptyState = document.getElementById("emptyState");
const searchInput = document.getElementById("searchInput");
const characterCount = document.getElementById("characterCount");
const dialogTitle = document.getElementById("dialogTitle");
const deleteMessage = document.getElementById("deleteMessage");
const toast = document.getElementById("toast");

// Prompt Builder references
const promptCharacter = document.getElementById("promptCharacter");
const promptOutfit = document.getElementById("promptOutfit");
const promptExpression = document.getElementById("promptExpression");
const promptPose = document.getElementById("promptPose");
const promptBackground = document.getElementById("promptBackground");
const creativeDirection = document.getElementById("creativeDirection");
const promptResult = document.getElementById("promptResult");

// --- Storage helpers ---
function loadCharacters() {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (!raw) return structuredClone(defaults);
        const parsed = JSON.parse(raw);
        if (!Array.isArray(parsed)) return structuredClone(defaults);
        return parsed.map(normalizeCharacter);
    } catch {
        return structuredClone(defaults);
    }
}

function normalizeCharacter(char) {
    return {
        ...char,
        category: char.category || "character",
        badge: (char.badge || (char.category === "npc" ? "NPC" : getInitials(char.name))).toUpperCase(),
        graveyard: Boolean(char.graveyard),
        portrait: char.portrait || char.image_url || "",
        outfits: toArray(char.outfits),
        expressions: toArray(char.expressions),
        poses: toArray(char.poses),
        backgrounds: toArray(char.backgrounds)
    };
}

function saveCharacters() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
}

function toArray(value) {
    if (Array.isArray(value)) return value.filter(Boolean);
    if (typeof value === "string") {
        return value.split(",").map((s) => s.trim()).filter(Boolean);
    }
    return [];
}

function getInitials(name = "") {
    return name
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map((part) => part[0] || "")
        .join("")
        .toUpperCase() || "?";
}

function escapeHtml(str = "") {
    return String(str).replace(/[&<>"']/g, (ch) => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[ch]));
}

function makeLocalPreview(char) {
    const name = escapeHtml(char.name || "Character");
    const role = escapeHtml(char.occupation || "Character portrait");
    const initials = escapeHtml(getInitials(char.name));
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="768" height="768" viewBox="0 0 768 768">
        <defs><linearGradient id="bg" x2="1" y2="1"><stop stop-color="#eee8ff"/><stop offset="1" stop-color="#c9b8ff"/></linearGradient></defs>
        <rect width="768" height="768" rx="36" fill="url(#bg)"/>
        <circle cx="384" cy="280" r="112" fill="#7450d8" opacity=".88"/>
        <path d="M180 640c12-130 94-204 204-204s192 74 204 204" fill="#7450d8" opacity=".88"/>
        <circle cx="384" cy="280" r="76" fill="#f5d6c6"/>
        <text x="384" y="690" text-anchor="middle" font-family="Arial,sans-serif" font-size="34" font-weight="700" fill="#31245c">${name}</text>
        <text x="384" y="726" text-anchor="middle" font-family="Arial,sans-serif" font-size="20" fill="#51466b">${role}</text>
        <text x="384" y="304" text-anchor="middle" font-family="Arial,sans-serif" font-size="54" font-weight="700" fill="#7450d8">${initials}</text>
    </svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(showToast.timer);
    showToast.timer = setTimeout(() => toast.classList.remove("show"), 2200);
}

// --- Rendering ---
function getFilteredCharacters() {
    const query = searchInput.value.trim().toLowerCase();

    return characters.filter((char) => {
        if (activeFilter === "graveyard" && !char.graveyard) return false;
        if (activeFilter === "character" && (char.graveyard || char.category !== "character")) return false;
        if (activeFilter === "npc" && (char.graveyard || char.category !== "npc")) return false;

        if (!query) return true;
        return [char.name, char.occupation, char.personality, char.badge]
            .some((field) => (field || "").toLowerCase().includes(query));
    });
}

function renderCharacters() {
    const filtered = getFilteredCharacters();
    characterCount.textContent = String(filtered.length);

    if (filtered.length === 0) {
        characterList.innerHTML = "";
        emptyState.hidden = false;
        return;
    }

    emptyState.hidden = true;
    characterList.innerHTML = filtered.map((char) => {
        const badgeClass = char.category === "npc" ? "npc" : "player";
        const portraitHtml = char.portrait
            ? `<img src="${escapeHtml(char.portrait)}" alt="${escapeHtml(char.name)}" onerror="this.remove()">`
            : "";

        return `
            <article class="character-card" data-id="${escapeHtml(char.id)}">
                <div class="character-art">
                    <span class="art-placeholder" aria-hidden="true">${escapeHtml(getInitials(char.name))}</span>
                    ${portraitHtml}
                    <span class="card-badge ${badgeClass}">${escapeHtml(char.badge)}</span>
                    <div class="card-actions">
                        <button class="icon-button edit-btn" type="button" title="Edit" aria-label="Edit ${escapeHtml(char.name)}">&#9998;</button>
                        <button class="icon-button delete-btn" type="button" title="Delete" aria-label="Delete ${escapeHtml(char.name)}">&#128465;</button>
                    </div>
                </div>
                <div class="character-card-content">
                    <h2>${escapeHtml(char.name)}</h2>
                    <p class="occupation">${escapeHtml(char.occupation || "Unassigned")}</p>
                </div>
            </article>
        `;
    }).join("");
}

// --- Add / Edit / Delete ---
function openCharacterDialog(char = null) {
    editingId = char ? char.id : null;
    dialogTitle.textContent = char ? "Edit character" : "New character";
    characterForm.reset();

    if (char) {
        document.getElementById("name").value = char.name || "";
        document.getElementById("occupation").value = char.occupation || "";
        document.getElementById("category").value = char.category || "character";
        document.getElementById("badge").value = char.badge || "";
        document.getElementById("portrait").value = char.portrait || "";
        document.getElementById("height").value = char.height || "";
        document.getElementById("personality").value = char.personality || "";
        document.getElementById("hair").value = char.hair || "";
        document.getElementById("eyes").value = char.eyes || "";
        document.getElementById("appearance").value = char.appearance || "";
        document.getElementById("outfits").value = (char.outfits || []).join(", ");
        document.getElementById("expressions").value = (char.expressions || []).join(", ");
        document.getElementById("poses").value = (char.poses || []).join(", ");
        document.getElementById("backgrounds").value = (char.backgrounds || []).join(", ");
        document.getElementById("graveyard").checked = Boolean(char.graveyard);
    }

    characterDialog.showModal();
}

characterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const formData = new FormData(characterForm);
    const name = String(formData.get("name") || "").trim();
    if (!name) return;

    const category = String(formData.get("category") || "npc");
    const badgeInput = String(formData.get("badge") || "").trim().toUpperCase();

    const record = normalizeCharacter({
        id: editingId || `char-${Date.now()}`,
        name,
        occupation: String(formData.get("occupation") || "").trim(),
        category,
        badge: badgeInput || (category === "npc" ? "NPC" : getInitials(name)),
        portrait: String(formData.get("portrait") || "").trim(),
        height: String(formData.get("height") || "").trim(),
        personality: String(formData.get("personality") || "").trim(),
        hair: String(formData.get("hair") || "").trim(),
        eyes: String(formData.get("eyes") || "").trim(),
        appearance: String(formData.get("appearance") || "").trim(),
        outfits: formData.get("outfits"),
        expressions: formData.get("expressions"),
        poses: formData.get("poses"),
        backgrounds: formData.get("backgrounds"),
        graveyard: document.getElementById("graveyard").checked
    });

    if (editingId) {
        characters = characters.map((c) => (c.id === editingId ? record : c));
        showToast(`${record.name} updated`);
    } else {
        characters.unshift(record);
        showToast(`${record.name} added`);
    }

    saveCharacters();
    renderCharacters();
    populatePromptCharacters();
    characterDialog.close();
});

characterList.addEventListener("click", (event) => {
    const card = event.target.closest(".character-card");
    if (!card) return;
    const char = characters.find((c) => c.id === card.dataset.id);
    if (!char) return;

    if (event.target.closest(".edit-btn")) {
        openCharacterDialog(char);
    } else if (event.target.closest(".delete-btn")) {
        deletingId = char.id;
        deleteMessage.textContent = `Remove ${char.name} from your workspace?`;
        deleteDialog.showModal();
    }
});

document.getElementById("confirmDelete").addEventListener("click", () => {
    if (!deletingId) return;
    characters = characters.filter((c) => c.id !== deletingId);
    deletingId = null;
    saveCharacters();
    renderCharacters();
    populatePromptCharacters();
    deleteDialog.close();
    showToast("Character deleted");
});

// --- Dialog buttons ---
document.getElementById("newCharacterButton").addEventListener("click", () => openCharacterDialog());
document.getElementById("emptyNewButton").addEventListener("click", () => openCharacterDialog());
document.getElementById("closeDialog").addEventListener("click", () => characterDialog.close());
document.getElementById("cancelDialog").addEventListener("click", () => characterDialog.close());
document.getElementById("cancelDelete").addEventListener("click", () => deleteDialog.close());

// --- Filters & Search ---
document.querySelectorAll(".filter-tab").forEach((tab) => {
    tab.addEventListener("click", () => {
        activeFilter = tab.dataset.filter;
        document.querySelectorAll(".filter-tab").forEach((btn) => {
            const isActive = btn === tab;
            btn.classList.toggle("active", isActive);
            btn.setAttribute("aria-selected", String(isActive));
        });
        renderCharacters();
    });
});

searchInput.addEventListener("input", renderCharacters);

// --- Sidebar Navigation ---
document.querySelectorAll(".nav-item[data-view]").forEach((navBtn) => {
    navBtn.addEventListener("click", () => {
        if (navBtn.disabled) return;
        const target = navBtn.dataset.view;
        document.querySelectorAll(".nav-item").forEach((b) => b.classList.toggle("active", b === navBtn));
        document.getElementById("studioView").classList.toggle("active", target === "studio");
        document.getElementById("promptsView").classList.toggle("active", target === "prompts");
        if (target === "prompts") populatePromptCharacters();
    });
});

// --- Prompt Builder ---
function fillSelect(selectEl, items, fallback = "None") {
    const options = items.length ? items : [fallback];
    selectEl.innerHTML = options
        .map((item) => `<option value="${escapeHtml(item)}">${escapeHtml(item)}</option>`)
        .join("");
}

function populatePromptCharacters() {
    if (!characters.length) {
        fillSelect(promptCharacter, [], "No characters available");
        buildPrompt();
        return;
    }

    const previous = promptCharacter.value;
    promptCharacter.innerHTML = characters
        .map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(c.name)}</option>`)
        .join("");

    if (characters.some((c) => c.id === previous)) {
        promptCharacter.value = previous;
    }

    updatePromptOptions();
}

function updatePromptOptions() {
    const char = characters.find((c) => c.id === promptCharacter.value);
    if (!char) {
        promptResult.value = "";
        return;
    }

    fillSelect(promptOutfit, char.outfits, "Default outfit");
    fillSelect(promptExpression, char.expressions, "Neutral");
    fillSelect(promptPose, char.poses, "Portrait pose");
    fillSelect(promptBackground, char.backgrounds, "Clean studio backdrop");
    buildPrompt();
}

function buildPrompt() {
    const char = characters.find((c) => c.id === promptCharacter.value);
    if (!char) {
        promptResult.value = "";
        return;
    }

    const details = [
        `Character portrait of ${char.name}`,
        char.occupation && `(${char.occupation})`,
        char.height && `height ${char.height}`,
        char.hair && char.hair.toLowerCase(),
        char.eyes && char.eyes.toLowerCase(),
        char.appearance && char.appearance.toLowerCase(),
        char.personality && `personality: ${char.personality.toLowerCase()}`,
        promptOutfit.value && `wearing ${promptOutfit.value}`,
        promptExpression.value && `${promptExpression.value.toLowerCase()} expression`,
        promptPose.value && `${promptPose.value.toLowerCase()} pose`,
        promptBackground.value && `set in ${promptBackground.value}`,
        creativeDirection.value.trim()
    ].filter(Boolean);

    promptResult.value = details.join(", ") + ".";
}

promptCharacter.addEventListener("change", updatePromptOptions);
[promptOutfit, promptExpression, promptPose, promptBackground].forEach((el) =>
    el.addEventListener("change", buildPrompt)
);
creativeDirection.addEventListener("input", buildPrompt);
document.getElementById("generatePrompt").addEventListener("click", () => {
    buildPrompt();
    showToast("Prompt refreshed");
});

document.getElementById("copyPrompt").addEventListener("click", async () => {
    if (!promptResult.value) return;
    try {
        await navigator.clipboard.writeText(promptResult.value);
        showToast("Prompt copied");
    } catch {
        promptResult.select();
        document.execCommand("copy");
        showToast("Prompt copied");
    }
});

document.getElementById("generatePromptImage").addEventListener("click", async (event) => {
    buildPrompt();
    if (!promptResult.value.trim()) {
        showToast("Choose a character before generating an image");
        return;
    }

    const button = event.currentTarget;
    const preview = document.getElementById("generatedPreview");
    const image = document.getElementById("generatedImage");
    const status = document.getElementById("generationStatus");
    const originalLabel = button.textContent;
    const apiBase = window.location.port === "8000" ? "" : "http://127.0.0.1:8000";
    button.disabled = true;
    button.textContent = "Generating…";
    status.textContent = "Sending prompt to the image server…";

    try {
        const response = await fetch(`${apiBase}/api/images/generate`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ prompt: promptResult.value.trim() })
        });
        const result = await response.json().catch(() => ({}));
        if (!response.ok) {
            throw new Error(result.detail || `Image generation failed (${response.status})`);
        }
        if (!result.image_url) throw new Error("The server did not return an image URL");

        image.src = new URL(result.image_url, `${apiBase || window.location.origin}/`).href;
        preview.hidden = false;
        status.textContent = "Image generated.";
        showToast("Image generated");
    } catch (error) {
        const char = characters.find((item) => item.id === promptCharacter.value);
        if (char) {
            image.src = makeLocalPreview(char);
            preview.hidden = false;
            status.textContent = "Showing a local demo preview. Connect an image service to generate AI artwork.";
            showToast("Local demo preview created");
        } else {
            status.textContent = error.message || "Could not create a preview.";
            showToast("Could not create a preview");
        }
    } finally {
        button.disabled = false;
        button.textContent = originalLabel;
    }
});

// --- Initialize ---
renderCharacters();
populatePromptCharacters();
