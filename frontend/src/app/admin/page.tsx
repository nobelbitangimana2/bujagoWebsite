"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Image as ImageKitImage, upload as uploadToImageKit } from "@imagekit/next";
import { apiAdmin } from "@/lib/api";
import { createSupabaseBrowserClient } from "@/lib/supabase/client";

type Session = {
  email: string;
  role: "super_admin" | "editor";
  mustChangePassword: boolean;
};

type Message = {
  _id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  isRead: boolean;
  createdAt: string;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [session, setSession] = useState<Session | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [tab, setTab] = useState<"overview" | "messages" | "content" | "media" | "settings" | "users" | "password">("overview");
  const [notice, setNotice] = useState("");
  const [messageSearch, setMessageSearch] = useState("");

  useEffect(() => {
    apiAdmin<{ session: Session }>("/users/me")
      .then((data) => setSession(data.session))
      .catch(() => setSession(null));
  }, []);

  useEffect(() => {
    if (tab !== "messages") return;
    const query = messageSearch
      ? `?search=${encodeURIComponent(messageSearch)}`
      : "";
    apiAdmin<{ messages: Message[] }>(
      `/contact-messages${query ? `?search=${encodeURIComponent(messageSearch)}` : ""}`,
    )
      .then((data) => setMessages(data.messages))
      .catch(() => setMessages([]));
  }, [tab, messageSearch]);

  async function logout() {
    await createSupabaseBrowserClient().auth.signOut();
    router.push("/admin/login");
    router.refresh();
  }

  async function markRead(id: string) {
    try {
      await apiAdmin(`/contact-messages/${id}`, {
        method: "PATCH",
        body: JSON.stringify({ isRead: true }),
      });
      setMessages((current) =>
        current.map((message) =>
          message._id === id ? { ...message, isRead: true } : message,
        ),
      );
    } catch {}
  }

  async function removeMessage(id: string) {
    try {
      await apiAdmin(`/contact-messages/${id}`, { method: "DELETE" });
      setMessages((current) => current.filter((message) => message._id !== id));
    } catch {}
  }

  return (
    <main className="min-h-screen bg-neutral-100 text-neutral-900">
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-neutral-200 bg-white p-5 lg:flex">
        <Link href="/admin" className="flex items-center gap-2 text-xl font-black text-lago-700">
          <span className="grid size-10 place-items-center rounded-xl bg-lago-600 text-sm text-white">B</span>
          BujaGo
        </Link>
        <nav className="mt-10 grid gap-2">
          {(["overview", "messages", "content", "media", "settings", "users", "password"] as const).map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setTab(item)}
              className={`rounded-xl px-4 py-3 text-left text-sm font-black capitalize ${
                tab === item ? "bg-lago-50 text-lago-700" : "text-neutral-600 hover:bg-neutral-50"
              }`}
            >
              {item}
            </button>
          ))}
        </nav>
        <button type="button" onClick={logout} className="mt-auto rounded-xl border border-neutral-200 px-4 py-3 text-sm font-black text-neutral-600 hover:bg-neutral-50">
          Sign out
        </button>
      </aside>

      <div className="lg:ml-64">
        <header className="flex min-h-20 items-center justify-between border-b border-neutral-200 bg-white px-5 lg:px-8">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.14em] text-neutral-400">Admin dashboard</p>
            <h1 className="mt-1 text-xl font-black capitalize">{tab}</h1>
          </div>
          <button type="button" onClick={logout} className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-black lg:hidden">
            Sign out
          </button>
          {session && (
            <div className="hidden text-right sm:block">
              <p className="text-sm font-black">{session.email}</p>
              <p className="text-xs text-neutral-500">{session.role.replace("_", " ")}</p>
            </div>
          )}
        </header>

        <div className="p-5 lg:p-8">
          {session?.mustChangePassword && (
            <div className="mb-6 rounded-2xl border border-orange-200 bg-orange-50 px-5 py-4 text-sm font-bold text-orange-800">
              This account must change its default password.
            </div>
          )}

          {notice && (
            <div className="mb-6 rounded-2xl bg-green-50 px-5 py-4 text-sm font-bold text-green-800" role="status">
              {notice}
            </div>
          )}

          {tab === "overview" && (
            <section className="grid gap-5 sm:grid-cols-3">
              {[
                ["Public site", "/fr", "Open"],
                ["English site", "/en", "Open"],
                ["Download link", "/download", "Test"],
              ].map(([title, href, action]) => (
                <a key={title} href={href} target="_blank" rel="noreferrer" className="rounded-2xl border border-neutral-200 bg-white p-6 shadow-sm">
                  <p className="text-sm font-bold text-neutral-500">{title}</p>
                  <p className="mt-6 text-lg font-black">{action} →</p>
                </a>
              ))}
            </section>
          )}

          {tab === "messages" && (
            <section className="overflow-hidden rounded-2xl border border-neutral-200 bg-white">
              <div className="border-b border-neutral-200 p-4">
                <label className="sr-only" htmlFor="message-search">Search messages</label>
                <input
                  id="message-search"
                  value={messageSearch}
                  onChange={(event) => setMessageSearch(event.target.value)}
                  placeholder="Search name, email, or message"
                  className="min-h-11 w-full max-w-md rounded-full border border-neutral-200 px-4 text-sm outline-none focus:border-lago-500 focus:ring-4 focus:ring-lago-100"
                />
              </div>
              {messages.length === 0 ? (
                <p className="p-8 text-center text-sm text-neutral-500">No contact messages.</p>
              ) : (
                <div className="divide-y divide-neutral-200">
                  <div className="flex justify-end p-4">
                    <button
                      type="button"
                      onClick={() => {
                        const header = "name,email,phone,message,date\n";
                        const rows = messages.map((message) =>
                          [message.name, message.email, message.phone, message.message, message.createdAt]
                            .map((value) => `"${String(value).replaceAll('"', '""')}"`)
                            .join(","),
                        ).join("\n");
                        const url = URL.createObjectURL(new Blob([header + rows], { type: "text/csv;charset=utf-8" }));
                        const anchor = document.createElement("a");
                        anchor.href = url;
                        anchor.download = "bujago-messages.csv";
                        anchor.click();
                        URL.revokeObjectURL(url);
                      }}
                      className="rounded-full border border-neutral-200 px-4 py-2 text-xs font-black"
                    >
                      Export CSV
                    </button>
                  </div>
                  {messages.map((message) => (
                    <article key={message._id} className={`p-5 ${message.isRead ? "" : "bg-lago-50/40"}`}>
                      <div className="flex flex-wrap items-start justify-between gap-4">
                        <div>
                          <p className="font-black">{message.name}</p>
                          <p className="text-sm text-neutral-500">{message.email}</p>
                        </div>
                        <time className="text-xs text-neutral-400" dateTime={message.createdAt}>
                          {new Date(message.createdAt).toLocaleString()}
                        </time>
                      </div>
                      <p className="mt-4 whitespace-pre-wrap text-sm leading-6 text-neutral-700">{message.message}</p>
                      <div className="mt-4 flex gap-2">
                        {!message.isRead && (
                          <button type="button" onClick={() => markRead(message._id)} className="rounded-full border border-neutral-200 px-3 py-2 text-xs font-black">
                            Mark read
                          </button>
                        )}
                        <button type="button" onClick={() => removeMessage(message._id)} className="rounded-full border border-red-200 px-3 py-2 text-xs font-black text-red-700">
                          Delete
                        </button>
                      </div>
                    </article>
                  ))}
                </div>
              )}
            </section>
          )}

          {tab === "settings" && (
            <SettingsPanel onSaved={() => setNotice("Settings saved.")} />
          )}

          {tab === "content" && (
            <ContentPanel onSaved={() => setNotice("Content published.")} />
          )}

          {tab === "media" && (
            <MediaPanel onSaved={() => setNotice("Media updated.")} />
          )}

          {tab === "users" && (
            <UsersPanel onSaved={() => setNotice("Admin user created.")} />
          )}

          {tab === "password" && (
            <PasswordPanel onSaved={() => setNotice("Password changed.")} />
          )}
        </div>
      </div>
    </main>
  );
}

function ContentPanel({ onSaved }: { onSaved: () => void }) {
  const [locale, setLocale] = useState<"fr" | "en">("fr");
  const [json, setJson] = useState("{}");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    apiAdmin<{ content: Record<string, unknown> }>(`/content?lang=${locale}`)
      .then((data) => {
        setJson(JSON.stringify(data?.content ?? {}, null, 2));
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, [locale]);

  async function load(nextLocale: "fr" | "en") {
    setLocale(nextLocale);
    setLoading(true);
    const data = await apiAdmin<{ content: Record<string, unknown> }>(
      `/content?lang=${nextLocale}`,
    );
    setJson(JSON.stringify(data.content ?? {}, null, 2));
    setLoading(false);
  }

  async function save() {
    let content: unknown;
    try {
      content = JSON.parse(json);
    } catch {
      return;
    }
    if (!content || typeof content !== "object" || Array.isArray(content)) return;
    await Promise.all(
      Object.entries(content as Record<string, Record<string, unknown>>).map(
        ([section, values]) =>
          apiAdmin(`/content/${section}`, {
            method: "PUT",
            body: JSON.stringify({ lang: locale, content: values }),
          }),
      ),
    );
    onSaved();
  }

  return (
    <section className="max-w-4xl rounded-2xl border border-neutral-200 bg-white p-6">
      <div className="flex items-center justify-between gap-4">
        <h2 className="text-xl font-black">Bilingual page content</h2>
        <div className="flex rounded-full bg-neutral-100 p-1">
          {(["fr", "en"] as const).map((item) => (
            <button key={item} type="button" onClick={() => load(item)} className={`rounded-full px-4 py-2 text-xs font-black ${locale === item ? "bg-white shadow" : "text-neutral-500"}`}>
              {item.toUpperCase()}
            </button>
          ))}
        </div>
      </div>
      {loading ? (
        <p className="mt-6 text-sm text-neutral-500">Loading content…</p>
      ) : (
        <>
          <textarea value={json} onChange={(event) => setJson(event.target.value)} rows={22} className="mt-6 w-full rounded-2xl border border-neutral-200 bg-neutral-50 p-4 font-mono text-xs leading-5" />
          <button type="button" onClick={save} className="mt-5 min-h-12 rounded-full bg-orange-500 px-6 text-sm font-black text-white">
            Save & publish
          </button>
        </>
      )}
    </section>
  );
}

function MediaPanel({ onSaved }: { onSaved: () => void }) {
  type MediaResource = {
    id: string;
    imagekit_file_id: string;
    url: string;
    file_path: string;
    name: string;
    alt_en: string;
    alt_fr: string;
    usage: "hero" | "about" | "logo" | "mockup" | "favicon" | "general";
  };
  const [resources, setResources] = useState<MediaResource[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [usage, setUsage] = useState<"hero" | "about" | "logo" | "mockup" | "favicon" | "general">("general");
  const [altEn, setAltEn] = useState("");
  const [altFr, setAltFr] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);
  const [notice, setNotice] = useState("");

  async function load() {
    setLoading(true);
    try {
      const data = await apiAdmin<{ resources: MediaResource[] }>("/media");
      setResources(data.resources ?? []);
      setError("");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Media unavailable.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    apiAdmin<{ resources: MediaResource[] }>("/media")
      .then((data) => setResources(data.resources ?? []))
      .catch((loadError: unknown) => {
        setError(loadError instanceof Error ? loadError.message : "Media unavailable.");
      })
      .finally(() => setLoading(false));
  }, []);

  async function upload(file: File) {
    setError("");
    setNotice("");
    setUploading(true);
    try {
      const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
      if (!publicKey) throw new Error("ImageKit public key is not configured.");

      const auth = await apiAdmin<{
        token: string;
        expire: number;
        signature: string;
      }>("/media/imagekit-auth");

      const uploaded = await uploadToImageKit({
        file,
        fileName: file.name,
        folder: "/bujago/",
        publicKey,
        token: auth.token,
        expire: auth.expire,
        signature: auth.signature,
        useUniqueFileName: true,
      });

      if (!uploaded.fileId || !uploaded.url || !uploaded.filePath || !uploaded.name) {
        throw new Error("ImageKit returned incomplete upload details.");
      }

      await apiAdmin("/media", {
        method: "POST",
        body: JSON.stringify({
          imagekit_file_id: uploaded.fileId,
          url: uploaded.url,
          file_path: uploaded.filePath,
          name: uploaded.name,
          alt_en: altEn,
          alt_fr: altFr,
          usage,
        }),
      });
      await load();
      onSaved();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error ? uploadError.message : "Upload failed.",
      );
    } finally {
      setUploading(false);
    }
  }

  async function remove(resource: MediaResource) {
    setError("");
    setNotice("");
    try {
      await apiAdmin(`/media/${encodeURIComponent(resource.id)}`, {
        method: "DELETE",
      });
      if (selectedId === resource.id) setSelectedId(null);
      await load();
      onSaved();
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Could not delete media.");
    }
  }

  async function copySelectedUrl(resource: MediaResource) {
    try {
      await navigator.clipboard.writeText(resource.url);
      setNotice("Image URL copied. Add it to the relevant page content.");
    } catch {
      setError("Could not copy the image URL. Copy it from the selected image details.");
    }
  }

  const selectedResource = resources.find((resource) => resource.id === selectedId);
  const imagekitEndpoint = process.env.NEXT_PUBLIC_IMAGEKIT_URL_ENDPOINT;

  return (
    <section className="rounded-2xl border border-neutral-200 bg-white p-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-black">Media library</h2>
        <label className="cursor-pointer rounded-full bg-orange-500 px-5 py-3 text-sm font-black text-white">
          {uploading ? "Uploading…" : "Upload image"}
          <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="hidden" disabled={uploading} onChange={(event) => {
            const file = event.target.files?.[0];
            if (file) void upload(file);
            event.currentTarget.value = "";
          }} />
        </label>
      </div>
      {error && <p className="mt-5 rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
      {notice && <p className="mt-5 rounded-xl bg-green-50 px-4 py-3 text-sm font-bold text-green-800" role="status">{notice}</p>}
      <div className="mt-6 grid gap-4 rounded-2xl bg-neutral-50 p-4 sm:grid-cols-3">
        <label className="grid gap-2 text-xs font-bold text-neutral-600">
          Image purpose
          <select value={usage} onChange={(event) => setUsage(event.target.value as typeof usage)} className="min-h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm">
            <option value="general">General</option>
            <option value="hero">Hero image</option>
            <option value="about">About photo</option>
            <option value="logo">Logo</option>
            <option value="mockup">App mockup</option>
            <option value="favicon">Favicon</option>
          </select>
        </label>
        <label className="grid gap-2 text-xs font-bold text-neutral-600">
          English alt text
          <input value={altEn} onChange={(event) => setAltEn(event.target.value)} maxLength={300} className="min-h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm" />
        </label>
        <label className="grid gap-2 text-xs font-bold text-neutral-600">
          French alt text
          <input value={altFr} onChange={(event) => setAltFr(event.target.value)} maxLength={300} className="min-h-11 rounded-xl border border-neutral-200 bg-white px-3 text-sm" />
        </label>
      </div>
      {selectedResource && (
        <div className="mt-5 rounded-2xl border border-lago-200 bg-lago-50 p-4">
          <p className="text-sm font-black">Selected: {selectedResource.name}</p>
          <p className="mt-1 break-all text-xs text-neutral-600">{selectedResource.url}</p>
          <button type="button" onClick={() => void copySelectedUrl(selectedResource)} className="mt-3 rounded-full bg-lago-700 px-4 py-2 text-xs font-black text-white">
            Copy ImageKit URL
          </button>
        </div>
      )}
      {loading ? (
        <p className="mt-6 text-sm text-neutral-500">Loading media…</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {resources.map((resource) => (
            <article key={resource.id} className={`overflow-hidden rounded-2xl border ${selectedId === resource.id ? "border-lago-600 ring-2 ring-lago-200" : "border-neutral-200"}`}>
              <button type="button" onClick={() => setSelectedId(resource.id)} aria-pressed={selectedId === resource.id} className="block w-full text-left">
                <ImageKitImage
                  src={imagekitEndpoint ? resource.file_path : resource.url}
                  urlEndpoint={imagekitEndpoint}
                  alt={resource.alt_en || resource.name}
                  width={500}
                  height={500}
                  sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
                  transformation={[{ width: 500, height: 500, quality: 80, format: "auto" }]}
                  placeholder="blur"
                  blurDataURL="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs="
                  className="aspect-square w-full object-cover"
                />
                <span className="block truncate px-3 pt-2 text-xs font-bold text-neutral-700">{resource.name}</span>
                <span className="block px-3 pb-2 text-[10px] font-bold uppercase text-neutral-400">{resource.usage}</span>
              </button>
              <button type="button" onClick={() => void remove(resource)} className="w-full border-t border-neutral-100 px-3 py-3 text-xs font-black text-red-700">Delete</button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function UsersPanel({ onSaved }: { onSaved: () => void }) {
  const [users, setUsers] = useState<Array<{ _id: string; email: string; role: string; isActive: boolean }>>([]);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<"editor" | "super_admin">("editor");
  const [error, setError] = useState("");

  async function load() {
    try {
      const data = await apiAdmin<{ users: Array<{ _id: string; email: string; role: string; isActive: boolean }> }>("/users");
      setUsers(data.users ?? []);
    } catch {
      setUsers([]);
    }
  }

  useEffect(() => {
    apiAdmin<{ users: Array<{ _id: string; email: string; role: string; isActive: boolean }> }>("/users")
      .then((data) => setUsers(data.users ?? []))
      .catch(() => setUsers([]));
  }, []);

  async function createUser() {
    setError("");
    try {
      await apiAdmin("/users", {
        method: "POST",
        body: JSON.stringify({ email, password, role }),
      });
      setEmail("");
      setPassword("");
      await load();
      onSaved();
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Could not create user.");
    }
  }

  return (
    <section className="grid max-w-4xl gap-5 lg:grid-cols-2">
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-xl font-black">Create admin</h2>
        <div className="mt-6 grid gap-4">
          <input value={email} onChange={(event) => setEmail(event.target.value)} type="email" placeholder="Email" className="min-h-12 rounded-xl border border-neutral-200 px-4" />
          <input value={password} onChange={(event) => setPassword(event.target.value)} type="password" minLength={12} placeholder="Password (12+ characters)" className="min-h-12 rounded-xl border border-neutral-200 px-4" />
          <select value={role} onChange={(event) => setRole(event.target.value as "editor" | "super_admin")} className="min-h-12 rounded-xl border border-neutral-200 px-4">
            <option value="editor">Editor</option>
            <option value="super_admin">Super admin</option>
          </select>
          {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
          <button type="button" onClick={() => void createUser()} className="min-h-12 rounded-full bg-orange-500 px-6 text-sm font-black text-white">Create user</button>
        </div>
      </div>
      <div className="rounded-2xl border border-neutral-200 bg-white p-6">
        <h2 className="text-xl font-black">Admin users</h2>
        <div className="mt-5 divide-y divide-neutral-200">
          {users.map((user) => (
            <div key={user._id} className="flex justify-between gap-4 py-4">
              <div><p className="text-sm font-black">{user.email}</p><p className="text-xs text-neutral-500">{user.role.replace("_", " ")}</p></div>
              <span className="text-xs font-bold text-neutral-500">{user.isActive ? "Active" : "Inactive"}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function PasswordPanel({ onSaved }: { onSaved: () => void }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [error, setError] = useState("");

  async function changePassword() {
    setError("");
    try {
      await apiAdmin("/users/me/password", {
        method: "PATCH",
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      setCurrentPassword("");
      setNewPassword("");
      onSaved();
    } catch (passwordError) {
      setError(passwordError instanceof Error ? passwordError.message : "Could not change password.");
    }
  }

  return (
    <section className="max-w-xl rounded-2xl border border-neutral-200 bg-white p-6">
      <h2 className="text-xl font-black">Change password</h2>
      <div className="mt-6 grid gap-4">
        <input value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} type="password" placeholder="Current password" className="min-h-12 rounded-xl border border-neutral-200 px-4" />
        <input value={newPassword} onChange={(event) => setNewPassword(event.target.value)} type="password" minLength={12} placeholder="New password (12+ characters)" className="min-h-12 rounded-xl border border-neutral-200 px-4" />
        {error && <p className="rounded-xl bg-red-50 px-4 py-3 text-sm font-bold text-red-700">{error}</p>}
        <button type="button" onClick={() => void changePassword()} className="min-h-12 rounded-full bg-orange-500 px-6 text-sm font-black text-white">Change password</button>
      </div>
    </section>
  );
}

function SettingsPanel({ onSaved }: { onSaved: () => void }) {
  const [loading, setLoading] = useState(true);
  const [playStoreUrl, setPlayStoreUrl] = useState("");
  const [appStoreUrl, setAppStoreUrl] = useState("");

  useEffect(() => {
    apiAdmin<{ links: { play_store_url: string; app_store_url: string } | null }>("/app-links")
      .then((data) => {
        setPlayStoreUrl(data.links?.play_store_url ?? "");
        setAppStoreUrl(data.links?.app_store_url ?? "");
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  async function save() {
    await apiAdmin("/app-links", {
      method: "PUT",
      body: JSON.stringify({ playStoreUrl, appStoreUrl }),
    });
    onSaved();
  }

  if (loading) return <p className="text-sm text-neutral-500">Loading settings…</p>;

  return (
    <section className="max-w-2xl rounded-2xl border border-neutral-200 bg-white p-6">
      <h2 className="text-xl font-black">Store links</h2>
      <div className="mt-6 grid gap-5">
        <label className="grid gap-2 text-sm font-bold">
          Google Play URL
          <input value={playStoreUrl} onChange={(event) => setPlayStoreUrl(event.target.value)} type="url" className="min-h-12 rounded-xl border border-neutral-200 px-4" />
        </label>
        <label className="grid gap-2 text-sm font-bold">
          App Store URL
          <input value={appStoreUrl} onChange={(event) => setAppStoreUrl(event.target.value)} type="url" className="min-h-12 rounded-xl border border-neutral-200 px-4" />
        </label>
        <button type="button" onClick={save} className="min-h-12 rounded-full bg-orange-500 px-6 text-sm font-black text-white">
          Save settings
        </button>
      </div>
    </section>
  );
}
