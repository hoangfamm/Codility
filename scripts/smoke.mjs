const base = process.env.BASE_URL || "http://127.0.0.1:3000";

async function req(path, init = {}) {
  const res = await fetch(`${base}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init.headers || {}),
      cookie: init.cookie || undefined,
    },
  });
  const setCookie = res.headers.getSetCookie?.() || [];
  const text = await res.text();
  let json;
  try {
    json = JSON.parse(text);
  } catch {
    json = { raw: text };
  }
  return { res, json, setCookie };
}

function cookieHeader(setCookie) {
  return setCookie.map((c) => c.split(";")[0]).join("; ");
}

const email = `smoke_${Date.now()}@example.com`;
const password = "password123";

const register = await req("/api/auth/register", {
  method: "POST",
  body: JSON.stringify({ email, password, displayName: "Smoke" }),
});
if (!register.res.ok) {
  console.error("register failed", register.json);
  process.exit(1);
}
const code = register.json.devCode;
if (!code) {
  console.error("expected devCode when SMTP mocked");
  process.exit(1);
}

const verify = await req("/api/auth/verify-otp", {
  method: "POST",
  body: JSON.stringify({ email, code }),
});
if (!verify.res.ok) {
  console.error("verify failed", verify.json);
  process.exit(1);
}
const cookie = cookieHeader(verify.setCookie);

const entry = await req("/api/journal/entries", {
  method: "POST",
  cookie,
  body: JSON.stringify({
    content:
      "Hôm nay tôi đã uống một ly matcha được Stella và Amy tặng. Aster tặng tôi một cái bánh dày kẹp chả. Trưa nay tôi ăn miến ức gà rong biển tầm 200 calo. Ngày mai tôi cần tập gym và đón người yêu về nhà.",
  }),
});
if (!entry.res.ok) {
  console.error("create entry failed", entry.json);
  process.exit(1);
}

const publish = await req(
  `/api/journal/entries/${entry.json.entry.id}/publish`,
  { method: "POST", cookie },
);
if (!publish.res.ok) {
  console.error("publish failed", publish.json);
  process.exit(1);
}

const analysis = publish.json.bundle?.entries?.[0]?.analysis;
console.log(
  JSON.stringify(
    {
      ok: true,
      model: publish.json.model,
      foods: analysis?.foods?.length || 0,
      gifts: analysis?.gifts?.length || 0,
      insight: Boolean(analysis?.insight),
    },
    null,
    2,
  ),
);
