// frontend/src/components/ui/Logo.jsx
// Monogramme de marque — élément signature réutilisé dans la sidebar,
// l'écran de connexion et les documents générés (PDF).
export default function Logo({ size = 40, showText = true, textClassName = "" }) {
  return (
    <div className="flex items-center gap-2.5">
      <div
        className="relative flex items-center justify-center rounded-xl shrink-0"
        style={{
          width: size,
          height: size,
          background: "linear-gradient(135deg, #e8a33d 0%, #d68e26 45%, #147d74 100%)",
        }}
      >
        <span
          className="font-display font-bold text-white"
          style={{ fontSize: size * 0.42, letterSpacing: "-0.02em" }}
        >
          EP
        </span>
      </div>
      {showText && (
        <span className={`font-display font-bold tracking-tight ${textClassName}`}>
          ERP<span className="text-amber-500">Pro</span>
        </span>
      )}
    </div>
  );
}
