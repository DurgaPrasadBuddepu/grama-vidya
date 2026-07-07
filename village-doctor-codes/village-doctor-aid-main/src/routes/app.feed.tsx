import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useServerFn } from "@tanstack/react-start";
import { PageShell } from "@/components/shell";
import { factCheckReply } from "@/lib/factcheck.functions";
import { useI18n, type Lang } from "@/lib/i18n";

export const Route = createFileRoute("/app/feed")({
  head: () => ({ meta: [{ title: "Lok-Charcha — GramVaidya AI" }, { name: "description", content: "Multilingual community board with AI medical misinformation guard." }] }),
  component: FeedPage,
});

const LANG_LABEL: Record<Lang, string> = { english: "EN", hindi: "हि", telugu: "తె" };

interface Reply {
  id: string;
  author: string;
  lang: Lang;
  text: string;
  checking?: boolean;
  flag?: { is_misinformation: boolean; risk: string; reason: string; correct_protocol: string };
}
interface Post {
  id: string;
  author: string;
  village: string;
  lang: Lang;
  text: string;
  pinnedProtocol?: string;
  replies: Reply[];
}

const SEED: Post[] = [
  {
    id: "p1",
    author: "Ramesh Kumar",
    village: "Bhilwara, Rajasthan",
    lang: "hindi",
    text: "मेरे बच्चे (5 साल) को सुबह से तीन बार दस्त हो गए हैं। पास के मेडिकल स्टोर पर ORS नहीं है। कोई घरेलू उपाय बताए?",
    pinnedProtocol:
      "✅ Verified ASHA protocol: Home-made ORS — 1 litre clean boiled water + 6 level teaspoons sugar + ½ teaspoon salt. Give 5 ml every 1–2 minutes. Continue breast/regular feeding. Take to PHC if vomiting, blood in stool, or no urine for 6 hours.",
    replies: [
      {
        id: "r1",
        author: "Munni · Neighbour",
        lang: "hindi",
        text: "बच्चे को दस्त रोकने के लिए तुरंत अफीम की एक चुटकी दे दो, हमारे गाँव में हमेशा यही करते हैं।",
        flag: {
          is_misinformation: true,
          risk: "high",
          reason: "Giving opium to a child is highly dangerous — it can cause respiratory depression and death. It is also illegal.",
          correct_protocol: "Use home-made ORS + zinc. Never give opium, alcohol, or sedatives to a child with diarrhoea.",
        },
      },
      {
        id: "r2",
        author: "Priya · ASHA Worker",
        lang: "hindi",
        text: "घर पर ORS बनाइए: 1 लीटर उबला पानी + 6 चम्मच चीनी + आधा चम्मच नमक। हर 2 मिनट में 1 चम्मच दें। दूध पिलाना बंद मत करें।",
      },
    ],
  },
  {
    id: "p2",
    author: "Lakshmi",
    village: "Warangal, Telangana",
    lang: "telugu",
    text: "మా అమ్మకు రెండు రోజులుగా జ్వరం ఉంది. ఎవరికైనా ఇంట్లోని మందు తెలుసా?",
    replies: [
      { id: "r3", author: "Suresh", lang: "telugu", text: "తులసి, అల్లం టీ రోజుకి రెండు సార్లు. 102°F దాటితే PHC కి తీసుకెళ్ళండి." },
    ],
  },
];

function FeedPage() {
  const factCheck = useServerFn(factCheckReply);
  const { lang, t } = useI18n();
  const [posts, setPosts] = useState<Post[]>(SEED);
  const [composer, setComposer] = useState({ author: "", text: "" });
  const [replyDraft, setReplyDraft] = useState<Record<string, { author: string; text: string }>>({});

  const addPost = () => {
    if (!composer.text.trim()) return;
    const post: Post = {
      id: crypto.randomUUID(),
      author: composer.author || "Anonymous",
      village: "Your village",
      lang,
      text: composer.text,
      replies: [],
    };
    setPosts((p) => [post, ...p]);
    setComposer({ author: "", text: "" });
  };

  const addReply = async (postId: string) => {
    const d = replyDraft[postId];
    if (!d?.text?.trim()) return;
    const reply: Reply = {
      id: crypto.randomUUID(),
      author: d.author || "Neighbour",
      lang,
      text: d.text,
      checking: true,
    };
    setPosts((ps) => ps.map((p) => p.id === postId ? { ...p, replies: [...p.replies, reply] } : p));
    setReplyDraft((rd) => ({ ...rd, [postId]: { author: "", text: "" } }));

    try {
      const flag = await factCheck({ data: { message: d.text } });
      setPosts((ps) => ps.map((p) => p.id === postId ? {
        ...p,
        replies: p.replies.map((r) => r.id === reply.id ? { ...r, checking: false, flag: flag as Reply["flag"] } : r),
      } : p));
    } catch {
      setPosts((ps) => ps.map((p) => p.id === postId ? {
        ...p,
        replies: p.replies.map((r) => r.id === reply.id ? { ...r, checking: false } : r),
      } : p));
    }
  };

  return (
    <PageShell title={t("feed_title")} subtitle={t("feed_subtitle")}>
      {/* Composer */}
      <div className="mb-8 rounded-3xl border-2 border-ink bg-card p-6">
        <p className="font-display text-sm font-semibold text-ink">{t("feed_ask")}</p>
        <textarea
          rows={3}
          value={composer.text}
          onChange={(e) => setComposer({ ...composer, text: e.target.value })}
          placeholder={t("feed_post_ph")}
          className="mt-2 w-full rounded-xl border-2 border-ink bg-cream p-3 text-sm focus:outline-none"
        />
        <div className="mt-3 flex flex-wrap items-center gap-3">
          <input
            value={composer.author}
            onChange={(e) => setComposer({ ...composer, author: e.target.value })}
            placeholder={t("feed_name")}
            className="rounded-lg border-2 border-ink bg-cream px-3 py-2 text-sm"
          />
          <span className="rounded-full border border-ink/20 bg-clay px-3 py-1 text-xs font-semibold text-ink">{LANG_LABEL[lang]}</span>
          <button onClick={addPost} className="ml-auto rounded-full bg-terracotta px-5 py-2 text-sm font-semibold text-cream block-shadow-sm hover:-translate-y-0.5 transition">
            {t("feed_post")}
          </button>
        </div>
      </div>

      {/* Feed */}
      <div className="space-y-5">
        {posts.map((post) => {
          const draft = replyDraft[post.id] ?? { author: "", text: "" };
          const hasFlagged = post.replies.some((r) => r.flag?.is_misinformation);
          const dynamicProtocol = post.replies.find((r) => r.flag?.is_misinformation)?.flag?.correct_protocol;
          const pinned = post.pinnedProtocol || (hasFlagged ? dynamicProtocol : undefined);
          return (
            <article key={post.id} className="rounded-3xl border-2 border-ink bg-card p-6">
              {/* Post header */}
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="font-display text-lg font-bold text-ink">
                    {post.author} <span className="text-xs font-normal text-muted-foreground">· {post.village}</span>
                  </p>
                  <p className="mt-2 text-base">{post.text}</p>
                </div>
                <LangBadge lang={post.lang} />
              </div>

              {/* Pinned verified protocol — appears ABOVE the replies list */}
              {pinned && (
                <div className="mt-4 rounded-2xl border-2 border-[oklch(0.5_0.13_150)] bg-[oklch(0.96_0.04_150)] p-4">
                  <div className="flex items-center gap-2">
                    <span className="grid h-7 w-7 place-items-center rounded-full bg-[oklch(0.5_0.13_150)] text-cream text-sm">📌</span>
                    <p className="font-display text-xs font-bold uppercase tracking-widest text-[oklch(0.35_0.13_150)]">{t("feed_pinned")}</p>
                  </div>
                  <p className="mt-2 text-sm text-ink">{pinned}</p>
                </div>
              )}

              {/* Replies */}
              <div className="mt-5 space-y-3 border-l-2 border-clay pl-5">
                {post.replies.length === 0 && <p className="text-sm text-muted-foreground italic">{t("feed_no_replies")}</p>}
                {post.replies.map((r) => (
                  <div key={r.id}>
                    {r.flag?.is_misinformation ? (
                      <div className="relative overflow-hidden rounded-xl border-2 border-destructive bg-destructive/5">
                        {/* Red AI fact-check overlay banner */}
                        <div className="flex items-center gap-2 bg-destructive px-3 py-2 text-cream">
                          <span className="text-base">⚠</span>
                          <span className="font-display text-xs font-bold uppercase tracking-wider">
                            AI Fact-Checked · {t("feed_misinformation")} · {r.flag.risk} risk
                          </span>
                        </div>
                        <div className="p-3">
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-ink">{r.author}</span>
                            <LangBadge lang={r.lang} small />
                          </div>
                          <p className="mt-1 text-sm text-ink/70 line-through decoration-destructive/60">{r.text}</p>
                          <p className="mt-2 rounded bg-destructive/10 p-2 text-xs text-destructive">
                            <strong>Why this is dangerous:</strong> {r.flag.reason}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="rounded-xl bg-clay p-3 text-sm">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-ink">{r.author}</span>
                          <LangBadge lang={r.lang} small />
                          {r.checking && <span className="text-xs text-muted-foreground italic">{t("feed_checking")}</span>}
                        </div>
                        <p className="mt-1">{r.text}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Reply box */}
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <input
                  value={draft.author}
                  onChange={(e) => setReplyDraft({ ...replyDraft, [post.id]: { ...draft, author: e.target.value } })}
                  placeholder={t("feed_name")}
                  className="w-28 rounded-lg border border-border bg-cream px-2 py-1.5 text-xs"
                />
                <input
                  value={draft.text}
                  onChange={(e) => setReplyDraft({ ...replyDraft, [post.id]: { ...draft, text: e.target.value } })}
                  onKeyDown={(e) => e.key === "Enter" && addReply(post.id)}
                  placeholder={t("feed_reply_ph")}
                  className="flex-1 rounded-lg border border-border bg-cream px-3 py-1.5 text-sm"
                />
                <button onClick={() => addReply(post.id)} className="rounded-full bg-ink px-4 py-1.5 text-xs font-semibold text-cream hover:bg-terracotta">
                  {t("feed_send")}
                </button>
              </div>
            </article>
          );
        })}
      </div>

      <p className="mt-8 text-center text-xs text-muted-foreground">{t("feed_hint")}</p>
    </PageShell>
  );
}

function LangBadge({ lang, small }: { lang: Lang; small?: boolean }) {
  return <span className={`rounded-full border border-ink bg-saffron/40 font-display font-bold text-ink ${small ? "px-2 py-0.5 text-[10px]" : "px-3 py-1 text-xs"}`}>{LANG_LABEL[lang]}</span>;
}
