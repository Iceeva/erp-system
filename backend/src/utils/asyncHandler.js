// backend/src/utils/asyncHandler.js
// Évite les try/catch répétés dans chaque contrôleur async.
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
