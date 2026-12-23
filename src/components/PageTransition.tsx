import { useEffect, useRef, useState, type ReactNode } from "react";
import { Routes, useLocation } from "react-router-dom";

/**
 * PageTransition
 * ----------------------------------------------------------------------------
 * Animates route changes without adding a routing/animation dependency.
 *
 * React Router swaps the rendered route tree synchronously on navigation, so
 * there's no built-in "exit" phase. The standard dependency-free trick is to
 * decouple what <Routes> renders from the real URL: keep showing the OLD
 * route (at `displayLocation`) while it plays an exit animation, and only
 * swap to the NEW route (the real `location`) once that animation finishes
 * (`onAnimationEnd`), at which point the new route plays its entrance
 * animation.
 *
 * Three animation families (see src/index.css):
 *  - "slide" — Home <-> Products / Users / Carts (and Login / User Info):
 *              horizontal slide + fade, direction depends on whether the
 *              navigation is "forward" (into a deeper screen) or "backward".
 *  - "zoom"  — Users -> UserDetail: a scale+fade motion, deliberately
 *              different from "slide" so drilling into a single record
 *              reads differently from moving between top-level screens.
 *  - "flip"  — Carts -> CartDetails: a 3D card-flip that expands outward
 *              from the center, deliberately different again from both
 *              "slide" and "zoom".
 * ----------------------------------------------------------------------------
 */

// Logical nesting depth of each route, used only to pick a slide direction
// (forward = deeper, backward = shallower). Unknown routes default to 0.
const ROUTE_DEPTH: Record<string, number> = {
  "/login": 0,
  "/": 0,
  "/products": 1,
  "/users": 1,
  "/carts": 1,
  "/user-info": 1,
  "/user-detail": 2,
  "/cart-details": 2,
};

function depthOf(pathname: string): number {
  return ROUTE_DEPTH[pathname] ?? 0;
}

// Each details screen gets its own distinct treatment; everything else slides.
function variantOf(pathname: string): "zoom" | "flip" | "slide" {
  if (pathname === "/cart-details") return "flip";
  if (pathname === "/user-detail") return "zoom";
  return "slide";
}

type Stage = "enter" | "exit";

export function PageTransition({ children }: { children: ReactNode }) {
  const location = useLocation();
  const [displayLocation, setDisplayLocation] = useState(location);
  const [stage, setStage] = useState<Stage>("enter");
  const prevPathRef = useRef(location.pathname);
  const directionRef = useRef<"forward" | "backward">("forward");

  useEffect(() => {
    if (location.pathname !== displayLocation.pathname) {
      directionRef.current =
        depthOf(location.pathname) >= depthOf(prevPathRef.current)
          ? "forward"
          : "backward";
      setStage("exit");
    }
  }, [location, displayLocation.pathname]);

  const handleAnimationEnd = (e: React.AnimationEvent<HTMLDivElement>) => {
    // Ignore bubbled animationend events from unrelated child animations
    // (e.g. the spinning/pulsing/floating icons used elsewhere in the UI).
    if (e.target !== e.currentTarget) return;

    if (stage === "exit") {
      prevPathRef.current = displayLocation.pathname;
      setDisplayLocation(location);
      setStage("enter");
    }
  };

  const variant = variantOf(displayLocation.pathname);
  const direction = directionRef.current;

  const animationClass =
    variant === "flip"
      ? stage === "exit"
        ? "page-flip-exit"
        : "page-flip-enter"
      : variant === "zoom"
        ? stage === "exit"
          ? "page-zoom-exit"
          : "page-zoom-enter"
        : stage === "exit"
          ? direction === "forward"
            ? "page-slide-exit-forward"
            : "page-slide-exit-backward"
          : direction === "forward"
            ? "page-slide-enter-forward"
            : "page-slide-enter-backward";

  return (
    <div onAnimationEnd={handleAnimationEnd} className={animationClass}>
      <Routes location={displayLocation}>{children}</Routes>
    </div>
  );
}

export default PageTransition;
