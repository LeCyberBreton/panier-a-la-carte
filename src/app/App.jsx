import { useState } from "react";
import { useTranslation } from "react-i18next";

import { TourCard } from "../features/tours/TourCard.jsx";
import { FoldMemoryContext } from "../ui/components/foldMemory.js";
import { Backdrop } from "../ui/backgrounds/Backdrop.jsx";
import styles from "./App.module.css";
import { backdropOf } from "./backdrop.js";
import { catalogueScreen } from "./catalogueScreen.jsx";
import { journalScreen, mealScreen } from "./mealScreen.jsx";
import { HouseholdPage } from "./HouseholdPage.jsx";
import { InstallButton } from "./InstallButton.jsx";
import { NO_INSTALL } from "./installStore.js";
import { LegalLinks } from "./LegalLinks.jsx";
import { NavBar } from "./NavBar.jsx";
import { useSwipeTabs } from "./useSwipeTabs.js";
import { ShoppingPage } from "./ShoppingPage.jsx";
import { StorageNotice } from "./StorageNotice.jsx";
import { UpdatePrompt } from "./UpdatePrompt.jsx";
import { useBackdrop } from "./useBackdrop.js";
import { useDocumentLanguage } from "./useDocumentLanguage.js";
import { useRestoredLanguage } from "./useRestoredLanguage.js";
import { useTheme } from "./useTheme.js";
import { useRoute } from "./useRoute.js";
import { useSavedLanguage } from "./useSavedLanguage.js";
import { useOpenFolds } from "./useOpenFolds.js";
import { useTours } from "./useTours.js";

const NO_STORAGE = {
  settings: null,
  backup: null,
  tours: null,
  shopping: null,
  ingredients: null,
  issue: null,
  nearlyFull: false,
  savedFolds: [],
};

// A restore changes the data under the screens: they are told how many were made.
function useRestore({ settings, savedTheme, savedFolds }) {
  const reloadLanguage = useRestoredLanguage(settings);
  const [dataVersion, setDataVersion] = useState(0);
  const onDataChanged = async () => {
    await reloadLanguage();
    setDataVersion((version) => version + 1);
  };
  // The strength of the backgrounds, read again after a restore (FND-05).
  const backdrop = useBackdrop(settings, dataVersion);
  // The theme too (THM-01).
  const theme = useTheme(settings, dataVersion, savedTheme);
  // The sections left open, read again too (LIS-06).
  const folds = useOpenFolds(settings, dataVersion, savedFolds);
  return { dataVersion, onDataChanged, backdrop, theme, folds };
}

function Screen({ route, storage, restore, tours }) {
  const catalogue = catalogueScreen({ route, storage, tours });
  if (catalogue) {
    return catalogue;
  }
  const meals =
    mealScreen({ route, storage, tours }) ??
    journalScreen(route, storage, tours);
  if (meals) {
    return meals;
  }
  if (route.page === "household") {
    return (
      <HouseholdPage
        settings={storage.settings}
        people={storage.people}
        ingredients={storage.ingredients}
        route={route.household}
        stores={storage.shopping?.stores}
        backup={storage.backup}
        {...restore}
        tourEntryProps={tours.backup.entryProps}
        touring={tours.backup.open}
      />
    );
  }
  return (
    <ShoppingPage
      shopping={storage.shopping}
      route={route}
      tourEntryProps={tours.shopping.entryProps}
      listsTourEntryProps={tours.lists.entryProps}
    />
  );
}

// The offer to install the app, and what to know about the storage.
function Notices({ inStore, install, storage, saveFailed }) {
  return (
    <>
      {!inStore && <InstallButton install={install} />}
      <StorageNotice
        unavailable={Boolean(storage.issue)}
        nearlyFull={storage.nearlyFull}
        saveFailed={saveFailed}
      />
    </>
  );
}

/**
 * Root of the application: the screen in the address and the navigation.
 * @param {{storage?: object, install?: object}} props What startStorage found,
 *   and the browser's offer to install the app.
 */
export function App({ storage = NO_STORAGE, install = NO_INSTALL }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const saveFailed = useSavedLanguage(storage.settings, language);
  const restore = useRestore(storage);
  const route = useRoute();
  const { page } = route;
  // The in-store mode takes the whole screen and has its own way out.
  const inStore = route.inStore && Boolean(storage.shopping);
  const tour = useTours(storage.tours, route);
  const swipe = useSwipeTabs({ page, enabled: !inStore && !tour.open });
  useDocumentLanguage(language, t("app.name"));

  return (
    <FoldMemoryContext value={restore.folds}>
      <Backdrop page={backdropOf(route)} level={restore.backdrop.level} />
      <UpdatePrompt inert={tour.open} />
      {/* Inert while a tour runs: only its card can be used, so nothing real is touched. */}
      <main
        inert={tour.open}
        className={`${inStore ? styles.full : styles.screen} ${tour.open ? styles.touring : ""}`}
      >
        <Notices {...{ inStore, install, storage, saveFailed }} />
        {/* A new key at each swipe slides the page in from its side. */}
        <div key={swipe.count} className={styles[swipe.direction]}>
          <Screen
            route={route}
            storage={storage}
            restore={restore}
            tours={tour}
          />
        </div>
        {!inStore && <LegalLinks />}
      </main>
      {!inStore && <NavBar page={page} inert={tour.open} />}
      <TourCard {...tour.cardProps} />
    </FoldMemoryContext>
  );
}
