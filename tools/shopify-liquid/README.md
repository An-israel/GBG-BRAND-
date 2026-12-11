# Header menu check with Shopify's own Liquid engine

The offline preview (`tools/preview`) uses liquidjs, which can hide differences from Shopify.
This renders `sections/header.liquid` + `snippets/nav-tree.liquid` with the open-source Ruby
`liquid` gem (the engine Shopify is built on) in four store situations, including one where looping
over the store's collections raises an error.

```bash
gem install liquid
ruby tools/shopify-liquid/header_menu.rb
```

Expected (v1.4.0: the five categories side by side, no drop-down – the same in every store situation, because a
category that isn't created yet still shows, as a search for its name):
```
TOP MENU: ["Fashion Clearance", "Jewellery", "Bags & Accessories", "Perfumes", "Christmas Gifts", "Visit Us"]
```
