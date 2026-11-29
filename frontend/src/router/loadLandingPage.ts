function importLandingPage() {
  return import('../pages/LandingPage');
}

let landingPage: ReturnType<typeof importLandingPage> | undefined;

export function loadLandingPage() {
  return (landingPage ??= importLandingPage());
}
