import { useEffect } from "react";
import { StoreProvider, useStore } from "./store";
import { I18nProvider } from "./lib/i18n";
import { ToneProvider } from "./lib/tone";
import { Ambient, TopBar, Footer, Toasts, AgreementModal } from "./components/Chrome";
import { CommandPalette } from "./components/CommandPalette";
import { Catalog } from "./views/Catalog";
import { Reader } from "./views/Reader";
import { Composer } from "./views/Composer";
import { Auth } from "./views/Auth";
import { Profile } from "./views/Profile";

function Router() {
  const { route } = useStore();
  switch (route.name) {
    case "book":
      return <Reader key={route.bookId} bookId={route.bookId} focusPageId={route.pageId} />;
    case "compose":
      return (
        <Composer
          key={route.mode + (route.mode === "continue" ? route.bookId : "") + (route.mode === "branch" ? route.bookId + route.pageId : "")}
          mode={route.mode}
          bookId={route.mode === "continue" || route.mode === "branch" ? route.bookId : undefined}
          pageId={route.mode === "branch" ? route.pageId : undefined}
        />
      );
    case "auth":
      return <Auth />;
    case "profile":
      return <Profile />;
    case "catalog":
    default:
      return <Catalog />;
  }
}

function Shell() {
  const { route } = useStore();
  useEffect(() => {
    // сбрасываем фоновую анимацию при смене вида
    document.body.style.animation = "none";
  }, [route]);

  return (
    <div className="grain relative min-h-screen flex flex-col">
      <Ambient />
      <TopBar />
      <main className="flex-1 relative z-10" key={JSON.stringify(route)}>
        <Router />
      </main>
      <Footer />
      <Toasts />
      <AgreementModal />
      <CommandPalette />
    </div>
  );
}

export default function App() {
  return (
    <I18nProvider>
      <ToneProvider>
        <StoreProvider>
          <Shell />
        </StoreProvider>
      </ToneProvider>
    </I18nProvider>
  );
}
