import Faq from "./Faq";
import Header from "./Header";
import Reveal from "./Reveal";

const FEATURES = [
  {
    title: "Нотатки та списки",
    text: "Створюй списки справ, став галочки й відстежуй прогрес виконання в реальному часі.",
    icon: <><path d="M6 3h9l5 5v13H6z" /><path d="M14 3v5h5" /><path d="M9 13h6M9 17h6" /></>,
  },
  {
    title: "Глосарій знань",
    text: "Зберігай терміни й пояснення, познач категорію та пріоритет, повторюй через флеш‑картки.",
    icon: <><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" /><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" /></>,
  },
  {
    title: "Календар подій",
    text: "Плануй події, задавай час початку й кінця, додавай локацію та нагадування.",
    icon: <><rect x="3" y="5" width="18" height="16" rx="3" /><path d="M3 10h18M8 3v4M16 3v4" /></>,
  },
  {
    title: "Особистий профіль",
    text: "Налаштуй сповіщення, підказки та зовнішній вигляд інтерфейсу під себе.",
    icon: <><circle cx="12" cy="8" r="3.4" /><path d="M5 20c0-3.6 3.1-6.2 7-6.2s7 2.6 7 6.2" /></>,
  },
];

const REASONS = [
  ["Просто", "Чистий інтерфейс без зайвих кнопок — усе потрібне на видноті, нічого не заважає."],
  ["Швидко", "Додай нотатку, термін чи подію за кілька секунд — і повертайся до справ."],
  ["Все разом", "Списки, знання й розклад в одному застосунку — не потрібно перемикатись між сервісами."],
];

function Check() {
  return <svg viewBox="0 0 24 24"><path d="M20 6 9 17l-5-5" /></svg>;
}

export default function LandingPage() {
  return (
    <>
      <div className="glow glow-a" />
      <div className="glow glow-b" />
      <Header />

      <header className="hero">
        <div className="wrap hero-grid">
          <div>
            <div className="eyebrow"><span className="dot" aria-hidden="true" />Нотатки, глосарій і календар — разом</div>
            <h1>Все важливе для твого дня —<br />в одному місці</h1>
            <p className="lead">Notes Planner допомагає нічого не забувати: записуй справи у списки, вивчай терміни через флеш‑картки й плануй тиждень у зручному календарі.</p>
            <div className="hero-actions">
              <a className="btn btn-primary" href="/login">Почати безкоштовно →</a>
              <a className="btn btn-ghost" href="#features">Переглянути можливості</a>
            </div>
            <div className="hero-note">Без встановлення. Працює просто в браузері.</div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="mock-card mc-list">
              <div className="mc-title">Цей тиждень <span>3/5</span></div>
              <div className="mc-row done"><div className="mc-box"><Check /></div><span>Підготувати презентацію</span></div>
              <div className="mc-row done"><div className="mc-box"><Check /></div><span>Купити продукти</span></div>
              <div className="mc-row anim"><div className="mc-box"><Check /></div><span>Подзвонити батькам</span></div>
              <div className="mc-row"><div className="mc-box" /><span style={{ color: "var(--text-1)" }}>Дописати нотатки</span></div>
            </div>
            <div className="mock-card mc-glossary">
              <div className="mc-title">Глосарій</div>
              <div className="mc-term">MVP</div>
              <div className="mc-def">Minimum Viable Product — мінімальна робоча версія продукту.</div>
              <span className="mc-chip">Продукт · Високий</span>
            </div>
            <div className="mock-card mc-progress">
              <div className="mc-title">Прогрес списків</div>
              <div className="val">72%</div>
              <div style={{ fontSize: 12, color: "var(--text-2)" }}>Виконано на цьому тижні</div>
              <div className="mc-track"><div className="mc-fill" /></div>
            </div>
          </div>
        </div>
      </header>

      <main>
        <section className="section" id="features">
          <div className="wrap">
            <Reveal className="section-head">
              <h2>Все, що потрібно для організованого дня</h2>
              <p>Чотири інструменти, які працюють разом, а не поодинці.</p>
            </Reveal>
            <div className="features-grid">
              {FEATURES.map((feature) => (
                <Reveal key={feature.title} className="feature-card">
                  <div className="feature-icon" aria-hidden="true">
                    <svg className="icon" viewBox="0 0 24 24">{feature.icon}</svg>
                  </div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="why">
          <div className="wrap">
            <Reveal className="section-head">
              <h2>Чому Notes Planner</h2>
              <p>Мінімум зайвого — максимум зосередження на справах.</p>
            </Reveal>
            <div className="why-grid">
              {REASONS.map(([title, text], index) => (
                <Reveal key={title} className="why-item">
                  <div className="why-num">0{index + 1}</div>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="faq">
          <div className="wrap">
            <Reveal className="section-head">
              <h2>Часті запитання</h2>
              <p>Не знайшов відповіді — просто спробуй, це займе хвилину.</p>
            </Reveal>
            <Faq />
          </div>
        </section>

        <section className="section">
          <div className="wrap">
            <Reveal className="cta-panel">
              <h2>Готові організувати свій день?</h2>
              <p>Створіть перший список за хвилину — реєстрація безкоштовна.</p>
              <a className="btn btn-primary" href="/login">Реєстрація →</a>
            </Reveal>
          </div>
        </section>
      </main>

      <footer>
        <div className="wrap">
          <div className="f-brand">Notes Planner</div>
          <div className="f-note">© 2026 Notes Planner. Всі права захищено.</div>
        </div>
      </footer>
    </>
  );
}
