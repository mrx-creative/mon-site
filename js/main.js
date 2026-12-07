// ===== Bascule entre mode clair et mode sombre =====
const racine = document.documentElement;
const boutonTheme = document.getElementById("theme-toggle");

function appliquerTheme(theme) {
    racine.setAttribute("data-theme", theme);

    if (boutonTheme) {
        const libelle = theme === "dark" ? "Passer en mode clair" : "Passer en mode sombre";
        boutonTheme.setAttribute("aria-label", libelle);
    }
}

function sauvegarderTheme(theme) {
    try {
        localStorage.setItem("theme", theme);
    } catch (erreur) {
        // Stockage indisponible (navigation privée par exemple) : on ignore.
    }
}

if (boutonTheme) {
    boutonTheme.addEventListener("click", () => {
        const themeActuel = racine.getAttribute("data-theme");
        const nouveauTheme = themeActuel === "dark" ? "light" : "dark";

        appliquerTheme(nouveauTheme);
        sauvegarderTheme(nouveauTheme);
    });
} else {
    console.warn("Bouton de thème introuvable : vérifie l'id theme-toggle dans le HTML.");
}

// Au chargement : met à jour l'étiquette du bouton selon le thème déjà appliqué
appliquerTheme(racine.getAttribute("data-theme") || "light");


// ===== En-tête flottant : sa hauteur est mesurée automatiquement =====
const entete = document.querySelector(".entete");

function majHauteurEntete() {
    if (entete) {
        racine.style.setProperty("--hauteur-entete", entete.offsetHeight + "px");
    }
}

majHauteurEntete();
window.addEventListener("load", majHauteurEntete);
window.addEventListener("resize", majHauteurEntete);


// ===== Menu : indiquer la section en cours de lecture (page d'accueil) =====
const liensSections = document.querySelectorAll("nav a[data-section]");
const sectionsSuivies = [];

liensSections.forEach((lien) => {
    const section = document.getElementById(lien.dataset.section);
    if (section) {
        sectionsSuivies.push(section);
    }
});

let defilementParClic = false;
let minuteurDefilement;

function marquerSectionActive(idSection) {
    liensSections.forEach((lien) => {
        if (lien.dataset.section === idSection) {
            lien.setAttribute("aria-current", "location");
        } else {
            lien.removeAttribute("aria-current");
        }
    });
}

function majSectionActive() {
    // Pendant un défilement déclenché par un clic sur le menu, on attend sa fin
    if (defilementParClic) {
        clearTimeout(minuteurDefilement);
        minuteurDefilement = setTimeout(() => {
            defilementParClic = false;
        }, 150);
        return;
    }

    const repere = window.innerHeight * 0.35;
    let actuelle = sectionsSuivies[0];

    // La section en cours est la dernière dont le haut a dépassé le repère
    sectionsSuivies.forEach((section) => {
        if (section.getBoundingClientRect().top <= repere) {
            actuelle = section;
        }
    });

    // Tout en bas de la page : on active la dernière section
    const finDePage = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
    if (finDePage) {
        actuelle = sectionsSuivies[sectionsSuivies.length - 1];
    }

    marquerSectionActive(actuelle.id);
}

// Ne s'active que sur les pages qui contiennent ces sections (l'accueil)
if (sectionsSuivies.length > 0) {
    // Clic sur un lien du menu qui mène à une section de cette page : on l'active
    // tout de suite, même si la page est trop courte pour défiler jusqu'à elle
    liensSections.forEach((lien) => {
        lien.addEventListener("click", () => {
            const href = lien.getAttribute("href");
            if (!href.startsWith("#")) {
                return;
            }

            marquerSectionActive(lien.dataset.section);
            defilementParClic = true;
            clearTimeout(minuteurDefilement);
            minuteurDefilement = setTimeout(() => {
                defilementParClic = false;
            }, 1200);
        });
    });

    window.addEventListener("scroll", majSectionActive, { passive: true });
    window.addEventListener("resize", majSectionActive);
    majSectionActive();
}


// ===== Page « Nos réalisations » : filtre par catégorie =====
const filtreCategorie = document.getElementById("filtre-categorie");
const cartesProjets = document.querySelectorAll(".projets .carte");
const messageFiltre = document.getElementById("filtre-message");
const messageVide = document.getElementById("projets-vide");

function filtrerProjets() {
    const choix = filtreCategorie.value;
    let visibles = 0;

    cartesProjets.forEach((carte) => {
        const correspond = choix === "toutes" || carte.dataset.categorie === choix;
        carte.hidden = !correspond;

        if (correspond) {
            visibles++;
        }
    });

    messageFiltre.textContent = visibles <= 1 ? visibles + " projet affiché" : visibles + " projets affichés";
    messageVide.hidden = visibles > 0;
}

if (filtreCategorie) {
    filtreCategorie.addEventListener("change", filtrerProjets);
    filtrerProjets();
}


// ===== Fenêtres de visionnage (design graphique : images et vidéos) =====

// Ouverture : chaque bouton « Découvrir » ouvre la fenêtre indiquée dans son data-ouvrir
document.querySelectorAll("[data-ouvrir]").forEach((bouton) => {
    const fenetre = document.getElementById(bouton.dataset.ouvrir);

    if (fenetre) {
        bouton.addEventListener("click", () => {
            fenetre.showModal();

            // La fenêtre s'ouvre toujours en haut du contenu
            const zone = fenetre.querySelector(".visionneuse-defilement");
            if (zone) {
                zone.scrollTop = 0;
            }
        });
    }
});

// Fermeture : bouton ✕, clic sur le fond sombre, touche Échap
document.querySelectorAll("dialog.visionneuse").forEach((fenetre) => {
    // Bouton « fermer »
    const boutonFermer = fenetre.querySelector(".visionneuse-fermer");

    if (boutonFermer) {
        boutonFermer.addEventListener("click", () => {
            fenetre.close();
        });
    }

    // Clic sur le fond sombre, en dehors de la fenêtre
    fenetre.addEventListener("click", (evenement) => {
        if (evenement.target === fenetre) {
            fenetre.close();
        }
    });

    // À la fermeture (bouton, touche Échap ou fond) : on met les vidéos en pause
    fenetre.addEventListener("close", () => {
        fenetre.querySelectorAll("video").forEach((video) => {
            video.pause();
        });
    });
});