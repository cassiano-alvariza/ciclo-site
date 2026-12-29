// "Avise-me do lançamento" (iPhone ou Android): grava o e-mail e a plataforma na tabela android_waitlist do Supabase.
// A chave publishable é pública (é a mesma que vai dentro do app); a tabela só aceita inserir.
// Enquanto as duas linhas abaixo estiverem vazias, o botão abre um e-mail pronto.
const SUPABASE_URL = "https://fslmpnsclfxbmojskorl.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_-C_tCHfwF-lmSRvpPFzxgg_ihWZUVCG";
const CONTATO = "cassianoalvariza@ciclotraining.com.br";

const form = document.getElementById("android-form");
const status = document.getElementById("android-status");

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const email = form.email.value.trim();
  const platform = form.platform.value;
  if (!form.reportValidity()) return;

  if (!SUPABASE_URL || !SUPABASE_ANON_KEY) {
    window.location.href = `mailto:${CONTATO}?subject=${encodeURIComponent("Quero ser avisado do Ciclo")}&body=${encodeURIComponent(`Me avise quando o Ciclo chegar (${platform}): ${email}`)}`;
    return;
  }

  const button = form.querySelector("button");
  button.disabled = true;
  status.textContent = "Enviando…";
  try {
    const response = await fetch(`${SUPABASE_URL}/rest/v1/android_waitlist`, {
      method: "POST",
      headers: {
        apikey: SUPABASE_ANON_KEY,
        "Content-Type": "application/json",
        Prefer: "return=minimal",
      },
      body: JSON.stringify({ email, platform }),
    });
    // 409 = e-mail já estava na lista: para a pessoa, dá no mesmo.
    if (!response.ok && response.status !== 409) throw new Error(String(response.status));
    form.reset();
    status.textContent = platform === "iphone"
      ? "Pronto! Avisamos você assim que o Ciclo chegar ao iPhone."
      : "Pronto! Avisamos você assim que o Ciclo chegar ao Android.";
  } catch {
    status.textContent = `Não deu para enviar agora. Tente de novo ou escreva para ${CONTATO}.`;
  } finally {
    button.disabled = false;
  }
});
