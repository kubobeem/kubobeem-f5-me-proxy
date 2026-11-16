// kubobeem.f5.si/me* -> www.kubobeem.f5.si/* の中継。/me でプロフィールを表示する。
export default {
  async fetch(request) {
    const url = new URL(request.url);
    const rest = url.pathname.replace(/^\/me\/?/, "");
    const originUrl = new URL("/" + rest + url.search, "https://www.kubobeem.f5.si");
    const res = await fetch(new Request(originUrl.toString(), request));
    const type = res.headers.get("content-type") || "";
    if (!type.includes("text/html")) return res;
    let text = await res.text();
    // ページ内の /lab リンクを /me/lab に寄せて、apex 側で 404 にならないようにする
    text = text.replaceAll('href="/lab"', 'href="/me/lab"');
    // JS Detections の差し込みスクリプトも除去（apex プロキシと同じ理由）
    text = text.replace(/<script[\s\S]*?<\/script>/gi, "");
    const headers = new Headers(res.headers);
    headers.delete("content-length");
    headers.delete("content-encoding");
    return new Response(text, { status: res.status, headers });
  },
};
