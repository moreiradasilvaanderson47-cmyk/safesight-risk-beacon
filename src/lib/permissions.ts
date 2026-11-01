export function canAccessAdministration(roles: readonly string[]) {
  return roles.includes("administrador");
}