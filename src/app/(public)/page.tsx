import type { ReactNode } from "react";
import { AudioLines, Beer, CalendarDays, Check, Clock3, FolderOpen, Globe2, MapPin, MessageCircle, Mic, Play, UsersRound, Video, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ApplicationForm } from "./application-form";

const activities = [
  { title: "Ciberbirras online", detail: "Martes y miércoles a las 18:00. Trae lo que estés bebiendo y lo que te ronde la cabeza.", Icon: Beer },
  { title: "Quedadas en persona", detail: "Una vez al mes cambiamos la pantalla por una mesa de verdad.", Icon: MapPin },
  { title: "Jueves de cosas", detail: "Charlas de gente del bar sobre lo que sabe hacer. Las grabamos para que puedas verlas a tu ritmo.", Icon: Video },
  { title: "Grupos de WhatsApp", detail: "Para las dudas de hoy, los memes de siempre y las conversaciones que siguen después de la caña.", Icon: MessageCircle },
  { title: "El Cajón / Recursos", detail: "Herramientas, plantillas y cosas que a alguien del bar ya le han ahorrado un rato.", Icon: FolderOpen },
  { title: "Podcast de Cybeertalks", detail: "Tres personas del bar se sientan a hablar de un tema. Cada capítulo cambia la mesa.", Icon: Mic },
];

const fit = [
  "Eres autónomo o tienes una pyme y curras desde casa.",
  "Echas de menos hablar con gente que entiende tu día a día.",
  "Te apetece compartir lo que sabes y preguntar lo que te falta.",
  "Puedes sacar un rato para participar y conocer a los demás.",
  "Te tomas en serio tu trabajo y con humor casi todo lo demás.",
];

const notFit = [
  "Vienes a captar clientes o a vender en el primer mensaje.",
  "Quieres acumular contactos sin conocer a nadie.",
  "Buscas un gurú con la fórmula para facturar seis cifras.",
  "Prefieres mirar desde fuera y nunca participar.",
  "Necesitas corbata, agenda y acta para tomarte una caña.",
];

const steps = [
  { title: "Rellenas el formulario", detail: "Cuéntanos a qué te dedicas y qué te ha traído hasta el bar." },
  { title: "Hablamos contigo", detail: "Una charla para conocernos y ver si te apetece sentarte a la mesa." },
  { title: "Periodo de prueba", detail: "Tienes 30 días para pasarte por el bar y ver si encajas con el grupo." },
];

function SectionTitle({ children }: { children: ReactNode }) {
  return <h2 className="font-heading text-3xl leading-tight font-extrabold tracking-[-0.045em] sm:text-5xl">{children}</h2>;
}

export default function LandingPage() {
  const podcastUrl = process.env.PODCAST_YOUTUBE_URL || "https://www.youtube.com/results?search_query=Cybeertalks+podcast";

  return (
    <>
      <section className="hero-glow border-b border-white/10">
        <div className="shell grid items-center gap-12 py-16 sm:py-24 lg:grid-cols-[1.14fr_0.86fr] lg:gap-14 lg:py-28">
          <div>
            <p className="inline-flex rounded-full border border-primary/25 bg-primary/10 px-4 py-2 text-sm font-medium text-primary">· cañas, charlas y cero corbatas ·</p>
            <h1 className="mt-6 max-w-3xl font-heading text-[clamp(2.85rem,6.1vw,5.55rem)] leading-[1.05] font-extrabold tracking-[-0.075em]">
              El bar virtual de los <span className="text-primary">emprendedores.</span>
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
              Para autónomos y pymes que curran desde casa y echan de menos algo tan sencillo como echar una caña con gente que entiende su día a día.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild className="h-12 px-6"><a href="#solicitud">Pedir entrada</a></Button>
              <Button asChild variant="outline" className="h-12 border-white/15 bg-white/5 px-6"><a href="#que-es">Qué es esto</a></Button>
            </div>
          </div>
          <div className="community-preview relative rounded-3xl border border-white/15 p-5 shadow-[0_28px_80px_#050613a6] sm:p-7">
            <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
              <p className="flex items-center gap-2 font-heading text-sm font-bold"><span className="size-2 rounded-full bg-primary" /> El bar virtual</p>
              <span className="text-xs text-muted-foreground">Vista de ejemplo</span>
            </div>
            <div className="mt-5 flex items-center gap-4 rounded-xl border border-primary/25 bg-primary/10 p-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary text-primary-foreground"><Beer size={25} aria-hidden /></span>
              <div>
                <p className="text-sm text-primary">Próxima Ciberbirra</p>
                <p className="mt-1 font-heading text-lg font-bold">Martes y miércoles</p>
                <p className="mt-1 flex items-center gap-1.5 text-sm text-muted-foreground"><Clock3 size={14} aria-hidden /> 18:00 · hora peninsular</p>
              </div>
            </div>
            <div className="mt-4 rounded-xl border border-white/10 bg-background/55 p-4">
              <div className="flex items-center justify-between gap-2">
                <p className="flex items-center gap-2 text-sm font-semibold"><UsersRound size={17} className="text-primary" aria-hidden /> Miembros activos</p>
                <span className="font-heading text-xl font-extrabold">~80</span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">Madrid · Barcelona · Lanzarote · Toronto · Nápoles</p>
            </div>
          </div>
        </div>
      </section>

      <section id="que-es" className="shell grid gap-7 py-16 sm:py-22 lg:grid-cols-[0.86fr_1.14fr]">
        <div>
          <p className="mb-3 text-sm font-semibold text-primary">Qué es Cybeertalks</p>
          <SectionTitle>Esto no es networking.</SectionTitle>
        </div>
        <div className="space-y-4 text-lg leading-relaxed text-muted-foreground">
          <p>Le decimos <strong className="font-semibold text-white">la secta empresarial</strong>. Somos unos 80 entre Madrid, Barcelona, Lanzarote, Toronto y Nápoles. Cada cual con su negocio, sus marrones y su manera de tirar para adelante.</p>
          <p>A veces hablamos de presupuestos, clientes y facturas. Otras, de que llevamos tres días sin salir de casa. Nos pasamos por el bar para escucharnos, echarnos un cable y reírnos un rato.</p>
          <p className="flex items-center gap-2 text-sm text-primary"><Globe2 size={17} aria-hidden /> Cinco ciudades, una misma barra.</p>
        </div>
      </section>

      <section id="que-hacemos" className="border-y border-white/10 bg-white/[0.025]">
        <div className="shell py-16 sm:py-22">
          <SectionTitle>Qué pasa en el bar</SectionTitle>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {activities.map(({ title, detail, Icon }, index) => (
              <article key={title} className={`glass p-6 transition-colors hover:border-primary/40 motion-safe:transition motion-safe:hover:-translate-y-1 ${index === 0 || index === 5 ? "lg:col-span-2" : ""}`}>
                <span className="grid size-11 place-items-center rounded-xl border border-primary/15 bg-primary/10 text-primary"><Icon size={22} aria-hidden /></span>
                <h3 className="mt-5 font-heading text-xl font-bold">{title}</h3>
                <p className="mt-2 max-w-md leading-relaxed text-muted-foreground">{detail}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section id="para-quien" className="shell py-16 sm:py-22">
        <SectionTitle>¿Es tu sitio?</SectionTitle>
        <div className="mt-8 grid gap-4 md:grid-cols-2">
          <article className="glass border-emerald-300/25 p-6 sm:p-8">
            <h3 className="font-heading text-2xl font-bold text-emerald-300">Para quién sí</h3>
            <ul className="mt-5 space-y-4">{fit.map((item) => <li key={item} className="flex gap-3 text-muted-foreground"><Check size={18} className="mt-1 shrink-0 text-emerald-300" aria-hidden />{item}</li>)}</ul>
          </article>
          <article className="glass border-rose-300/25 p-6 sm:p-8">
            <h3 className="font-heading text-2xl font-bold text-rose-300">Para quién no</h3>
            <ul className="mt-5 space-y-4">{notFit.map((item) => <li key={item} className="flex gap-3 text-muted-foreground"><X size={18} className="mt-1 shrink-0 text-rose-300" aria-hidden />{item}</li>)}</ul>
          </article>
        </div>
      </section>

      <section id="podcast" className="shell">
        <div className="podcast-glow grid items-center gap-7 rounded-3xl border border-primary/20 p-7 sm:p-12 lg:grid-cols-[1fr_auto]">
          <div>
            <p className="mb-3 text-sm font-semibold text-primary">Podcast de Cybeertalks</p>
            <SectionTitle>Un tema. Tres curros.<br />Cero expertos oficiales.</SectionTitle>
            <ul className="mt-6 flex flex-wrap gap-2">
              {["30 minutos", "Rotamos cada capítulo", "Sin presentador"].map((item) => <li key={item} className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-sm text-muted-foreground">{item}</li>)}
            </ul>
            <Button asChild className="mt-7 gap-2"><a href={podcastUrl}><Play size={16} aria-hidden /> {process.env.PODCAST_YOUTUBE_URL ? "Ver en YouTube" : "Buscar en YouTube"}</a></Button>
          </div>
          <div className="hidden items-center justify-center rounded-full border border-primary/25 bg-primary/5 p-10 text-primary lg:flex" aria-hidden>
            <AudioLines size={92} strokeWidth={1.1} />
          </div>
        </div>
      </section>

      <section id="como-entrar" className="shell py-16 sm:py-22">
        <SectionTitle>Cómo se entra</SectionTitle>
        <ol className="mt-8 grid gap-4 md:grid-cols-3">
          {steps.map(({ title, detail }, index) => (
            <li key={title} className="glass p-6">
              <p className="font-heading text-3xl font-extrabold text-primary">{String(index + 1).padStart(2, "0")}</p>
              <h3 className="mt-4 font-heading text-xl font-bold">{title}</h3>
              <p className="mt-2 leading-relaxed text-muted-foreground">{detail}</p>
            </li>
          ))}
        </ol>
      </section>

      <section id="solicitud" className="border-t border-white/10 bg-white/[0.025]">
        <div className="shell grid items-start gap-8 py-16 sm:py-22 lg:grid-cols-[0.8fr_1.2fr] lg:gap-14">
          <div>
            <SectionTitle>Pide tu primera caña</SectionTitle>
            <p className="mt-4 max-w-md text-lg leading-relaxed text-muted-foreground">Cuéntanos un poco de ti. Te escribiremos por email para ponerle fecha a una charla.</p>
            <p className="mt-6 flex items-center gap-2 text-sm text-primary"><CalendarDays size={18} aria-hidden /> Prueba de 30 días si te invitamos.</p>
          </div>
          <ApplicationForm />
        </div>
      </section>
    </>
  );
}
