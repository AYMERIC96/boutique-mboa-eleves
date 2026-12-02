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

const clePanier = "boutique-mboa-panier";
let panier = chargerPanier();  // chaque ligne : { id: 1, quantite: 2 }
let categorieActive = "toutes"; // le filtre choisi
let triPrix = "catalogue";

// ---------- 3. Les éléments de la page ----------

const grilleProduits = document.getElementById("grille-produits");
const listePanier = document.getElementById("liste-panier");
const panierVide = document.getElementById("panier-vide");
const totalPanier = document.getElementById("total-panier");
const compteurPanier = document.getElementById("compteur-panier");
const boutonVider = document.getElementById("bouton-vider");
const zoneFiltres = document.getElementById("filtres");
const selecteurTri = document.getElementById("tri-prix");
const champRecherche = document.getElementById("recherche-produits");
const resultatRecherche = document.getElementById("resultat-recherche");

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

// Permet de rechercher « karité » en saisissant « karite ».
function normaliserRecherche(texte) {
  return texte.toLocaleLowerCase("fr").normalize("NFD").replace(/\p{M}/gu, "");
}

// Affiche les cartes produits selon la catégorie, la recherche et le tri
function afficherProduits() {
  let liste = produits;

  if (categorieActive !== "toutes") {
    liste = produits.filter(function (produit) {
      return produit.categorie === categorieActive;
    });
  }

  const terme = normaliserRecherche(champRecherche.value.trim());
  if (terme !== "") {
    liste = liste.filter(function (produit) {
      return normaliserRecherche(produit.nom).includes(terme);
    });
  }

  if (triPrix !== "catalogue") {
    const sens = triPrix === "croissant" ? 1 : -1;
    // Une copie préserve l’ordre initial proposé par le catalogue.
    liste = liste.slice().sort(function (premier, second) {
      return sens * (premier.prix - second.prix);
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

  resultatRecherche.textContent = liste.length === 0 ? "Aucun produit trouvé." : "";
  grilleProduits.innerHTML = html;
}

// Récupère uniquement les lignes valides de la sauvegarde locale.
function chargerPanier() {
  try {
    const lignes = JSON.parse(localStorage.getItem(clePanier));
    if (Array.isArray(lignes)) {
      return lignes.filter(function (ligne) {
        return ligne && trouverProduit(ligne.id) &&
          Number.isSafeInteger(ligne.quantite) && ligne.quantite > 0;
      });
    }
  } catch {
    // Le panier démarre vide si le stockage est bloqué ou illisible.
  }
  return [];
}

function enregistrerEtAfficherPanier() {
  try {
    localStorage.setItem(clePanier, JSON.stringify(panier));
  } catch {
    // Le panier reste utilisable en mémoire si la sauvegarde échoue.
  }
  afficherPanier();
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

  enregistrerEtAfficherPanier();
}

// Retire complètement un produit du panier
function retirerDuPanier(id) {
  panier = panier.filter(function (l) {
    return l.id !== id;
  });

  enregistrerEtAfficherPanier();
}

// Vide tout le panier
function viderPanier() {
  panier = [];
  enregistrerEtAfficherPanier();
}

// Calcule le total à payer
function calculerTotal() {
  let total = 0;

  panier.forEach(function (ligne) {
    const produit = trouverProduit(ligne.id);
    total += produit.prix * ligne.quantite;
  });

  return total;
}

// Compte le nombre d'articles dans le panier
function compterArticles() {
  let nombre = 0;

  panier.forEach(function (ligne) {
    nombre += ligne.quantite;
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
          <p class="ligne__detail">${ligne.quantite} × ${formaterPrix(produit.prix)}</p>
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

// ---------- 5. Les interactions de l'utilisateur ----------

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

selecteurTri.addEventListener("change", function () {
  triPrix = selecteurTri.value;
  afficherProduits();
});

champRecherche.addEventListener("input", afficherProduits);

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

// Clic sur « Vider le panier »
boutonVider.addEventListener("click", viderPanier);

// ---------- 6. Démarrage ----------

afficherCompteursFiltres();
afficherProduits();
afficherPanier();
