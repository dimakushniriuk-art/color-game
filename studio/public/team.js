// Team login for the Studio editor: same Supabase session as the Admin (same site = same login).
// - window.team = { client, token, utente, pronto, sito }
// - adds the team token to every /api/* call (Gemini proxy).
// No login form here: without a session the editor sends you to the Admin login.
// Needs before: <script src="vendor/supabase-2.119.2.js"></script>
(function () {
  const URL_SB = "https://vcvboeioopplfqhqpqvf.supabase.co";
  const KEY_SB = "sb_publishable_dcPyb3gwCap83RYt-mcWig__ypgYX5S";
  const lib = window.supabase;
  if (!lib || !lib.createClient) { console.warn("team.js: Supabase library not loaded"); return; }
  const client = lib.createClient(URL_SB, KEY_SB);
  let sessione = null;

  async function token() {
    const { data } = await client.auth.getSession();
    sessione = data.session;
    return sessione ? sessione.access_token : null;
  }
  client.auth.onAuthStateChange((_e, s) => { sessione = s; });

  const fetchOrig = window.fetch.bind(window);
  window.fetch = async function (input, init) {
    const url = typeof input === "string" ? input : input instanceof URL ? input.href : input.url;
    const u = new URL(url, location.href);
    if (u.origin === location.origin && u.pathname.startsWith("/api/")) {
      const t = await token();
      if (t) {
        const h = new Headers((init && init.headers) || (input instanceof Request ? input.headers : undefined));
        if (!h.has("authorization")) h.set("authorization", "Bearer " + t);
        init = Object.assign({}, init, { headers: h });
      }
    }
    return fetchOrig(input, init);
  };

  window.team = {
    client,
    token,
    pronto: token(),
    get utente() { return sessione ? sessione.user : null; },
    sito: location.pathname.startsWith("/studio"),
  };
})();
