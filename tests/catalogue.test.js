const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const test = require("node:test");
const vm = require("node:vm");

const racine = path.join(__dirname, "..");
const html = fs.readFileSync(path.join(racine, "index.html"), "utf8");
const script = fs.readFileSync(path.join(racine, "script.js"), "utf8");

test("index.html référence les fichiers CSS et JavaScript existants", function () {
  assert.match(html, /href="style\.css"/);
  assert.match(html, /src="script\.js"/);
  assert.ok(fs.existsSync(path.join(racine, "style.css")));
  assert.ok(fs.existsSync(path.join(racine, "script.js")));
});

test("le catalogue affiche les produits dès le démarrage du script", function () {
  const categories = ["toutes", "alimentation", "artisanat", "beaute"].map(function (categorie) {
    const compteur = { textContent: "" };

    return {
      dataset: { categorie: categorie },
      classList: { toggle: function () {} },
      setAttribute: function () {},
      querySelector: function () {
        return compteur;
      }
    };
  });

  class Element {
    constructor(id) {
      this.id = id;
      this.value = id === "tri-prix" ? "defaut" : "";
      this.innerHTML = "";
      this.textContent = "";
      this.hidden = false;
      this.disabled = false;
      this.classList = { add: function () {}, remove: function () {} };
    }

    addEventListener() {}

    querySelectorAll() {
      return this.id === "filtres" ? categories : [];
    }

    querySelector() {
      return { textContent: "" };
    }
  }

  const ids = [
    "grille-produits",
    "liste-panier",
    "panier-vide",
    "total-panier",
    "compteur-panier",
    "bouton-vider",
    "bouton-mode",
    "libelle-mode",
    "filtres",
    "recherche-produits",
    "tri-prix"
  ];
  const elements = new Map(ids.map(function (id) {
    return [id, new Element(id)];
  }));
  const document = {
    getElementById: function (id) {
      return elements.get(id);
    }
  };

  vm.runInNewContext(script, { document: document, setTimeout: setTimeout });

  const cartes = elements.get("grille-produits").innerHTML.match(/<article class="carte">/g) || [];
  assert.equal(cartes.length, 12);
});
