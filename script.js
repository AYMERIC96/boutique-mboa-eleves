// ============================================================
// Boutique Mboa : script principal complet
// ============================================================

// ---------- 1. Données produits & codes promo ----------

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
  { id: 11, nom: "Beurre de karité",        categorie: "beauté",       prix: 2500,  icone: "🧴", couleur: "#f4ecd8" },
  { id: 12, nom: "Savon noir",              categorie: "beauté",       prix: 1000,  icone: "🧼", couleur: "#dce4ea" }
];

const nomsCategories = {
  alimentation: "Alimentation",
  artisanat: "Artisanat",
  "beauté": "Beauté"
};

// Codes promo supportés : pourcentage ("pourcent") ou montant fixe en FCFA ("fixe")
const codesPromo = {
  MBOA10:   { type: "pourcent", valeur: 10,   description: "-10 %" },
  MBOA2000: { type: "fixe",     valeur: 2000, description: "-2 000 FCFA" }
};

const CLES_STORAGE = {
  panier: "boutique_mboa_panier_v1",
  favoris: "boutique_mboa_favoris_v1",
  theme: "boutique_mboa_theme_v1",
  promo: "boutique_mboa_promo_v1"
};

// ---------- 2. État de l'application ----------

let panier = chargerPanier();
let favoris = chargerFavoris();
let codePromoActif = chargerPromo();
let categorieActive = "toutes";
let rechercheTexte = "";
let triPrix = "defaut";
let commandeOuverte = false;

// ---------- 3. Références DOM ----------

const grilleProduits = document.getElementById("grille-produits");
const listePanier = document.getElementById("liste-panier");
const panierVide = document.getElementById("panier-vide");
const sousTotalPanier = document.getElementById("sous-total-panier");
const ligneRemise = document.getElementById("ligne-remise");
const codeAppliqueLabel = document.getElementById("code-applique-label");
const montantRemise = document.getElementById("montant-remise");
const totalPanier = document.getElementById("total-panier");
const compteurPanier = document.getElementById("compteur-panier");
const compteurFavoris = document.getElementById("compteur-favoris");
const boutonVider = document.getElementById("bouton-vider");
const boutonOuvrirCommande = document.getElementById("bouton-ouvrir-commande");
const zoneFiltres = document.getElementById("filtres");
const inputRecherche = document.getElementById("recherche-produit");
const selectTri = document.getElementById("tri-prix");
const boutonTheme = document.getElementById("bouton-theme");
const boutonHaut = document.getElementById("bouton-haut");

const inputPromo = document.getElementById("input-promo");
const boutonPromo = document.getElementById("bouton-promo");
const messagePromo = document.getElementById("message-promo");

const formulaireCommande = document.getElementById("formulaire-commande");
const confirmationCommande = document.getElementById("confirmation-commande");

// ---------- 4. Persistance localStorage ----------

function lireStorageJSON(cle, fallback) {
  try {
    const brut = localStorage.getItem(cle);
    if (!brut) return fallback;
    return JSON.parse(brut);
  } catch (e) {
    return fallback;
  }
}

function ecrireStorageJSON(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
  } catch (e) {
    // Ignore si quota dépassé ou stockage indisponible
  }
}

function chargerPanier() {
  const donnees = lireStorageJSON(CLES_STORAGE.panier, []);
  if (!Array.isArray(donnees)) return [];

  return donnees
    .filter(function (ligne) {
      return ligne && !Number.isNaN(Number(ligne.id)) && Number(ligne.quantite) > 0;
    })
    .map(function (ligne) {
      return {
        id: Number(ligne.id),
        quantite: Math.floor(Number(ligne.quantite))
      };
    });
}

function sauvegarderPanier() {
  ecrireStorageJSON(CLES_STORAGE.panier, panier);
}

function chargerFavoris() {
  const donnees = lireStorageJSON(CLES_STORAGE.favoris, []);
  if (!Array.isArray(donnees)) return [];
  return donnees
    .map(function (id) { return Number(id); })
    .filter(function (id) { return !Number.isNaN(id); });
}

function sauvegarderFavoris() {
  ecrireStorageJSON(CLES_STORAGE.favoris, favoris);
}

function chargerPromo() {
  const brut = lireStorageJSON(CLES_STORAGE.promo, null);
  if (typeof brut === "string" && codesPromo[brut]) {
    return brut;
  }
  return null;
}

function sauvegarderPromo() {
  ecrireStorageJSON(CLES_STORAGE.promo, codePromoActif);
}

// ---------- 5. Utilitaires ----------

function formaterPrix(montant) {
  return Math.max(0, Math.round(montant)).toLocaleString("fr-FR") + " FCFA";
}

function trouverProduit(id) {
  const idNormalise = Number(id);
  return produits.find(function (produit) {
    return produit.id === idNormalise;
  });
}

function normaliserTexte(texte) {
  return String(texte || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

function estFavori(id) {
  return favoris.includes(Number(id));
}

// ---------- 6. Mode sombre & Retour en haut ----------

function appliquerTheme(estSombre) {
  document.body.classList.toggle("mode-sombre", estSombre);
  boutonTheme.setAttribute("aria-pressed", String(estSombre));
  boutonTheme.textContent = estSombre ? "Mode clair" : "Mode sombre";
  try {
    localStorage.setItem(CLES_STORAGE.theme, estSombre ? "sombre" : "clair");
  } catch (e) {}
}

function initialiserTheme() {
  let themeEnregistre = null;
  try {
    themeEnregistre = localStorage.getItem(CLES_STORAGE.theme);
  } catch (e) {}

  if (themeEnregistre === "sombre") {
    appliquerTheme(true);
  } else if (themeEnregistre === "clair") {
    appliquerTheme(false);
  } else {
    const prefereSombre = window.matchMedia && window.matchMedia("(prefers-color-scheme: dark)").matches;
    appliquerTheme(prefereSombre);
  }
}

function gererVisibiliteBoutonHaut() {
  boutonHaut.hidden = window.scrollY < 320;
}

// ---------- 7. Favoris, Recherche, Filtres & Tri ----------

function basculerFavori(id) {
  const idNormalise = Number(id);
  if (Number.isNaN(idNormalise) || !trouverProduit(idNormalise)) return;

  if (estFavori(idNormalise)) {
    favoris = favoris.filter(function (favId) {
      return favId !== idNormalise;
    });
  } else {
    favoris.push(idNormalise);
  }

  sauvegarderFavoris();
  afficherCompteursFiltres();
  afficherProduits();
}

function obtenirProduitsFiltresEtTries() {
  const terme = normaliserTexte(rechercheTexte);

  let resultat = produits.filter(function (produit) {
    const correspondCategorie =
      categorieActive === "toutes" ||
      (categorieActive === "favoris" && estFavori(produit.id)) ||
      produit.categorie === categorieActive;

    if (!correspondCategorie) return false;

    if (!terme) return true;

    const nomNormalise = normaliserTexte(produit.nom);
    const catNormalisee = normaliserTexte(nomsCategories[produit.categorie] || produit.categorie);
    return nomNormalise.includes(terme) || catNormalisee.includes(terme);
  });

  if (triPrix === "prix-croissant") {
    resultat = resultat.slice().sort(function (a, b) {
      return a.prix - b.prix;
    });
  } else if (triPrix === "prix-decroissant") {
    resultat = resultat.slice().sort(function (a, b) {
      return b.prix - a.prix;
    });
  }

  return resultat;
}

function afficherCompteursFiltres() {
  zoneFiltres.querySelectorAll(".filtre").forEach(function (bouton) {
    const categorie = bouton.dataset.categorie;
    const badge = bouton.querySelector(".filtre__nombre");
    if (!badge) return;

    if (categorie === "toutes") {
      badge.textContent = produits.length;
    } else if (categorie === "favoris") {
      badge.textContent = favoris.length;
    } else {
      badge.textContent = produits.filter(function (p) {
        return p.categorie === categorie;
      }).length;
    }
  });
}

function afficherProduits() {
  const liste = obtenirProduitsFiltresEtTries();

  if (liste.length === 0) {
    grilleProduits.innerHTML = `
      <div class="etat-vide-catalogue">
        <p>Aucun produit ne correspond à votre sélection.</p>
      </div>`;
    return;
  }

  let html = "";
  liste.forEach(function (produit) {
    const actifFav = estFavori(produit.id);
    html += `
      <article class="carte">
        <div class="carte__visuel" aria-hidden="true" style="background: ${produit.couleur}">
          <span class="carte__icone">${produit.icone}</span>
          <button
            class="bouton-favori ${actifFav ? "bouton-favori--actif" : ""}"
            type="button"
            data-favori="${produit.id}"
            aria-pressed="${actifFav}"
            aria-label="${actifFav ? "Retirer " + produit.nom + " des favoris" : "Ajouter " + produit.nom + " aux favoris"}"
            title="${actifFav ? "Retiré des favoris / Favori" : "Ajouter aux favoris"}"
          >${actifFav ? "♥" : "♡"}</button>
        </div>
        <div class="carte__corps">
          <p class="carte__categorie">${nomsCategories[produit.categorie] ?? produit.categorie}</p>
          <h3 class="carte__nom">${produit.nom}</h3>
          <div class="carte__bas">
            <span class="carte__prix">${formaterPrix(produit.prix)}</span>
            <button class="bouton bouton--ajout" type="button" data-id="${produit.id}">
              <span class="bouton__texte">Ajouter</span>
            </button>
          </div>
        </div>
      </article>`;
  });

  grilleProduits.innerHTML = html;
}

// ---------- 8. Panier, quantités & code promo ----------

function ajouterAuPanier(id) {
  const idNormalise = Number(id);
  if (Number.isNaN(idNormalise) || !trouverProduit(idNormalise)) return;

  const ligne = panier.find(function (l) {
    return Number(l.id) === idNormalise;
  });

  if (ligne) {
    ligne.quantite += 1;
  } else {
    panier.push({ id: idNormalise, quantite: 1 });
  }

  confirmationCommande.hidden = true;
  sauvegarderPanier();
  afficherPanier();
}

function modifierQuantite(id, delta) {
  const idNormalise = Number(id);
  if (Number.isNaN(idNormalise)) return;

  const ligne = panier.find(function (l) {
    return Number(l.id) === idNormalise;
  });
  if (!ligne) return;

  const nouvelleQuantite = ligne.quantite + delta;
  if (nouvelleQuantite <= 0) {
    panier = panier.filter(function (l) {
      return Number(l.id) !== idNormalise;
    });
  } else {
    ligne.quantite = nouvelleQuantite;
  }

  sauvegarderPanier();
  afficherPanier();
}

function retirerDuPanier(id) {
  const idNormalise = Number(id);
  if (Number.isNaN(idNormalise)) return;

  panier = panier.filter(function (l) {
    return Number(l.id) !== idNormalise;
  });

  sauvegarderPanier();
  afficherPanier();
}

function viderPanier() {
  panier = [];
  commandeOuverte = false;
  formulaireCommande.hidden = true;
  sauvegarderPanier();
  afficherPanier();
}

function calculerSousTotal() {
  let sousTotal = 0;
  panier.forEach(function (ligne) {
    const produit = trouverProduit(ligne.id);
    if (produit) {
      sousTotal += produit.prix * ligne.quantite;
    }
  });
  return sousTotal;
}

function calculerRemise(sousTotal) {
  if (sousTotal <= 0 || !codePromoActif || !codesPromo[codePromoActif]) {
    return 0;
  }

  const regle = codesPromo[codePromoActif];
  if (regle.type === "pourcent") {
    return Math.round((sousTotal * regle.valeur) / 100);
  }
  if (regle.type === "fixe") {
    return Math.min(sousTotal, regle.valeur);
  }
  return 0;
}

function calculerTotal() {
  const sousTotal = calculerSousTotal();
  const remise = calculerRemise(sousTotal);
  return Math.max(0, sousTotal - remise);
}

function compterArticles() {
  let nombre = 0;
  panier.forEach(function (ligne) {
    nombre += ligne.quantite;
  });
  return nombre;
}

function appliquerCodePromo() {
  const saisie = inputPromo.value.trim().toUpperCase();

  if (!saisie) {
    codePromoActif = null;
    sauvegarderPromo();
    messagePromo.textContent = "Code promo retiré.";
    messagePromo.className = "message-promo";
    afficherPanier();
    return;
  }

  if (!codesPromo[saisie]) {
    messagePromo.textContent = "Code invalide. Essayez MBOA10 ou MBOA2000.";
    messagePromo.className = "message-promo message-promo--erreur";
    return;
  }

  codePromoActif = saisie;
  sauvegarderPromo();
  messagePromo.textContent = `Code ${saisie} appliqué (${codesPromo[saisie].description}).`;
  messagePromo.className = "message-promo message-promo--succes";
  afficherPanier();
}

function afficherPanier() {
  let html = "";

  panier.forEach(function (ligne) {
    const produit = trouverProduit(ligne.id);
    if (!produit) return;

    html += `
      <li class="ligne">
        <div class="ligne__vignette" aria-hidden="true" style="background: ${produit.couleur}">${produit.icone}</div>
        <div class="ligne__infos">
          <p class="ligne__nom">${produit.nom}</p>
          <p class="ligne__detail">${ligne.quantite} × ${formaterPrix(produit.prix)}</p>
          <div class="ligne__quantite">
            <button class="bouton-qte" type="button" data-action="moins" data-id="${produit.id}" aria-label="Diminuer la quantité de ${produit.nom}">−</button>
            <span class="ligne__qte-valeur">${ligne.quantite}</span>
            <button class="bouton-qte" type="button" data-action="plus" data-id="${produit.id}" aria-label="Augmenter la quantité de ${produit.nom}">+</button>
          </div>
        </div>
        <div class="ligne__droite">
          <span class="ligne__total">${formaterPrix(produit.prix * ligne.quantite)}</span>
          <button class="lien" type="button" data-retirer="${produit.id}">Retirer</button>
        </div>
      </li>`;
  });

  const sousTotal = calculerSousTotal();
  const remise = calculerRemise(sousTotal);
  const total = Math.max(0, sousTotal - remise);

  listePanier.innerHTML = html;
  panierVide.hidden = panier.length > 0;
  boutonVider.disabled = panier.length === 0;
  boutonOuvrirCommande.disabled = panier.length === 0;

  if (panier.length === 0) {
    commandeOuverte = false;
    formulaireCommande.hidden = true;
  }

  sousTotalPanier.textContent = formaterPrix(sousTotal);

  if (remise > 0 && codePromoActif) {
    ligneRemise.hidden = false;
    codeAppliqueLabel.textContent = codePromoActif;
    montantRemise.textContent = "-" + formaterPrix(remise);
  } else {
    ligneRemise.hidden = true;
    codeAppliqueLabel.textContent = "";
    montantRemise.textContent = "-0 FCFA";
  }

  if (codePromoActif && codesPromo[codePromoActif] && !inputPromo.value) {
    inputPromo.value = codePromoActif;
    messagePromo.textContent = `Code ${codePromoActif} actif (${codesPromo[codePromoActif].description}).`;
    messagePromo.className = "message-promo message-promo--succes";
  }

  totalPanier.textContent = formaterPrix(total);
  compteurPanier.textContent = compterArticles();
}

function animerCompteur() {
  compteurPanier.classList.remove("entete__compteur--saut");
  void compteurPanier.offsetWidth;
  compteurPanier.classList.add("entete__compteur--saut");
}

function confirmerAjout(bouton) {
  const texte = bouton.querySelector(".bouton__texte");
  if (!texte) return;

  bouton.classList.add("bouton--ajoute");
  texte.textContent = "Ajouté";

  setTimeout(function () {
    bouton.classList.remove("bouton--ajoute");
    texte.textContent = "Ajouter";
  }, 1000);
}

// ---------- 9. Formulaire de commande & validation ----------

function reinitialiserErreursCommande() {
  document.querySelectorAll(".erreur-champ").forEach(function (el) {
    el.textContent = "";
  });
  formulaireCommande.querySelectorAll(".invalide").forEach(function (el) {
    el.classList.remove("invalide");
  });
}

function marquerErreurChamp(champ, idErreur, message) {
  champ.classList.add("invalide");
  const spanErreur = document.getElementById(idErreur);
  if (spanErreur) spanErreur.textContent = message;
}

function validerCommande(e) {
  e.preventDefault();
  reinitialiserErreursCommande();

  if (panier.length === 0) {
    confirmationCommande.hidden = false;
    confirmationCommande.className = "confirmation-commande confirmation-commande--erreur";
    confirmationCommande.textContent = "Votre panier est vide.";
    return;
  }

  const champNom = document.getElementById("cmd-nom");
  const champTel = document.getElementById("cmd-telephone");
  const champAdresse = document.getElementById("cmd-adresse");
  const champPaiement = document.getElementById("cmd-paiement");

  const nom = champNom.value.trim();
  const telPropre = champTel.value.replace(/[^\d+]/g, "");
  const chiffresTel = telPropre.replace(/\D/g, "");
  const adresse = champAdresse.value.trim();
  const paiement = champPaiement.value;

  let valide = true;

  if (nom.length < 2) {
    marquerErreurChamp(champNom, "err-nom", "Veuillez saisir votre nom complet (au moins 2 caractères).");
    valide = false;
  }

  if (chiffresTel.length < 8) {
    marquerErreurChamp(champTel, "err-telephone", "Veuillez saisir un numéro de téléphone valide (au moins 8 chiffres).");
    valide = false;
  }

  if (adresse.length < 4) {
    marquerErreurChamp(champAdresse, "err-adresse", "Veuillez préciser la ville et le quartier de livraison.");
    valide = false;
  }

  if (!paiement) {
    marquerErreurChamp(champPaiement, "err-paiement", "Veuillez sélectionner un mode de paiement.");
    valide = false;
  }

  if (!valide) return;

  const numeroCommande = "MBOA-" + Date.now().toString().slice(-6);
  const montantFinal = calculerTotal();
  const nbArticles = compterArticles();

  confirmationCommande.hidden = false;
  confirmationCommande.className = "confirmation-commande";
  confirmationCommande.innerHTML = `
    <strong>Commande confirmée (${numeroCommande})</strong>
    <p>Merci <strong>${nom}</strong>. Votre commande de <strong>${nbArticles} article(s)</strong> d'un montant de <strong>${formaterPrix(montantFinal)}</strong> sera livrée à <strong>${adresse}</strong> (${paiement}).</p>
  `;

  panier = [];
  codePromoActif = null;
  inputPromo.value = "";
  messagePromo.textContent = "";
  commandeOuverte = false;
  formulaireCommande.reset();
  formulaireCommande.hidden = true;

  sauvegarderPanier();
  sauvegarderPromo();
  afficherPanier();
}

// ---------- 10. Événements ----------

boutonTheme.addEventListener("click", function () {
  const estActuellementSombre = document.body.classList.contains("mode-sombre");
  appliquerTheme(!estActuellementSombre);
});

window.addEventListener("scroll", gererVisibiliteBoutonHaut, { passive: true });

boutonHaut.addEventListener("click", function () {
  window.scrollTo({ top: 0, behavior: "smooth" });
});

inputRecherche.addEventListener("input", function (e) {
  rechercheTexte = e.target.value;
  afficherProduits();
});

selectTri.addEventListener("change", function (e) {
  triPrix = e.target.value;
  afficherProduits();
});

zoneFiltres.addEventListener("click", function (evenement) {
  const bouton = evenement.target.closest("[data-categorie]");
  if (!bouton) return;

  categorieActive = bouton.dataset.categorie;

  zoneFiltres.querySelectorAll(".filtre").forEach(function (b) {
    const estSelectionne = b === bouton;
    b.classList.toggle("filtre--actif", estSelectionne);
    b.setAttribute("aria-pressed", String(estSelectionne));
  });

  afficherProduits();
});

grilleProduits.addEventListener("click", function (evenement) {
  const boutonFav = evenement.target.closest("[data-favori]");
  if (boutonFav) {
    basculerFavori(boutonFav.dataset.favori);
    return;
  }

  const boutonAjout = evenement.target.closest("[data-id]");
  if (boutonAjout) {
    ajouterAuPanier(boutonAjout.dataset.id);
    animerCompteur();
    confirmerAjout(boutonAjout);
  }
});

listePanier.addEventListener("click", function (evenement) {
  const boutonQte = evenement.target.closest("[data-action]");
  if (boutonQte) {
    const delta = boutonQte.dataset.action === "plus" ? 1 : -1;
    modifierQuantite(boutonQte.dataset.id, delta);
    return;
  }

  const boutonRetirer = evenement.target.closest("[data-retirer]");
  if (boutonRetirer) {
    retirerDuPanier(boutonRetirer.dataset.retirer);
  }
});

boutonPromo.addEventListener("click", appliquerCodePromo);
inputPromo.addEventListener("keydown", function (e) {
  if (e.key === "Enter") {
    e.preventDefault();
    appliquerCodePromo();
  }
});

boutonOuvrirCommande.addEventListener("click", function () {
  if (panier.length === 0) return;
  commandeOuverte = !commandeOuverte;
  formulaireCommande.hidden = !commandeOuverte;
  if (commandeOuverte) {
    confirmationCommande.hidden = true;
    document.getElementById("cmd-nom").focus();
  }
});

formulaireCommande.addEventListener("submit", validerCommande);
boutonVider.addEventListener("click", viderPanier);

// ---------- 11. Démarrage ----------

initialiserTheme();
gererVisibiliteBoutonHaut();
afficherCompteursFiltres();
afficherProduits();
afficherPanier();