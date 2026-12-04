const key = "ksfu-lab8-" + (new URLSearchParams(location.search).get("task")==="journal" ? "journal" : "posts");
export function loadPosts() {
  try { const data=JSON.parse(localStorage.getItem(key)); return Array.isArray(data)?data:[]; }
  catch { return []; }
}
export function storePosts(posts) { localStorage.setItem(key,JSON.stringify(posts)); }
