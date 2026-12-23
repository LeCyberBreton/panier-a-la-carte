import { useTranslation } from "react-i18next";

import { Card } from "../ui/components/Card.jsx";
import styles from "./App.module.css";

// The parts of each page, in order: where the link of a part leads, and
// whether it ends with the contact address.
const PAGES = {
  legal: {
    editor: {},
    host: { href: "https://www.cloudflare.com/" },
    contact: { contact: true },
    data: { href: "#/household/privacy" },
  },
  privacy: {
    device: {},
    health: {},
    sharing: {},
    deletion: {},
    cookies: {},
    host: { href: "https://www.cloudflare.com/privacypolicy/" },
    messages: {},
    rights: { contact: true },
    complaint: { href: "https://www.cnil.fr/fr/plaintes" },
    updated: {},
  },
};

// The address is given when the site is built, never written here (CFW-024).
function Contact() {
  const { t } = useTranslation();
  const address = import.meta.env.VITE_CONTACT_EMAIL;
  return (
    <p>
      {address ? (
        <a href={`mailto:${address}`}>{address}</a>
      ) : (
        t("legal.contactMissing")
      )}
    </p>
  );
}

/**
 * The legal notice or the privacy page, part by part (DRO-001, DRO-002).
 * @param {{name: "legal"|"privacy"}} props Which page.
 */
export function LegalPage({ name }) {
  const { t } = useTranslation();
  return Object.entries(PAGES[name]).map(([part, { href, contact }]) => {
    const key = `legal.${name}.${part}`;
    return (
      <Card key={part} as="section" className={styles.block}>
        <h2>{t(`${key}.title`)}</h2>
        {t(`${key}.text`, { returnObjects: true }).map((text) => (
          <p key={text}>{text}</p>
        ))}
        {contact && <Contact />}
        {href && (
          <p>
            <a href={href}>{t(`${key}.link`)}</a>
          </p>
        )}
      </Card>
    );
  });
}
