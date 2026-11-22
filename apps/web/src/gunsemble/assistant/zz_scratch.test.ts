import { it } from "vitest";
import { firearms, catalogItems } from "../catalog";
import { searchTokens, makers } from "../catalog/search";
import { PLATFORM_ORDER } from "../platforms";
it("explore", async () => {
  for (const q of [".45 ACP","9mm Luger","Heckler & Koch","$300 under", "an optic for my Glock?", "5.56x45mm NATO", "12 gauge", ".357 Magnum", "ar-15", "what's the difference", "Smith & Wesson", "16\" barrel"]) console.log(q, JSON.stringify(searchTokens(q)));
  console.log(makers().map(m=>m.brand).join(", "));
  console.log(PLATFORM_ORDER.join(","));
  console.log(catalogItems.length, catalogItems.slice(0,3).map(i=>i.id+":"+i.category));
  const bl = firearms.filter(f=>f.barrelLengthIn).length; console.log("barrel", bl);
}, 60000);
