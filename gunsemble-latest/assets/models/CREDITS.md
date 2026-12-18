# 3D model files and their credits

These files are drawn by the app in place of its own procedural shapes for one product each (see
`src/real_glb.js`, table `GSX_GLB`). The app shows each model's credit line on screen while the model is in view.

## eotech-exps3.glb (product `op-exps3`, EOTech EXPS3)

- Title: "( FREE ) EOTECH HWS EXPS3™ Holographic Sight"
- Author: NIXO (nixo_design on Sketchfab)
- Source: https://sketchfab.com/3d-models/free-eotech-hws-exps3tm-holographic-sight-9067cce773a84154ae7dcd4e09430df5
- Licence: Creative Commons Attribution 4.0 (CC BY 4.0), https://creativecommons.org/licenses/by/4.0/
- Changes made for Gunsemble: converted from the USDZ download to GLB; turned, scaled (1.619 mm per model unit, to
  EOTech's published 3.8 x 2.3 x 2.9 in) and moved into the app's part frame (rail top at y = 0); meshes merged by
  material; materials replaced by the app's own (black hard-coat, steel, rubber, glass, reticle red); the logo, dial and
  label maps laid onto the hard-coat colour; the scratched-steel and rust maps dropped.
- Made with: `tools/usd2glb_fit.py exps3 eo_final.usdc <texture dir> eotech-exps3.glb` (USD 0.26 `usd-core`, numpy,
  Pillow), from `source/eo final.usdz` in the download.

EOTech and EXPS3 are trademarks of their owner; the model is an illustration of the product, not a maker's file.
