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

// Codes promo acceptés : code -> pourcentage de réduction
const codesPromo = {
  MBOA10: 10
};

const nomsCategories = {
  alimentation: "Alimentation",
  artisanat: "Artisanat",
  beaute: "Beauté"
};

// ---------- 2. L'état de la boutique ----------

const CLE_PANIER = "boutique-mboa-panier"; // nom de la sauvegarde dans le navigateur

// Relit le panier sauvegardé dans le navigateur (ou renvoie un panier vide)
function chargerPanier() {
  try {
    const sauvegarde = JSON.parse(localStorage.getItem(CLE_PANIER));
    if (!Array.isArray(sauvegarde)) {
      return [];
    }
    // On ne garde que les lignes valides, au cas où le catalogue aurait changé
    return sauvegarde.filter(function (ligne) {
      return trouverProduit(ligne.id) && ligne.quantite > 0;
    });
  } catch (erreur) {
    return []; // sauvegarde illisible ou localStorage indisponible
  }
}

// Enregistre le panier dans le navigateur
function sauvegarderPanier() {
  try {
    localStorage.setItem(CLE_PANIER, JSON.stringify(panier));
  } catch (erreur) {
    // localStorage indisponible (navigation privée) : le panier marche quand même
  }
}

let panier = chargerPanier();  // chaque ligne : { id: 1, quantite: 2 }
let categorieActive = "toutes"; // le filtre choisi
let triActif = "defaut";        // le tri choisi
let codePromoActif = null;      // le code promo appliqué (ou null)

// ---------- 3. Les éléments de la page ----------

const grilleProduits = document.getElementById("grille-produits");
const listePanier = document.getElementById("liste-panier");
const panierVide = document.getElementById("panier-vide");
const totalPanier = document.getElementById("total-panier");
const compteurPanier = document.getElementById("compteur-panier");
const boutonVider = document.getElementById("bouton-vider");
const zoneFiltres = document.getElementById("filtres");
const choixTri = document.getElementById("tri-produits");
const formulairePromo = document.getElementById("formulaire-promo");
const champPromo = document.getElementById("champ-promo");
const messagePromo = document.getElementById("message-promo");
const ligneRemise = document.getElementById("ligne-remise");
const libelleRemise = document.getElementById("libelle-remise");
const montantRemise = document.getElementById("montant-remise");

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

  // Tri par prix : on travaille sur une copie pour ne pas changer l'ordre d'origine
  if (triActif === "prix-croissant") {
    liste = liste.slice().sort(function (a, b) {
      return a.prix - b.prix;
    });
  } else if (triActif === "prix-decroissant") {
    liste = liste.slice().sort(function (a, b) {
      return b.prix - a.prix;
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
    return l.id !== id; // on garde tous les produits sauf celui à retirer
  });

  afficherPanier();
}

// Vide tout le panier
function viderPanier() {
  panier = [];
  afficherPanier(); // redessine le panier pour que l'écran suive les données
}

// Calcule le total à payer
function calculerTotal() {
  let total = 0;

  panier.forEach(function (ligne) {
    const produit = trouverProduit(ligne.id);
    total = total + produit.prix * ligne.quantite; // on additionne chaque ligne
  });

  return total;
}

// Calcule la remise du code promo (arrondie au franc près)
function calculerRemise(sousTotal) {
  if (!codePromoActif) {
    return 0;
  }
  return Math.round(sousTotal * codesPromo[codePromoActif] / 100);
}

// Vérifie le code saisi et l'applique s'il existe
function appliquerCodePromo(saisie) {
  const code = saisie.trim().toUpperCase();

  messagePromo.classList.remove("promo__message--succes", "promo__message--erreur");

  if (code === "") {
    messagePromo.textContent = "Saisissez un code promo.";
    messagePromo.classList.add("promo__message--erreur");
  } else if (codesPromo[code]) {
    codePromoActif = code;
    messagePromo.textContent = "Code " + code + " appliqué : -" + codesPromo[code] + " %.";
    messagePromo.classList.add("promo__message--succes");
  } else {
    codePromoActif = null;
    messagePromo.textContent = "Ce code promo n'existe pas.";
    messagePromo.classList.add("promo__message--erreur");
  }

  afficherPanier();
}

// Compte le nombre d'articles dans le panier
function compterArticles() {
  let nombre = 0;

  panier.forEach(function (ligne) {
    nombre = nombre + ligne.quantite; // on compte les articles, pas les lignes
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
  // Total avec la remise éventuelle du code promo
  const sousTotal = calculerTotal();
  const remise = calculerRemise(sousTotal);
  ligneRemise.hidden = remise === 0;
  if (codePromoActif) {
    libelleRemise.textContent = "Remise " + codePromoActif + " (-" + codesPromo[codePromoActif] + " %)";
  }
  montantRemise.textContent = "-" + formaterPrix(remise);
  totalPanier.textContent = formaterPrix(sousTotal - remise);
  compteurPanier.textContent = compterArticles();
  sauvegarderPanier(); // chaque changement du panier est sauvegardé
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

// Changement du tri par prix
choixTri.addEventListener("change", function () {
  triActif = choixTri.value;
  afficherProduits();
});

// Clic sur « Ajouter »
grilleProduits.addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest("[data-id]");
  if (!bouton) {
    return;
  }

  ajouterAuPanier(Number(bouton.dataset.id)); // data-id est un texte : on le convertit en nombre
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

// Envoi du formulaire de code promo
formulairePromo.addEventListener("submit", function (evenement) {
  evenement.preventDefault(); // empêche le rechargement de la page
  appliquerCodePromo(champPromo.value);
});

// Clic sur « Vider le panier »
boutonVider.addEventListener("click", viderPanier);

// ---------- 6. Démarrage ----------

afficherCompteursFiltres();
afficherProduits();
afficherPanier();
