import { useTranslation } from "react-i18next";

import { Fold } from "../../ui/components/Fold.jsx";
import { catalogue } from "../../data/catalogue/catalogue.js";

/**
 * What the about section says of the catalogue: its version, where its values
 * come from with their licence (LIC-07, CC BY 4.0 asks for it), and the notice
 * that they are not validated by a health professional (SAN-04, CAT-06).
 */
export function CatalogueAbout() {
  const { t } = useTranslation();
  const from = (prefix) =>
    catalogue.sources.some(({ id }) => id.startsWith(prefix));
  return (
    <>
      <p>{t("ingredients.version", { version: catalogue.version })}</p>
      <p>{t("ingredients.notice")}</p>
      <Fold title={t("ingredients.sources.title")} level={3}>
        {from("ciqual-") && <p>{t("ingredients.sources.ciqual")}</p>}
        {from("varney-") && <p>{t("ingredients.sources.varney")}</p>}
        {from("ferjancic-") && <p>{t("ingredients.sources.ferjancic")}</p>}
        {from("afcd-") && <p>{t("ingredients.sources.afcd")}</p>}
        {from("usda-") && <p>{t("ingredients.sources.usda")}</p>}
        {from("spf-") && <p>{t("ingredients.sources.spf")}</p>}
      </Fold>
    </>
  );
}
