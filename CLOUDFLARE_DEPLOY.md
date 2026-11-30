# Guia de Hospedagem na Cloudflare — KumbuCasa Angola

Na interface atual da Cloudflare (**Workers & Pages → Create**), o ecrã principal cria um **Cloudflare Worker** (por isso não aparece o campo `Build output directory` — essa opção só existe no modo clássico *Pages*, no link discreto ao fundo da página *"Looking to deploy Pages?"*).

O projeto já está **100% configurado para ambos os modos**, sendo o modo **Workers (padrão)** o mais direto porque `wrangler.toml` já aponta automaticamente para `./dist`.

---

## Opção 1 — Fluxo Padrão no Painel da Cloudflare (Workers — Recomendado)

Quando conectar o seu repositório GitHub em **Workers & Pages → Create → Import a repository**, preencha apenas:

- **Build command**: `npm run build`
- **Deploy command**: `npx wrangler deploy`
- **Root directory**: *(deixar vazio / `/`)`

> Não precisa de procurar `Build output directory` — o ficheiro `wrangler.toml` já define `directory = "./dist"` e `not_found_handling = "single-page-application"`.

Em **Variables and Secrets** (Build / Runtime), adicione:
- `NODE_VERSION` = `22`
- `VITE_SUPABASE_URL` = `https://fsxfvcpbkhvewfefgliq.supabase.co`
- `VITE_SUPABASE_ANON_KEY` = `sb_publishable_wPyZBlACYAtObkZzyb0GUg_yGX5u25R`
- `GEMINI_API_KEY` = *(opcional, tipo Secret, para IA no `/api/gemini`)*

---

## Opção 2 — Se preferir usar Cloudflare Pages (modo clássico)

1. Na página **Workers & Pages → Create**, role até ao fundo e clique no link **"Looking to deploy Pages? Get started"** (ou **"Pages"**).
2. Nesse ecrã sim aparecerá o campo **Build output directory**:
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`

*(Nota: no modo Pages, se usar o painel clássico, remova ou ignore o `[assets]`/`main` do `wrangler.toml` — ou prefira a Opção 1 que já funciona sem alterações.)*

---

## Opção 3 — Deploy Direto via Terminal

```bash
npx wrangler login
npm run cf:deploy
```

---

## Após o Deploy
1. Aceda a `https://SEU-SUBDOMINIO.workers.dev/api/health` para confirmar que o servidor Edge está ativo.
2. No painel do **Supabase → Authentication → URL Configuration**, adicione o URL final da Cloudflare (`https://kumbucasa-angola.<seu-subdominio>.workers.dev`) em **Site URL** e **Redirect URLs**.
