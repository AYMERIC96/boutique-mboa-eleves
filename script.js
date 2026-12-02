
// ============================================================
// BOUTIQUE MBOA - SCRIPT PRINCIPAL
// ============================================================

// 1. CATALOGUE DES PRODUITS

const produits = [
  { id: 1, nom: "Poivre blanc de Penja", categorie: "alimentation", prix: 2500, icone: "🌶️", couleur: "#fbe4d0" },
  { id: 2, nom: "Miel d'Oku", categorie: "alimentation", prix: 5000, icone: "🍯", couleur: "#fff0b8" },
  { id: 3, nom: "Café arabica de l'Ouest", categorie: "alimentation", prix: 3500, icone: "☕", couleur: "#ead8c8" },
  { id: 4, nom: "Chocolat noir de cacao", categorie: "alimentation", prix: 2000, icone: "🍫", couleur: "#e8d4cc" },
  { id: 5, nom: "Huile de palme rouge", categorie: "alimentation", prix: 1500, icone: "🌴", couleur: "#d9ecd6" },
  { id: 6, nom: "Sac en raphia", categorie: "artisanat", prix: 6500, icone: "👜", couleur: "#f2e4bf" },
  { id: 7, nom: "Tabouret bamoun sculpté", categorie: "artisanat", prix: 18000, icone: "🪑", couleur: "#e6d8c4" },
  { id: 8, nom: "Masque sculpté", categorie: "artisanat", prix: 12000, icone: "🎭", couleur: "#dde8d2" },
  { id: 9, nom: "Pagne Ankara (6 yards)", categorie: "artisanat", prix: 8000, icone: "🧵", couleur: "#cfe8e0" },
  { id: 10, nom: "Bracelet en perles", categorie: "artisanat", prix: 1500, icone: "📿", couleur: "#e2dcf4" },
  { id: 11, nom: "Beurre de karité", categorie: "beaute", prix: 2500, icone: "🧴", couleur: "#f4ecd8" },
  { id: 12, nom: "Savon noir", categorie: "beaute", prix: 1000, icone: "🧼", couleur: "#dce4ea" }
];

// 2. CATEGORIES

const nomsCategories = {
  alimentation: "Alimentation",
  artisanat: "Artisanat",
  beaute: "Beauté"
};

// 3. ETAT DE LA BOUTIQUE

let panier = [];
let categorieActive = "toutes";
let triActif = "defaut";

// 4. ELEMENTS HTML

const grilleProduits = document.getElementById("grille-produits");
const listePanier = document.getElementById("liste-panier");
const panierVide = document.getElementById("panier-vide");
const totalPanier = document.getElementById("total-panier");
const compteurPanier = document.getElementById("compteur-panier");
const boutonVider = document.getElementById("bouton-vider");
const zoneFiltres = document.getElementById("filtres");
const selectTri = document.getElementById("tri-prix");

// 5. FORMATER LES PRIX

function formaterPrix(montant) {
  return montant.toLocaleString("fr-FR") + " FCFA";
}

// 6. RECHERCHER UN PRODUIT

function trouverProduit(id) {
  return produits.find(function(produit) {
    return produit.id === Number(id);
  });
}

// 7. AFFICHER LES COMPTEURS DES CATEGORIES

function afficherCompteursFiltres() {
  zoneFiltres.querySelectorAll(".filtre").forEach(function(bouton) {
    const categorie = bouton.dataset.categorie;

    let nombre = produits.length;

    if (categorie !== "toutes") {
      nombre = produits.filter(function(produit) {
        return produit.categorie === categorie;
      }).length;
    }

    bouton.querySelector(".filtre__nombre").textContent = nombre;
  });
}

// 8. TRIER LES PRODUITS

function obtenirProduitsTries(liste) {
  const resultat = [...liste];

  if (triActif === "croissant") {
    resultat.sort(function(a, b) {
      return a.prix - b.prix;
    });
  }

  if (triActif === "decroissant") {
    resultat.sort(function(a, b) {
      return b.prix - a.prix;
    });
  }

  return resultat;
}

// 9. AFFICHER LES PRODUITS

function afficherProduits() {
  let liste = produits;

  if (categorieActive !== "toutes") {
    liste = produits.filter(function(produit) {
      return produit.categorie === categorieActive;
    });
  }

  liste = obtenirProduitsTries(liste);

  let html = "";

  liste.forEach(function(produit) {
    html += `
      <article class="carte">

        <div class="carte__visuel"
             aria-hidden="true"
             style="background: ${produit.couleur}">

          <span class="carte__icone">${produit.icone}</span>

        </div>

        <div class="carte__corps">

          <p class="carte__categorie">
            ${nomsCategories[produit.categorie]}
          </p>

          <h3 class="carte__nom">${produit.nom}</h3>

          <div class="carte__bas">

            <span class="carte__prix">
              ${formaterPrix(produit.prix)}
            </span>

            <button class="bouton bouton--ajout"
                    type="button"
                    data-id="${produit.id}">

              <span class="bouton__texte">Ajouter</span>

            </button>

          </div>

        </div>

      </article>
    `;
  });

  grilleProduits.innerHTML = html;
}

// 10. AJOUTER UN PRODUIT AU PANIER

function ajouterAuPanier(id) {
  const identifiant = Number(id);

  if (!trouverProduit(identifiant)) return;

  const ligne = panier.find(function(l) {
    return l.id === identifiant;
  });

  if (ligne) {
    ligne.quantite++;
  } else {
    panier.push({
      id: identifiant,
      quantite: 1
    });
  }

  afficherPanier();
}

// 11. MODIFIER LA QUANTITE

function modifierQuantite(id, variation) {
  const ligne = panier.find(function(l) {
    return l.id === Number(id);
  });

  if (!ligne) return;

  ligne.quantite += variation;

  if (ligne.quantite <= 0) {
    retirerDuPanier(id);
    return;
  }

  afficherPanier();
}

// 12. RETIRER UN PRODUIT

function retirerDuPanier(id) {
  panier = panier.filter(function(l) {
    return l.id !== Number(id);
  });

  afficherPanier();
}

// 13. VIDER LE PANIER

function viderPanier() {
  panier = [];
  afficherPanier();
}

// 14. CALCULER LE TOTAL

function calculerTotal() {
  let total = 0;

  panier.forEach(function(ligne) {
    const produit = trouverProduit(ligne.id);

    if (produit) {
      total += produit.prix * ligne.quantite;
    }
  });

  return total;
}

// 15. COMPTER LES ARTICLES

function compterArticles() {
  return panier.reduce(function(total, ligne) {
    return total + ligne.quantite;
  }, 0);
}

// 16. AFFICHER LE PANIER

function afficherPanier() {
  let html = "";

  panier.forEach(function(ligne) {
    const produit = trouverProduit(ligne.id);

    if (!produit) return;

    html += `
      <li class="ligne">

        <div class="ligne__vignette"
             style="background: ${produit.couleur}"
             aria-hidden="true">

          ${produit.icone}

        </div>

        <div class="ligne__infos">

          <p class="ligne__nom">${produit.nom}</p>

          <p class="ligne__detail">
            ${formaterPrix(produit.prix)}
          </p>

          <div class="quantite">

            <button type="button"
                    class="quantite__bouton"
                    data-action="diminuer"
                    data-id="${produit.id}"
                    aria-label="Diminuer la quantité">
              −
            </button>

            <span class="quantite__nombre">
              ${ligne.quantite}
            </span>

            <button type="button"
                    class="quantite__bouton"
                    data-action="augmenter"
                    data-id="${produit.id}"
                    aria-label="Augmenter la quantité">
              +
            </button>

          </div>

        </div>

        <div class="ligne__droite">

          <span class="ligne__total">
            ${formaterPrix(produit.prix * ligne.quantite)}
          </span>

          <button class="lien"
                  type="button"
                  data-retirer="${produit.id}">
            Retirer
          </button>

        </div>

      </li>
    `;
  });

  listePanier.innerHTML = html;

  panierVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;

  totalPanier.textContent = formaterPrix(calculerTotal());

  compteurPanier.textContent = compterArticles();
}

// 17. ANIMATION DU COMPTEUR

function animerCompteur() {
  compteurPanier.classList.remove("entete__compteur--saut");

  void compteurPanier.offsetWidth;

  compteurPanier.classList.add("entete__compteur--saut");
}

// 18. CONFIRMATION D'AJOUT

function confirmerAjout(bouton) {
  const texte = bouton.querySelector(".bouton__texte");

  if (!texte) return;

  bouton.classList.add("bouton--ajoute");
  texte.textContent = "Ajouté";

  setTimeout(function() {
    bouton.classList.remove("bouton--ajoute");
    texte.textContent = "Ajouter";
  }, 1000);
}

// 19. FILTRER LES CATEGORIES

zoneFiltres.addEventListener("click", function(evenement) {
  const bouton = evenement.target.closest("[data-categorie]");

  if (!bouton) return;

  categorieActive = bouton.dataset.categorie;

  zoneFiltres.querySelectorAll(".filtre").forEach(function(b) {
    const actif = b === bouton;

    b.classList.toggle("filtre--actif", actif);
    b.setAttribute("aria-pressed", String(actif));
  });

  afficherProduits();
});

// 20. AJOUTER AU PANIER

grilleProduits.addEventListener("click", function(evenement) {
  const bouton = evenement.target.closest("[data-id]");

  if (!bouton) return;

  ajouterAuPanier(bouton.dataset.id);

  animerCompteur();

  confirmerAjout(bouton);
});

// 21. MODIFIER LES QUANTITES ET RETIRER

listePanier.addEventListener("click", function(evenement) {

  const boutonQuantite = evenement.target.closest("[data-action]");

  if (boutonQuantite) {
    const id = boutonQuantite.dataset.id;

    const variation =
      boutonQuantite.dataset.action === "augmenter" ? 1 : -1;

    modifierQuantite(id, variation);

    return;
  }

  const boutonRetirer = evenement.target.closest("[data-retirer]");

  if (boutonRetirer) {
    retirerDuPanier(boutonRetirer.dataset.retirer);
  }
});

// 22. VIDER LE PANIER

boutonVider.addEventListener("click", viderPanier);

// 23. TRIER PAR PRIX

selectTri.addEventListener("change", function() {
  triActif = selectTri.value;

  afficherProduits();
});

// 24. DEMARRAGE DE LA BOUTIQUE

afficherCompteursFiltres();

afficherProduits();

afficherPanier();
