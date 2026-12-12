// M01 approved placement keys; channel rollups are separate from placement.
export const PLACEMENTS = Object.freeze({ja01:"ja01",ja01a:"ja01",ja01b:"ja01",sg01:"sg01",ttl01n:"ttl01",ttl01s:"ttl01",au01:"au01",rep01:"rep01",own01:"own01",com01:"com01",fw01:"fw01",kb01:"kb01"});
export function placement(value) {
  return typeof value === "string" && Object.hasOwn(PLACEMENTS,value) ? value : null;
}
export function placementFrom(params) {
  const values = ["placement","campaign","utm_campaign"].flatMap(key=>params.getAll(key));
  return values.length===1 ? placement(values[0]) : null;
}
export function signupRelay(code) {
  return "/api/campaign/signup"+(placement(code)?"?placement="+code:"");
}
export function consentReturn(fields, allowed) {
  const code = allowed && fields.getAll("placement").length===1 && placement(fields.get("placement"));
  return code ? "/?placement="+code : "/";
}
