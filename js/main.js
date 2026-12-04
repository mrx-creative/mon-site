// ===== Bascule entre mode clair et mode sombre =====
const racine = document.documentElement;
const boutonTheme = document.getElementById("theme-toggle");

function appliquerTheme(theme) {
    racine.setAttribute("data-theme", theme);

    const libelle = theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre";
    boutonTheme.setAttribute("aria-label", libelle);
}

function sauvegarderTheme(theme) {
    try {
        localStorage.setItem("theme", theme);
    } catch (erreur) {
        // Stockage indisponible (navigation privée par exemple) : on ignore.
    }
}

boutonTheme.addEventListener("click", () => {
    const themeActuel = racine.getAttribute("data-theme");
    const nouveauTheme = themeActuel === "dark" ? "light" : "dark";

    appliquerTheme(nouveauTheme);
    sauvegarderTheme(nouveauTheme);
});

// Au chargement : met à jour l'étiquette du bouton selon le thème déjà appliqué
appliquerTheme(racine.getAttribute("data-theme") || "light");