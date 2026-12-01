"use client";

import Link from "next/link";
import Image from "next/image";
import { useEffect, useState } from "react";
import CookieBanner from "@/components/CookieBanner";
import { supabaseBrowser } from "@/lib/supabase-browser";
import { eventTiming } from "@/lib/event-timing";
import { useEventClock } from "@/lib/use-event-clock";

type Lang = "de" | "ru";
type WeddingEvent = {
  id: string; slug: string; title: string; city: string; date: string; time?: string;
  location?: string; image_url?: string; description?: string;
  event_ends_at?: string | null; online_sale_ends_at?: string | null;
  available?: boolean; soldOut?: boolean; salesClosed?: boolean; activePrice?: number;
};

const copy = {
  de: {
    back: "Zurück zu WOLNAA", events: "Events", about: "Was ist das?", eyebrow: "Die Hochzeits-Party · by WOLNAA",
    hero1: "Wir heiraten.", hero2: "Also fast.", intro: "Alle lieben eine gute Hochzeit. Nur die Ehe lassen wir heute mal weg. Feiere mit uns eine Nacht voller Musik, Tanz und Hochzeitswahnsinn.",
    cta: "Kommende Hochzeiten", note: "Keine Trauung. Kein Ehevertrag. Nur eine richtig gute Party.",
    concept: "Eine Hochzeit. Ohne Verpflichtungen.", conceptText: "Du bist eingeladen. Ob Single, vergeben, geschieden oder einfach in Feierlaune: Heute zählt nur, dass du Spaß hast.",
    cards: [
      ["Ja, ich will!", "Aber erstmal nur auf die Tanzfläche."],
      ["Gorko! Горько!", "Hochzeitsstimmung, russische Vibes und jede Menge Musik."],
      ["Dress to impress", "Ob elegant oder partybereit: Komm so, wie du dich wohlfühlst."]
    ],
    upcoming: "Save the date", upcomingTitle: "Kommende Veranstaltungen", loading: "Wir suchen die nächsten Termine …",
    error: "Die Termine konnten gerade nicht geladen werden.", retry: "Erneut versuchen",
    emptyTitle: "Die Einladungen sind noch nicht raus!", empty: "Unsere ersten Hochzeits-Partys sind in Vorbereitung. Sobald die Termine feststehen, findest du hier die Tickets.",
    follow: "WOLNAA auf Instagram", from: "ab", tickets: "Tickets & Infos", details: "Event ansehen", closed: "Online-Verkauf beendet", sold: "Ausverkauft",
    faqTitle: "Fragen vor dem Ja-Wort",
    faq: [
      ["Muss ich wirklich heiraten?", "Nein! Das ist eine öffentliche Motto-Party im Hochzeitsstil."],
      ["Kann ich alleine kommen?", "Natürlich. Einen Partner brauchst du nicht, um mit uns zu feiern."],
      ["Wie bekomme ich mein Ticket?", "Sobald ein Event online ist, kannst du über den WOLNAA-Ticketshop buchen. Nach erfolgreicher Zahlung kommt dein QR-Ticket per E-Mail."],
      ["Wo und wann findet die Party statt?", "Ort, Datum, Einlass und weitere Informationen stehen beim jeweiligen Event."]
    ],
    contact: "Kontakt", cookie: "Cookie-Einstellungen", photos: "Illustrative Stockfotos", legal: ["Impressum","Datenschutz","AGB","Teilnahmebedingungen","Widerrufsrecht"], legalLoading: "Bedingungen werden geladen …", legalError: "Der Text ist gerade nicht verfügbar. Bitte kontaktiere uns.", close: "Schließen"
  },
  ru: {
    back: "Назад в WOLNAA", events: "События", about: "О вечеринке", eyebrow: "Свадебная вечеринка · by WOLNAA",
    hero1: "Мы женимся.", hero2: "Ну, почти.", intro: "Кто не любит свадьбы? Только без ЗАГСа и обязательств. Приходи на ночь музыки, танцев и настоящего свадебного веселья.",
    cta: "Ближайшие свадьбы", note: "Без ЗАГСа. Без брачного договора. Просто крутая вечеринка.",
    concept: "Свадьба без обязательств.", conceptText: "Ты в списке гостей! Неважно, в отношениях ты, в разводе или в поиске приключений. Главное — хорошее настроение.",
    cards: [
      ["Да, согласен!", "Но пока только на танцы."],
      ["Горько!", "Свадебная атмосфера, русские вайбы и много музыки."],
      ["Наряд на твой вкус", "Вечерний образ или клубный стиль — главное, чтобы тебе было комфортно."]
    ],
    upcoming: "Сохрани дату", upcomingTitle: "Ближайшие события", loading: "Ищем ближайшие даты …",
    error: "Не удалось загрузить события.", retry: "Повторить",
    emptyTitle: "Приглашения ещё не разосланы!", empty: "Мы готовим первые свадебные вечеринки. Как только даты будут известны, здесь появятся билеты.",
    follow: "WOLNAA в Instagram", from: "от", tickets: "Билеты и информация", details: "Подробнее", closed: "Онлайн-продажа завершена", sold: "Билеты распроданы",
    faqTitle: "Вопросы до свадьбы",
    faq: [
      ["Нужно действительно жениться?", "Нет! Это открытая тематическая вечеринка в свадебном стиле."],
      ["Можно прийти без пары?", "Конечно! Для веселья пара не нужна."],
      ["Как получить билет?", "Когда событие появится на сайте, билет можно купить через WOLNAA. После оплаты QR-билет придёт на электронную почту."],
      ["Где и когда будет вечеринка?", "Место, дата, время входа и подробности будут на странице события."]
    ],
    contact: "Контакты", cookie: "Настройки cookie", photos: "Иллюстративные стоковые фотографии", legal: ["Выходные данные","Защита данных","Общие условия","Условия участия","Право на отказ"], legalLoading: "Загрузка …", legalError: "Текст временно недоступен. Свяжитесь с нами.", close: "Закрыть"
  }
} as const;

const pictures = [
  { id: 12194403, author: "Victoria Strelka_ph", page: "a-couple-in-wedding-attires-being-goofy-12194403", alt: {de:"Brautpaar in ausgelassener Stimmung",ru:"Весёлая пара в свадебных нарядах"} },
  { id: 17529979, author: "Kawê Rodrigues", page: "fun-at-wedding-party-17529979", alt: {de:"Brautpaar und Freunde lachen gemeinsam",ru:"Молодожёны и друзья смеются"} },
  { id: 15964936, author: "Danik Prihodko", page: "young-bride-and-groom-in-sunglasses-on-the-wedding-reception-15964936", alt: {de:"Brautpaar mit Sonnenbrillen",ru:"Жених и невеста в солнечных очках"} }
];
const photo = (id: number, width: number) => "https://images.pexels.com/photos/" + id + "/pexels-photo-" + id + ".jpeg?auto=compress&cs=tinysrgb&w=" + width;
const legalKeys = ["impressum", "datenschutz", "agb", "teilnahme", "widerruf"] as const;

// Only explicitly branded wedding events are shown, never unrelated club events.
function isWeddingEvent(event: WeddingEvent) {
  return /^(wedding|hochzeits[- ]?party|свадебная\s+вечеринка)(?:[-\s:–—!]|$)/iu.test(event.slug || "") ||
    /^(wedding|hochzeits[- ]?party|свадебная\s+вечеринка)(?:[-\s:–—!]|$)/iu.test(event.title || "");
}

export default function WeddingPage() {
  const [lang, setLang] = useState<Lang>("de");
  const [events, setEvents] = useState<WeddingEvent[]>([]);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");
  const [retry, setRetry] = useState(0);
  const [legal, setLegal] = useState<number | null>(null);
  const [legalText, setLegalText] = useState<string | null>(null);
  const now = useEventClock();
  const t = copy[lang];

  useEffect(() => {
    const saved = window.localStorage.getItem("wolnaa-wedding-lang");
    if (saved === "ru" || saved === "de") setLang(saved);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      setStatus("loading");
      try {
        const response = await fetch("/api/events", { cache: "no-store", signal: controller.signal });
        if (!response.ok) throw new Error("events");
        const data = await response.json();
        if (!Array.isArray(data.events)) throw new Error("events");
        const rows: WeddingEvent[] = data.events.filter(isWeddingEvent).filter((e: WeddingEvent) => e.slug && !/^\s*ABGESAGT/i.test(e.description || ""));
        const enriched = await Promise.all(rows.map(async event => {
          try {
            const response = await fetch("/api/events/" + encodeURIComponent(event.id) + "/availability", {cache:"no-store", signal:controller.signal});
            if (!response.ok) return event;
            const a = await response.json();
            const price = a.activeTicket?.price;
            return {...event, available:true, soldOut:!!a.soldOut, salesClosed:!!a.salesClosed,
              activePrice:price != null && Number.isFinite(Number(price)) ? Number(price) : undefined};
          } catch { return event; }
        }));
        if (!controller.signal.aborted) {setEvents(enriched); setStatus("ready");}
      } catch { if (!controller.signal.aborted) setStatus("error"); }
    }
    void load();
    return () => controller.abort();
  }, [retry]);

  useEffect(() => {
    if (legal === null) return;
    let active = true;
    const key = legalKeys[legal];
    void (async () => {
      try {
        const {data} = await supabaseBrowser.from("settings").select("value").eq("key",key).maybeSingle();
        if (active) setLegalText(typeof data?.value === "string" ? data.value : "");
      } catch { if (active) setLegalText(""); }
    })();
    return () => {active = false;};
  }, [legal]);

  const upcoming = events.filter(e => now > 0 && !eventTiming({...e}, now).ended).sort((a,b) => a.date.localeCompare(b.date));
  const selectLang = (value: Lang) => {setLang(value); window.localStorage.setItem("wolnaa-wedding-lang", value);};
  const dateLabel = (date: string) => new Date(date + "T12:00:00").toLocaleDateString(lang === "de" ? "de-DE" : "ru-RU", {weekday:"long",day:"numeric",month:"long",year:"numeric"});
  return (
    <main lang={lang} className="min-h-screen bg-[#0c0b0b] text-[#faf6ee] [font-family:var(--font-body),sans-serif]">
      <div className="relative isolate overflow-hidden bg-[#181211]">
        {/* Landscape Pexels stock image; illustrative, not footage from our events. */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo(pictures[1].id,1920)} alt={pictures[1].alt[lang]} referrerPolicy="no-referrer" fetchPriority="high" className="absolute inset-0 -z-20 h-full w-full object-cover object-[58%_center] md:object-center" />
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-gradient-to-t from-[#0c0b0b] via-black/55 to-black/60 md:bg-gradient-to-r md:from-black/95 md:via-black/60 md:to-black/10"/>
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 -z-10 h-40 bg-gradient-to-t from-[#0c0b0b] to-transparent"/>
        <header className="relative z-10 border-b border-white/15 bg-black/35 backdrop-blur-md">
          <div className="mx-auto flex min-h-20 max-w-[1440px] flex-wrap items-center justify-between gap-3 px-5 py-4 lg:px-14">
            <Link href="/wedding" className="flex items-center gap-3" aria-label="Wedding by WOLNAA">
              <svg width="48" height="48" viewBox="0 0 64 64" fill="none" aria-hidden="true" className="shrink-0 text-[#e7c68c]">
                <circle cx="23" cy="33" r="15" stroke="currentColor" strokeWidth="1.5"/><circle cx="41" cy="33" r="15" stroke="currentColor" strokeWidth="1.5"/>
                <path d="M32 6v10M27 11h10M12 12l4 4M52 12l-4 4" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
                <path d="M12 33l5 8 6-14 6 14 5-8" stroke="currentColor" strokeWidth="1.3" strokeLinejoin="round"/>
              </svg>
              <span className="flex flex-col"><span className="font-serif text-[25px] leading-none tracking-[.13em] text-[#fff7e9] sm:text-[30px]">WEDDING</span><span className="mt-1 flex items-center gap-1 text-[9px] uppercase tracking-[.18em] text-[#d8c6ae]">BY <Image src="/wolnaa-logo.png" alt="WOLNAA" width={95} height={35} className="h-4 w-auto object-contain"/></span></span>
            </Link>
            <nav className="flex items-center gap-3 text-xs font-semibold sm:gap-6 sm:text-sm" aria-label={lang === "de" ? "Navigation" : "Навигация"}>
              <a href="#wedding-events" className="hidden text-[#f4e8d6] hover:text-[#e7c68c] sm:inline">{t.events}</a>
              <a href="#wedding-about" className="hidden text-[#f4e8d6] hover:text-[#e7c68c] lg:inline">{t.about}</a>
              <Link href="/" className="hidden text-[#d2c2b3] hover:text-white lg:inline">WOLNAA</Link>
              <div className="flex border border-white/25 p-1" aria-label={lang==="de"?"Sprache":"Язык"}>
                {(["de","ru"] as const).map(value => <button key={value} type="button" aria-pressed={lang===value} onClick={()=>selectLang(value)} className={"px-2.5 py-1.5 text-xs font-bold transition " + (lang===value?"bg-[#e7c68c] text-[#15100f]":"text-white hover:bg-white/10")}>{value.toUpperCase()}</button>)}
              </div>
              <a href="#wedding-events" className="border border-[#e7c68c] bg-[#e7c68c] px-4 py-2.5 font-bold text-[#15100f] transition hover:bg-[#fff0ce]">{lang==="de"?"TICKETS":"БИЛЕТЫ"}</a>
            </nav>
          </div>
        </header>
        <section className="mx-auto flex min-h-[680px] max-w-[1440px] flex-col justify-end px-5 pb-20 pt-48 sm:px-10 md:min-h-[740px] md:justify-center md:pb-24 md:pt-24 lg:px-14">
          <div className="max-w-[760px]">
            <p className="mb-6 flex items-center gap-3 text-[11px] font-bold uppercase tracking-[.25em] text-[#e7c68c] sm:text-xs"><span className="h-px w-9 bg-[#e7c68c]"/>{t.eyebrow}</p>
            <h1 className="text-[clamp(3.2rem,7.8vw,7.5rem)] font-black leading-[.92] tracking-[-.045em] text-white">{t.hero1}<span className="mt-2 block font-serif italic font-normal tracking-[-.06em] text-[#e7c68c]">{t.hero2}</span></h1>
            <p className="mt-7 max-w-[540px] text-base leading-relaxed text-[#f5eae0] sm:text-lg">{t.intro}</p>
            <div className="mt-8 flex flex-wrap items-center gap-4">
              <a href="#wedding-events" className="inline-flex min-h-14 items-center justify-center bg-[#e7c68c] px-7 text-sm font-bold uppercase tracking-wide text-[#15100f] shadow-lg transition hover:bg-[#fff0ce]">{t.cta}<span aria-hidden="true" className="ml-5 text-lg">↗</span></a>
              <a href="#wedding-about" className="inline-flex min-h-14 items-center border border-white/40 px-6 text-sm font-semibold text-white transition hover:bg-white/15">{t.about}</a>
            </div>
            <p className="mt-5 text-xs text-[#e2d3c6] sm:text-sm">{t.note}</p>
          </div>
          <a href={"https://www.pexels.com/photo/"+pictures[1].page+"/"} target="_blank" rel="noopener noreferrer" className="absolute bottom-4 right-5 text-[10px] text-white/70">Pexels · {pictures[1].author}</a>
        </section>
      </div>
      <div className="border-y border-[#cba775]/35 bg-[#251815] px-5 py-5">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-center gap-x-8 gap-y-3 text-center text-[11px] font-semibold uppercase tracking-[.19em] text-[#e7c68c] sm:text-xs">
          {(lang==="de"?["Wedding Party","Russische Vibes","Keine Verpflichtungen","Eine unvergessliche Nacht"]:["Свадебная вечеринка","Русские вайбы","Без обязательств","Незабываемая ночь"]).map((label,i)=><span key={label} className="flex items-center gap-6">{i>0&&<span aria-hidden="true" className="text-[#d5a676]">✦</span>}{label}</span>)}
        </div>
      </div>

      <section id="wedding-events" className="scroll-mt-6 bg-[#0c0b0b] px-5 py-16 text-[#fff9f0] md:px-10 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#e2bd91]">{t.upcoming}</p>
          <h2 className="mt-3 max-w-4xl text-4xl font-bold tracking-tight md:text-6xl">{t.upcomingTitle}</h2>
          {status === "loading" || !now ? <p role="status" className="mt-8 text-[#e6d5c6]">{t.loading}</p> : status==="error" ? <div role="alert" className="mt-8"><p>{t.error}</p><button onClick={()=>setRetry(x=>x+1)} className="mt-4 rounded-full border border-[#e2bd91] px-5 py-3">{t.retry}</button></div> : upcoming.length===0 ? (
            <div className="relative mt-9 overflow-hidden border border-[#e2bd91]/35 bg-[radial-gradient(ellipse_at_top_right,#3d2620_0%,#181313_45%,#100e0e_100%)] px-7 py-14 text-center md:py-20">
              <span aria-hidden="true" className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-[#e7c68c]/50 text-3xl text-[#e7c68c]">✉</span>
              <h3 className="mt-5 text-3xl font-bold">{t.emptyTitle}</h3>
              <p className="mx-auto mt-4 max-w-lg text-[#e6d5c6]">{t.empty}</p>
              <a href="https://www.instagram.com/wolnaa_event" target="_blank" rel="noopener noreferrer" className="mt-6 inline-block bg-[#e7c68c] px-6 py-3 font-bold text-[#30221f]">{t.follow}</a>
            </div>
          ) : <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map(event => {
              const closed = event.salesClosed || eventTiming({...event},now).salesClosed;
              return <article key={event.id} className="group overflow-hidden border border-[#e7c68c]/25 bg-[#171312] transition hover:border-[#e7c68c]/70">
                {event.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={event.image_url} alt={event.title} className="aspect-[4/5] w-full object-contain bg-black" loading="lazy" />
                )}
                <div className="p-6"><p className="text-sm text-[#e2bd91]">{dateLabel(event.date)} {event.time}</p><h3 className="mt-2 text-2xl font-bold">{event.title}</h3><p className="mt-2 text-[#e6d5c6]">{[event.city,event.location].filter(Boolean).join(" · ")}</p>
                  <p className="mt-5 font-bold text-[#e2bd91]">{closed?t.closed:event.soldOut?t.sold:event.activePrice!==undefined?t.from+" "+new Intl.NumberFormat(lang==="de"?"de-DE":"ru-RU",{style:"currency",currency:"EUR"}).format(event.activePrice):""}</p>
                  <Link href={"/event/"+encodeURIComponent(event.slug)} className="mt-5 inline-block bg-[#e7c68c] px-5 py-3 text-sm font-bold text-[#30221f]">{closed || event.soldOut || !event.available?t.details:t.tickets}</Link>
                </div>
              </article>;
            })}
          </div>}
        </div>
      </section>

      <section id="wedding-about" className="scroll-mt-6 border-y border-[#e7c68c]/20 bg-[#f7efe3] text-[#251815]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-5 py-16 md:grid-cols-2 md:px-10 md:py-24">
          <div className="relative">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo(pictures[2].id,1200)} alt={pictures[2].alt[lang]} referrerPolicy="no-referrer" loading="lazy" className="aspect-[4/5] w-full object-cover sm:aspect-[5/4] md:aspect-[4/5]" />
            <div className="absolute -bottom-4 right-3 border border-[#e7c68c] bg-[#251815] px-6 py-4 text-center text-[#e7c68c]"><span className="block font-serif text-2xl italic sm:text-3xl">Say yes.</span><span className="text-[10px] uppercase tracking-[.18em]">To the party.</span></div>
            <a href={"https://www.pexels.com/photo/"+pictures[2].page+"/"} target="_blank" rel="noopener noreferrer" className="absolute bottom-2 left-2 bg-black/65 px-2 py-1 text-[10px] text-white">Pexels · {pictures[2].author}</a>
          </div>
          <div className="md:pl-7">
            <p className="mb-4 text-xs font-bold uppercase tracking-[.24em] text-[#934e42]">{lang==="de"?"Ein ganz besonderes Event":"Особенное событие"}</p>
            <h2 className="font-serif text-5xl leading-[1.04] tracking-tight md:text-6xl">{t.concept}</h2>
            <p className="mt-6 text-lg leading-relaxed text-[#65504a]">{t.conceptText}</p>
            <div className="mt-8 divide-y divide-[#c5aa92]/60 border-y border-[#c5aa92]/60">
              {t.cards.map(([title,description],i) => <article key={i} className="flex gap-5 py-5"><span aria-hidden="true" className="mt-1 font-serif text-2xl text-[#934e42]">0{i+1}</span><div><h3 className="text-xl font-bold">{title}</h3><p className="mt-1 text-sm leading-relaxed text-[#65504a]">{description}</p></div></article>)}
            </div>
          </div>
        </div>
      </section>
      <section className="relative isolate overflow-hidden bg-[#251815] px-5 py-24 text-center md:py-32">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={photo(pictures[0].id,1400)} alt={pictures[0].alt[lang]} referrerPolicy="no-referrer" loading="lazy" className="absolute inset-0 -z-20 h-full w-full object-cover object-[50%_42%]" />
        <div className="absolute inset-0 -z-10 bg-black/75" aria-hidden="true"/>
        <p className="text-xs font-bold uppercase tracking-[.24em] text-[#e7c68c]">WEDDING · BY WOLNAA</p>
        <h2 className="mx-auto mt-5 max-w-4xl font-serif text-5xl italic leading-tight text-white md:text-7xl">{lang==="de"?"Die einzige Hochzeit, bei der du nichts unterschreiben musst.":"Единственная свадьба, где не нужно расписываться."}</h2>
        <a href="#wedding-events" className="mt-8 inline-block bg-[#e7c68c] px-7 py-4 text-sm font-bold uppercase text-[#15100f] hover:bg-[#fff0ce]">{t.cta} ↗</a>
      </section>
      <section className="border-t border-[#e7c68c]/20 bg-[#100e0e] px-5 py-16 md:px-10 md:py-24"><div className="mx-auto grid max-w-6xl gap-10 md:grid-cols-[.8fr_1.2fr]">
        <div><p className="mb-3 text-xs font-bold uppercase tracking-[.24em] text-[#e7c68c]">FAQ</p><h2 className="text-4xl font-bold leading-tight tracking-tight md:text-5xl">{t.faqTitle}</h2></div>
        <div className="border-t border-[#e7c68c]/25">{t.faq.map(([q,a]) => <details key={q} className="group border-b border-[#e7c68c]/25 py-5"><summary className="flex cursor-pointer list-none items-center justify-between gap-5 text-lg font-semibold [&::-webkit-details-marker]:hidden">{q}<span aria-hidden="true" className="text-2xl font-light text-[#e7c68c] group-open:rotate-45">+</span></summary><p className="mt-4 leading-relaxed text-[#cbbbae]">{a}</p></details>)}</div>
      </div></section>

      <footer className="border-t border-white/10 bg-[#080707] px-5 py-10 text-sm text-[#e6d5c6]"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5">
        <Link href="/" aria-label={t.back}><Image src="/wolnaa-logo.png" alt="WOLNAA" width={150} height={60} className="h-auto w-28 object-contain"/></Link>
        <div className="flex flex-wrap gap-4">
          <a href="mailto:kontakt@wolnaa.de">{t.contact}</a>
          {t.legal.map((label,i)=>i===1 || i===2 ? <Link key={i} href={i===1?"/datenschutz":"/agb"}>{label}</Link> : <button key={i} onClick={()=>{setLegalText(null);setLegal(i);}} className="hover:underline">{label}</button>)}
          <button onClick={()=>window.dispatchEvent(new Event("wolnaa-open-cookie-settings"))}>{t.cookie}</button>
        </div>
        <a href={"https://www.pexels.com/photo/"+pictures[0].page+"/"} target="_blank" rel="noopener noreferrer">{t.photos} · Pexels</a>
      </div></footer>
      {legal!==null && <div role="dialog" aria-modal="true" aria-labelledby="wedding-legal-title" className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" onClick={()=>setLegal(null)}>
        <div className="max-h-[85vh] w-full max-w-2xl overflow-auto rounded-2xl bg-[#fff9f0] p-6 text-[#29211f]" onClick={e=>e.stopPropagation()} onKeyDown={e=>{if(e.key==="Escape")setLegal(null);}}>
          <button autoFocus onClick={()=>setLegal(null)} className="float-right rounded-full border border-[#d8c7b9] px-4 py-2">{t.close}</button>
          <h2 id="wedding-legal-title" className="mb-5 text-2xl font-bold">{t.legal[legal]}</h2><p className="whitespace-pre-wrap leading-relaxed">{legalText===null?t.legalLoading:legalText||t.legalError}</p>
        </div>
      </div>}
      <CookieBanner lang={lang}/>
    </main>
  );
}
