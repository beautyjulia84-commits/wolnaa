"use client";

import Link from "next/link";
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
    <main lang={lang} className="min-h-screen bg-[#fff9f0] text-[#29211f] [font-family:var(--font-body),sans-serif]">
      <header className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-5 py-5 md:px-10">
        <Link href="/" className="text-xs font-bold uppercase tracking-[.15em] text-[#71513e]">{t.back}</Link>
        <nav className="flex items-center gap-4 text-sm font-bold" aria-label={lang === "de" ? "Navigation" : "Навигация"}>
          <a href="#wedding-events" className="hover:underline">{t.events}</a>
          <a href="#wedding-about" className="hidden sm:inline hover:underline">{t.about}</a>
          <div className="flex rounded-full border border-[#cbb8aa] p-1" aria-label={lang==="de"?"Sprache":"Язык"}>
            {(["de","ru"] as const).map(value => <button key={value} type="button" aria-pressed={lang===value} onClick={()=>selectLang(value)} className={"rounded-full px-3 py-1 text-xs " + (lang===value?"bg-[#29211f] text-white":"text-[#29211f]")}>{value.toUpperCase()}</button>)}
          </div>
        </nav>
      </header>

      <section className="mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 pt-8 md:grid-cols-[1.05fr_.95fr] md:px-10 md:pb-20">
        <div>
          <p className="mb-5 text-xs font-bold uppercase tracking-[.22em] text-[#a33c36]">{t.eyebrow}</p>
          <h1 className="text-6xl font-black leading-[.94] tracking-tight sm:text-7xl lg:text-8xl">{t.hero1}<span className="mt-2 block font-serif italic font-normal text-[#a33c36]">{t.hero2}</span></h1>
          <p className="mt-7 max-w-xl text-lg leading-relaxed text-[#65504a] md:text-xl">{t.intro}</p>
          <a href="#wedding-events" className="mt-8 inline-flex rounded-full bg-[#a33c36] px-7 py-4 font-bold text-white shadow-lg transition hover:bg-[#842d29]">{t.cta} <span aria-hidden="true" className="ml-4">↗</span></a>
          <p className="mt-5 text-sm text-[#71513e]">{t.note}</p>
        </div>
        <figure className="relative min-h-[360px] overflow-hidden rounded-t-[48%] rounded-b-2xl bg-[#e8d8c6] md:min-h-[520px]">
          {/* Pexels illustrative stock photo, not an actual WOLNAA event. */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photo(pictures[0].id,1200)} alt={pictures[0].alt[lang]} referrerPolicy="no-referrer" className="absolute inset-0 h-full w-full object-cover" />
          <figcaption className="absolute bottom-3 right-3 rounded bg-black/65 px-2 py-1 text-xs text-white">Pexels · {pictures[0].author}</figcaption>
        </figure>
      </section>

      <section id="wedding-events" className="scroll-mt-6 bg-[#30221f] px-5 py-16 text-[#fff9f0] md:px-10 md:py-24">
        <div className="mx-auto max-w-6xl">
          <p className="text-xs font-bold uppercase tracking-[.22em] text-[#e2bd91]">{t.upcoming}</p>
          <h2 className="mt-3 text-4xl font-black tracking-tight md:text-6xl">{t.upcomingTitle}</h2>
          {status === "loading" || !now ? <p role="status" className="mt-8 text-[#e6d5c6]">{t.loading}</p> : status==="error" ? <div role="alert" className="mt-8"><p>{t.error}</p><button onClick={()=>setRetry(x=>x+1)} className="mt-4 rounded-full border border-[#e2bd91] px-5 py-3">{t.retry}</button></div> : upcoming.length===0 ? (
            <div className="mt-9 rounded-2xl border border-[#e2bd91]/40 bg-white/5 px-7 py-12 text-center md:py-16">
              <span aria-hidden="true" className="text-5xl">💌</span>
              <h3 className="mt-5 text-3xl font-bold">{t.emptyTitle}</h3>
              <p className="mx-auto mt-4 max-w-lg text-[#e6d5c6]">{t.empty}</p>
              <a href="https://www.instagram.com/wolnaa_event" target="_blank" rel="noopener noreferrer" className="mt-6 inline-block rounded-full bg-[#e2bd91] px-6 py-3 font-bold text-[#30221f]">{t.follow}</a>
            </div>
          ) : <div className="mt-9 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {upcoming.map(event => {
              const closed = event.salesClosed || eventTiming({...event},now).salesClosed;
              return <article key={event.id} className="overflow-hidden rounded-2xl border border-white/15 bg-white/5">
                {event.image_url && (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={event.image_url} alt={event.title} className="aspect-[4/5] w-full object-contain" loading="lazy" />
                )}
                <div className="p-6"><p className="text-sm text-[#e2bd91]">{dateLabel(event.date)} {event.time}</p><h3 className="mt-2 text-2xl font-bold">{event.title}</h3><p className="mt-2 text-[#e6d5c6]">{[event.city,event.location].filter(Boolean).join(" · ")}</p>
                  <p className="mt-5 font-bold text-[#e2bd91]">{closed?t.closed:event.soldOut?t.sold:event.activePrice!==undefined?t.from+" "+new Intl.NumberFormat(lang==="de"?"de-DE":"ru-RU",{style:"currency",currency:"EUR"}).format(event.activePrice):""}</p>
                  <Link href={"/event/"+encodeURIComponent(event.slug)} className="mt-5 inline-block rounded-full bg-[#e2bd91] px-5 py-3 text-sm font-bold text-[#30221f]">{closed || event.soldOut || !event.available?t.details:t.tickets}</Link>
                </div>
              </article>;
            })}
          </div>}
        </div>
      </section>

      <section id="wedding-about" className="mx-auto max-w-7xl scroll-mt-6 px-5 py-16 md:px-10 md:py-24">
        <h2 className="max-w-3xl text-4xl font-black tracking-tight md:text-6xl">{t.concept}</h2>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-[#65504a]">{t.conceptText}</p>
        <div className="mt-9 grid gap-5 md:grid-cols-3">
          {t.cards.map(([title,description],i) => <article key={i} className="rounded-2xl border border-[#d8c7b9] bg-[#fffdf8] p-6"><span aria-hidden="true" className="text-3xl">{["💍","🥂","🪩"][i]}</span><h3 className="mt-5 text-2xl font-bold text-[#a33c36]">{title}</h3><p className="mt-3 text-[#65504a]">{description}</p></article>)}
        </div>
        <div className="mt-8 grid grid-cols-2 gap-4 md:gap-6">
          {pictures.slice(1).map(p => <figure key={p.id} className="overflow-hidden rounded-2xl bg-[#e8d8c6]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={photo(p.id,1000)} alt={p.alt[lang]} referrerPolicy="no-referrer" loading="lazy" className="aspect-[4/5] w-full object-cover md:aspect-[4/3]" />
            <figcaption className="px-3 py-2 text-xs text-[#65504a]"><a href={"https://www.pexels.com/photo/"+p.page+"/"} target="_blank" rel="noopener noreferrer">Pexels · {p.author}</a></figcaption>
          </figure>)}
        </div>
      </section>

      <section className="border-t border-[#d8c7b9] px-5 py-16 md:px-10"><div className="mx-auto max-w-3xl">
        <h2 className="mb-8 text-4xl font-black tracking-tight">{t.faqTitle}</h2>
        {t.faq.map(([q,a]) => <details key={q} className="border-b border-[#d8c7b9] py-5"><summary className="cursor-pointer text-lg font-bold">{q}</summary><p className="mt-3 leading-relaxed text-[#65504a]">{a}</p></details>)}
      </div></section>

      <footer className="bg-[#30221f] px-5 py-9 text-sm text-[#e6d5c6]"><div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-5">
        <Link href="/" className="font-bold text-white">WOLNAA</Link>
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
