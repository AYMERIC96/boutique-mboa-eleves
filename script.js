// ============================================================
// Boutique Mboa : script principal
// ============================================================

// ---------- 1. Les données : les produits en vente ----------

const produits = [
  { id: 1,  nom: "Poivre blanc de Penja",   categorie: "alimentation", prix: 2500,  icone: "🌶️", couleur: "#fbe4d0" },
  { id: 2,  nom: "Miel d'Oku",              categorie: "alimentation", prix: 5000,  icone: "🍯", couleur: "#fff0b8" },
  { id: 3,  nom: "Café arabica de l'Ouest", categorie: "alimentation", prix: 3500,  icone: "☕", couleur: "#ead8c8" },
  { id: 4,  nom: "Chocolat noir de cacao",  categorie: "alimentation", prix: 2000,  icone: "🍫", couleur: "#e8d4cc" },
  { id: 5,  nom: "Huile de palme rouge",    categorie: "alimentation", prix: 1500,  icone: "🌴", couleur: "#d9ecd6" },
  { id: 6,  nom: "Sac en raphia",           categorie: "artisanat",    prix: 6500,  icone: "👜", couleur: "#f2e4bf" },
  { id: 7,  nom: "Tabouret bamoun sculpté", categorie: "artisanat",    prix: 18000, icone: "🪑", couleur: "#e6d8c4" },
  { id: 8,  nom: "Masque sculpté",          categorie: "artisanat",    prix: 12000, icone: "🎭", couleur: "#dde8d2" },
  { id: 9,  nom: "Pagne Ankara (6 yards)",  categorie: "artisanat",    prix: 8000,  icone: "🧵", couleur: "#cfe8e0" },
  { id: 10, nom: "Bracelet en perles",      categorie: "artisanat",    prix: 1500,  icone: "📿", couleur: "#e2dcf4" },
  { id: 11, nom: "Beurre de karité",        categorie: "beaute",       prix: 2500,  icone: "🧴", couleur: "#f4ecd8" },
  { id: 12, nom: "Savon noir",              categorie: "beaute",       prix: 1000,  icone: "🧼", couleur: "#dce4ea" }
];

const nomsCategories = {
  alimentation: "Alimentation",
  artisanat: "Artisanat",
  beaute: "Beauté"
};

// ---------- 2. L'état de la boutique ----------

let panier = [];               // chaque ligne : { id: 1, quantite: 2 }
let categorieActive = "toutes"; // le filtre choisi
let triPrix = "defaut"; // mode de tri choisi
let rechercheActive = "";

// ---------- 3. Les éléments de la page ----------

const grilleProduits = document.getElementById("grille-produits");
const listePanier = document.getElementById("liste-panier");
const panierVide = document.getElementById("panier-vide");
const totalPanier = document.getElementById("total-panier");
const compteurPanier = document.getElementById("compteur-panier");
const boutonVider = document.getElementById("bouton-vider");
const zoneFiltres = document.getElementById("filtres");
const selectTriPrix = document.getElementById("tri-prix");
const champRecherche = document.getElementById("recherche-produits");
const boutonTheme = document.getElementById("bouton-theme");
const iconeTheme = document.getElementById("icone-theme");
const texteTheme = document.getElementById("texte-theme");

// ---------- 4. Les fonctions ----------

// Transforme 2500 en "2 500 FCFA"
function formaterPrix(montant) {
  return montant.toLocaleString("fr-FR") + " FCFA";
}

// Retrouve un produit à partir de son numéro
function trouverProduit(id) {
  return produits.find(function (produit) {
    return produit.id === id;
  });
}

// Écrit le nombre de produits à côté de chaque filtre
function afficherCompteursFiltres() {
  zoneFiltres.querySelectorAll(".filtre").forEach(function (bouton) {
    const categorie = bouton.dataset.categorie;
    let nombre = produits.length;

    if (categorie !== "toutes") {
      nombre = produits.filter(function (produit) {
        return produit.categorie === categorie;
      }).length;
    }

    bouton.querySelector(".filtre__nombre").textContent = nombre;
  });
}

// Affiche les cartes produits (en tenant compte du filtre actif)
function afficherProduits() {
  let liste = produits;

  if (categorieActive !== "toutes") {
    liste = produits.filter(function (produit) {
      return produit.categorie === categorieActive;
    });
  }

  // Tri des produits par prix si nécessaire
  if (triPrix === "croissant") {
    liste = [...liste].sort(function (a, b) {
      return a.prix - b.prix;
    });
  } else if (triPrix === "decroissant") {
    liste = [...liste].sort(function (a, b) {
      return b.prix - a.prix;
    });
  }

  // Filtre par recherche
  if (rechercheActive) {
    liste = liste.filter(function (produit) {
      const terme = rechercheActive.toLowerCase();
      return produit.nom.toLowerCase().includes(terme) || nomsCategories[produit.categorie].toLowerCase().includes(terme);
    });
  }

  let html = "";
  liste.forEach(function (produit) {
    html += `
      <article class="carte">
        <div class="carte__visuel" aria-hidden="true" style="background: ${produit.couleur}">
          <span class="carte__icone">${produit.icone}</span>
        </div>
        <div class="carte__corps">
          <p class="carte__categorie">${nomsCategories[produit.categorie]}</p>
          <h3 class="carte__nom">${produit.nom}</h3>
          <div class="carte__bas">
            <span class="carte__prix">${formaterPrix(produit.prix)}</span>
            <button class="bouton bouton--ajout" type="button" data-id="${produit.id}"><span class="bouton__texte">Ajouter</span></button>
          </div>
        </div>
      </article>`;
  });

  grilleProduits.innerHTML = html;
}

// Ajoute un produit au panier (ou augmente sa quantité)
function ajouterAuPanier(id) {
  const ligne = panier.find(function (l) {
    return l.id === id;
  });

  if (ligne) {
    ligne.quantite = ligne.quantite + 1;
  } else {
    panier.push({ id: id, quantite: 1 });
  }

  afficherPanier();
}

// Retire complètement un produit du panier
function retirerDuPanier(id) {
  panier = panier.filter(function (l) {
    return l.id !== id;
  });

  afficherPanier();
}

// Vide tout le panier
function viderPanier() {
  panier = [];
  afficherPanier();
}

// Calcule le total à payer
function calculerTotal() {
  let total = 0;

  panier.forEach(function (ligne) {
    const produit = trouverProduit(ligne.id);
    total = total + produit.prix * ligne.quantite;
  });

  return total;
}

// Compte le nombre d'articles dans le panier
function compterArticles() {
  let nombre = 0;

  panier.forEach(function (ligne) {
    nombre = nombre + ligne.quantite;
  });

  return nombre;
}

// Redessine le panier, le total et le compteur
function afficherPanier() {
  let html = "";

  panier.forEach(function (ligne) {
    const produit = trouverProduit(ligne.id);
    html += `
      <li class="ligne">
        <div class="ligne__vignette" aria-hidden="true" style="background: ${produit.couleur}">${produit.icone}</div>
        <div class="ligne__infos">
          <p class="ligne__nom">${produit.nom}</p>
          <p class="ligne__detail">
            <span>${formaterPrix(produit.prix)} l’unité</span>
            <span class="ligne__quantite">
              <button type="button" class="bouton-quantite" data-diminuer="${produit.id}" aria-label="Diminuer la quantité">−</button>
              <strong>${ligne.quantite}</strong>
              <button type="button" class="bouton-quantite" data-augmenter="${produit.id}" aria-label="Augmenter la quantité">+</button>
            </span>
          </p>
        </div>
        <div class="ligne__droite">
          <span class="ligne__total">${formaterPrix(produit.prix * ligne.quantite)}</span>
          <button class="lien" type="button" data-retirer="${produit.id}">Retirer</button>
        </div>
      </li>`;
  });

  listePanier.innerHTML = html;
  panierVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
  totalPanier.textContent = formaterPrix(calculerTotal());
  compteurPanier.textContent = compterArticles();
}

// Petit saut du compteur du panier, pour montrer que l'ajout a marché
function animerCompteur() {
  compteurPanier.classList.remove("entete__compteur--saut");
  void compteurPanier.offsetWidth; // oblige le navigateur à relancer l'animation
  compteurPanier.classList.add("entete__compteur--saut");
}

// Le bouton affiche « Ajouté » pendant une seconde
function confirmerAjout(bouton) {
  const texte = bouton.querySelector(".bouton__texte");

  bouton.classList.add("bouton--ajoute");
  texte.textContent = "Ajouté";

  setTimeout(function () {
    bouton.classList.remove("bouton--ajoute");
    texte.textContent = "Ajouter";
  }, 1000);
}

// Fonction pour augmenter ou diminuer une quantité dans le panier
function modifierQuantite(id, variation) {
  const ligne = panier.find(function (l) {
    return l.id === id;
  });

  if (!ligne) {
    return;
  }

  ligne.quantite = ligne.quantite + variation;

  if (ligne.quantite <= 0) {
    retirerDuPanier(id);
  } else {
    afficherPanier();
  }
}

// Récupère les éléments du sélecteur de thème et applique le thème enregistré au démarrage.
function appliquerTheme(theme) {
  const sombre = theme === "sombre";

  document.documentElement.dataset.theme = sombre ? "sombre" : "clair";
  boutonTheme.setAttribute("aria-pressed", String(sombre));
  boutonTheme.setAttribute("aria-label", sombre ? "Activer le mode clair" : "Activer le mode sombre");
  iconeTheme.textContent = sombre ? "☀️" : "🌙";
  texteTheme.textContent = sombre ? "Clair" : "Sombre";
}

const themeEnregistre = localStorage.getItem("theme-boutique-mboa");
const themeInitial = themeEnregistre || (window.matchMedia("(prefers-color-scheme: dark)").matches ? "sombre" : "clair");
appliquerTheme(themeInitial);

// ---------- 5. Les clics de l'utilisateur ----------

// Clic sur un filtre de catégorie
zoneFiltres.addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest("[data-categorie]");
  if (!bouton) {
    return;
  }

  categorieActive = bouton.dataset.categorie;

  // Met en avant le filtre choisi
  zoneFiltres.querySelectorAll(".filtre").forEach(function (b) {
    b.classList.toggle("filtre--actif", b === bouton);
    b.setAttribute("aria-pressed", b === bouton);
  });

  afficherProduits();
});

// Clic sur « Ajouter »
grilleProduits.addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest("[data-id]");
  if (!bouton) {
    return;
  }

  ajouterAuPanier(Number(bouton.dataset.id));
  animerCompteur();
  confirmerAjout(bouton);
});

// Clic sur « Retirer »
listePanier.addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest("[data-retirer]");
  if (!bouton) {
    return;
  }

  retirerDuPanier(Number(bouton.dataset.retirer));
});

// Connecte les boutons moins et plus aux modifications de quantité.
listePanier.addEventListener("click", function (evenement) {
  const boutonMoins = evenement.target.closest("[data-diminuer]");
  const boutonPlus = evenement.target.closest("[data-augmenter]");

  if (boutonMoins) {
    modifierQuantite(Number(boutonMoins.dataset.diminuer), -1);
  } else if (boutonPlus) {
    modifierQuantite(Number(boutonPlus.dataset.augmenter), 1);
  }
});

// Clic sur « Vider le panier »
boutonVider.addEventListener("click", viderPanier);

// Clic sur le sélecteur de tri par prix
selectTriPrix.addEventListener("change", function () {
  triPrix = selectTriPrix.value;
  afficherProduits();
});

// Clic dans le champ de recherche
champRecherche.addEventListener("input", function () {
  rechercheActive = champRecherche.value.trim();
  afficherProduits();
});

// Clic sur le sélecteur de thème
boutonTheme.addEventListener("click", function () {
  const nouveauTheme = document.documentElement.dataset.theme === "sombre" ? "clair" : "sombre";
  appliquerTheme(nouveauTheme);
  localStorage.setItem("theme-boutique-mboa", nouveauTheme);
});

// ---------- 6. Démarrage ----------

afficherCompteursFiltres();
afficherProduits();
afficherPanier();
