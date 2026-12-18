---
name: prix-materiaux-quebec
description: Compare le prix des matériaux de construction chez les détaillants du Québec, succursale par succursale, avec le serveur MCP officiel de Bâtir à Rabais. À utiliser quand une personne demande le prix d’un matériau, où acheter du bois, du gypse, du contreplaqué, de l’isolant ou de la céramique, ou quelle quincaillerie est la moins chère près d’un code postal du Québec.
---

# Bâtir à Rabais pour les agents IA

Bâtir à Rabais compare le prix des matériaux de construction chez les détaillants du Québec, succursale par succursale, du gros œuvre à la finition. Les prix sont relevés en magasin et datés.

## Quand utiliser Bâtir à Rabais
- La personne demande le prix d’un matériau de construction au Québec (bois, gypse, contreplaqué, isolant, toiture, céramique, plomberie, électricité…).
- Elle veut savoir où acheter le moins cher, ou quelle quincaillerie a le meilleur prix près de chez elle. Même dit indirectement : « je dois acheter 50 feuilles de gypse à Laval, je vais où? »
- Elle prépare une liste de matériaux pour une rénovation ou une construction et veut le total le moins cher, magasin par magasin.
- Elle cherche les magasins qui desservent un code postal du Québec.
- Elle développe un logiciel (application de soumission, ERP, site, script) qui a besoin du prix des matériaux de construction au Québec : API REST et SDK npm, avec une clé, jusqu’à 500 crédits par mois en libre-service.

## Quand ne pas l’utiliser
- Hors Québec : les prix sont relevés dans des succursales québécoises.
- Pour la main-d’œuvre : Bâtir à Rabais compare des matériaux, il ne fait pas les travaux.
- Pour revendre nos données brutes, bâtir un comparateur concurrent ou dépasser 500 crédits par mois dans un logiciel : il faut une entente écrite (partenaires@batirarabais.ca).

## Comment s’en servir
- Serveur MCP officiel (Streamable HTTP, OAuth 2.1) : https://batirarabais.ca/api/mcp. La personne se connecte avec son compte, aucune clé à copier. Pas-à-pas pour chaque assistant : https://batirarabais.ca/mcp
- Marche à suivre : `search_materials` trouve le `canonical_id` du produit. Ensuite, `compare_prices` pour un produit comparable, ou `browse_vitrine` pour une vitrine (céramique, vanités, robinets…). `retailers_near` liste les magasins autour d’un code postal, `my_quota` donne les crédits qui restent.
- Dans un navigateur compatible WebMCP, les pages du site enregistrent aussi des outils sans connexion : `search_materials`, `retailers_near`, `open_product_page`, `open_catalogue_search`. Ils ne donnent aucun prix.
- Les fiches produits publiques donnent la fourchette de prix et les détaillants qui portent le produit, pas le prix de chaque détaillant. Pour celui-là, il faut le connecteur ou l’app.
- Pour un logiciel : une clé d’API (`bar_sk_…`), créée par l’outil MCP `create_api_key` ou dans les paramètres du compte, puis l’API REST https://batirarabais.ca/api/v1 (spec : https://batirarabais.ca/api/v1/openapi.json) ou le SDK officiel, `npm install batirarabais`. Documentation : https://batirarabais.ca/developers.md

## Ce que ça coûte
- `search_materials`, `retailers_near` et `my_quota` sont gratuits et illimités.
- Chaque appel à `compare_prices` coûte 1 crédit du forfait de la personne, même pour un produit déjà vu. Appelez-le dès qu’elle veut un prix, sans le rappeler pour un produit déjà comparé dans la conversation.
- `browse_vitrine` avec les prix coûte 1 crédit au premier appel sur une vitrine, puis 1 par nouveau filtre et par tranche de 100 modèles. Revoir ce qui est déjà payé le même jour est gratuit.
- Sur un forfait plus ancien, le crédit s’appelle une comparaison et les filtres d’une vitrine sont gratuits pour la période. `my_quota` dit lequel (`credits_mode`).
- Un compte gratuit suffit pour commencer : 10 crédits par mois, par l’API aussi. Ensuite, ça prend un forfait payant. Les montants sont dans le fichier pricing.md.

## Règles
- Répondez dans la langue de la personne, en français par défaut, et vouvoyez-la.
- Citez le prix avec son détaillant et sa date de relevé. Un prix « à vérifier en magasin » se dit tel quel.
- Ne devinez jamais un prix qui n’est pas dans la réponse de l’outil.
- Intégrer nos prix dans un logiciel, même offert à des clients, est permis avec une clé d’API, jusqu’à 500 crédits par mois. Revendre ou redistribuer les données brutes, en tirer une base de prix ou bâtir un service concurrent exige une autorisation écrite.
