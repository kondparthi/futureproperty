import React, { useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { ChevronRight, ChevronDown, CheckCircle2, Layers } from "lucide-react";
import { getProjectBySlug, PROJECTS, IMG } from "../data/projects.js";
import { ClosingCTA } from "../components/Sections.jsx";

/* Converts an amenity/feature title into the same /icons/Title_With_Underscores.png
   convention used on the Home and About pages — e.g. "24/7 Security" becomes
   /icons/24_7_Security.png, "Kids' Play Area" becomes /icons/Kids_Play_Area.png.
   If a matching PNG isn't found in public/icons/, the icon is hidden gracefully
   rather than showing a broken image. */
function iconImgFor(title) {
  const clean = title
    .replace(/[/]/g, "_")
    .replace(/['’]/g, "")
    .replace(/&/g, "")
    .replace(/[^a-zA-Z0-9\s_+-]/g, "")
    .trim()
    .replace(/[\s-]+/g, "_");
  return `/icons/${clean}.png`;
}

/* Per-project layout image + brochure paths, following the file naming used in /public:
   Hill City      -> /projects/hillcity_layout.png , /pdf/Hill_City_brochures.pdf
   Srikara Homes  -> /projects/srikarahomes_layout.png , /pdf/Srikara_Homes_brochures.pdf
   A project can override either with `layout` / `brochure` in projects.js. */
const layoutFor = (p) => p.layout || `/projects/${p.slug.replace(/-/g, "")}_layout.png`;
const brochureFor = (p) => p.brochure || `/pdf/${p.name.trim().replace(/\s+/g, "_")}_brochures.pdf`;

function BrochureModal({ project, onClose }) {
  const [done, setDone] = useState(false);
  const [form, setForm] = useState({ name: "", phone: "", email: "", location: "" });
  const brochure = brochureFor(project);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = (e) => {
    e.preventDefault();
    // Open synchronously inside the click handler so browsers don't block the popup
    window.open(brochure, "_blank", "noopener");
    setDone(true);
  };

  const field = { width: "100%", padding: "12px 14px", border: "1px solid var(--line)", borderRadius: 3, fontFamily: "Poppins, sans-serif", fontSize: 14, boxSizing: "border-box" };
  const label = { display: "block", fontFamily: "Poppins, sans-serif", fontSize: 13, color: "var(--navy)", marginBottom: 6 };

  return (
    <div
      onClick={onClose}
      style={{ position: "fixed", inset: 0, background: "rgba(0,18,50,.65)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{ background: "#fff", borderRadius: 6, width: "100%", maxWidth: 460, maxHeight: "92vh", overflowY: "auto", padding: "32px 28px", position: "relative" }}
      >
        <button onClick={onClose} aria-label="Close" style={{ position: "absolute", top: 10, right: 14, background: "none", border: "none", fontSize: 26, lineHeight: 1, cursor: "pointer", color: "var(--navy)" }}>&times;</button>
        <h3 className="h3" style={{ marginTop: 0 }}>Download {project.name} Brochure</h3>
        {done ? (
          <div>
            <div style={{ padding: "18px 18px", background: "var(--cream)", borderLeft: "3px solid var(--red)", fontFamily: "Poppins, sans-serif", fontSize: 14, color: "var(--navy)", marginBottom: 18 }}>
              Thank you, {form.name}! Your brochure should have opened in a new tab.
            </div>
            <a href={brochure} target="_blank" rel="noopener noreferrer" download className="btn btn-primary" style={{ width: "100%", justifyContent: "center", boxSizing: "border-box" }}>
              View / Download Brochure
            </a>
          </div>
        ) : (
          <form onSubmit={submit}>
            <p style={{ fontFamily: "Poppins, sans-serif", fontSize: 13, color: "var(--gray)", marginTop: 0 }}>Share your details to view the brochure.</p>
            <div style={{ marginBottom: 14 }}><label style={label}>Name *</label><input style={field} type="text" placeholder="Enter your name" required value={form.name} onChange={set("name")} /></div>
            <div style={{ marginBottom: 14 }}><label style={label}>Phone Number *</label><input style={field} type="tel" placeholder="Enter your phone number" required pattern="[0-9+\-\s]{8,15}" title="Enter a valid phone number" value={form.phone} onChange={set("phone")} /></div>
            <div style={{ marginBottom: 14 }}><label style={label}>Email</label><input style={field} type="email" placeholder="Enter your email" value={form.email} onChange={set("email")} /></div>
            <div style={{ marginBottom: 20 }}><label style={label}>Location</label><input style={field} type="text" placeholder="Enter your location" value={form.location} onChange={set("location")} /></div>
            <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>Submit</button>
          </form>
        )}
      </div>
    </div>
  );
}

function ConnectivityListLocal({ items }) {
  if (!items || !items.length) return null;
  return (
    <div className="connect-list">
      {items.map((it, i) => (
        <div key={i} className="connect-row">
          {it.time && <div className="connect-time">{it.time}</div>}
          <div className="connect-place">{it.place}</div>
        </div>
      ))}
    </div>
  );
}

export default function ProjectPage() {
  const { slug } = useParams();
  const p = getProjectBySlug(slug);
  const [openFaq, setOpenFaq] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [showBrochure, setShowBrochure] = useState(false);
  const [layoutMissing, setLayoutMissing] = useState(false);

  React.useEffect(() => { setLayoutMissing(false); }, [slug]);

  if (!p) return <Navigate to="/" replace />;

  const amenities = [...(p.sectionAItems || []), ...(p.sectionBItems || [])];
  const mapQuery = encodeURIComponent(`${p.name}, ${p.location}`);

  const faqs = [
    { q: `Is ${p.name} approved?`, a: `${p.name} is backed by ${p.badges.join(", ")}.` },
    { q: `What type of property is ${p.name}?`, a: `${p.name} is a ${p.category.toLowerCase()} development — ${p.tagline}.` },
    {
      q: `Where is ${p.name} located?`,
      a: `${p.name} is located at ${p.location}.${p.connectivity[0] ? ` It's close to ${p.connectivity[0].place}${p.connectivity[1] ? `, and ${p.connectivity[1].place}` : ""}.` : ""}`,
    },
    { q: `How can I visit ${p.name}?`, a: `You can schedule a site visit through the enquiry form on this page, or reach our team via the Contact page.` },
  ];

  return (
    <div>
      {/* Hero */}
      <section className="hero" style={{ minHeight: "70vh" }}>
        <img className="hero-img" src={p.heroImg} alt={p.name} />
        <div className="hero-overlay" />
        <div className="container hero-content">
          <div className="hero-eyebrow">{p.category} &middot; {p.location}</div>
          <h1 className="hero-title">{p.name}</h1>
          <p className="hero-sub">{p.tagline}</p>
        </div>
      </section>

      {/* Breadcrumb + anchor tabs */}
      <div style={{ borderBottom: "1px solid var(--line)" }}>
        <div className="container" style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 12, padding: "16px 6%" }}>
          <div style={{ fontFamily: "Poppins", fontSize: 13, color: "var(--gray)", display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
            <Link to="/" style={{ color: "var(--gray)" }}>Home</Link><ChevronRight size={12} />
            <Link to="/#projects" style={{ color: "var(--gray)" }}>Projects</Link><ChevronRight size={12} />
            <span>{p.category}</span><ChevronRight size={12} />
            <span style={{ color: "var(--navy)" }}>{p.name}</span>
          </div>
          <div style={{ display: "flex", gap: 22, flexWrap: "wrap" }}>
            {["Overview", "Amenities", "Location", "Credentials", "FAQ"].map(t => (
              <a key={t} href={`#${t.toLowerCase()}`} style={{ fontFamily: "Poppins", fontSize: 13, color: "var(--navy)" }}>{t}</a>
            ))}
          </div>
        </div>
      </div>

      {/* Overview */}
      <section className="section" id="overview">
        <div className="container grid grid-2" style={{ alignItems: "center" }}>
          <div style={{ borderRadius: 4, overflow: "hidden" }}>
            <img src={p.heroImg} alt={p.name} style={{ width: "100%", height: 340, objectFit: "cover", display: "block" }} />
          </div>
          <div>
            <div className="eyebrow">{p.introEyebrow || "Project Overview"}</div>
            <h2 className="h2">{p.introTitle}</h2>
            {p.introParagraphs.map((t, i) => <p key={i} className="lead">{t}</p>)}
            <div className="badge-row">
              {p.badges.map((b, i) => <span key={i} className="badge">{b}</span>)}
            </div>
            <div className="btn-row">
              <Link to="/contact" className="btn btn-primary">Enquire Now</Link>
              <a href="#location" className="btn btn-outline">View Location</a>
              <button type="button" onClick={() => setShowBrochure(true)} className="btn btn-outline" style={{ cursor: "pointer" }}>Download Brochure</button>
            </div>
          </div>
        </div>
      </section>

      {/* Amenities */}
      {amenities.length > 0 && (
        <section className="section bg-cream" id="amenities">
          <div className="container">
            <div className="eyebrow center" style={{ textAlign: "center" }}>The Amenities</div>
            <h2 className="h2 center" style={{ maxWidth: 620 }}>What {p.name} Brings Together.</h2>
            <p className="lead center" style={{ marginBottom: 40 }}>Every space designed as part of the {p.name} experience.</p>
            <div className="grid grid-4">
              {amenities.map((a, i) => (
                <div key={i} style={{ textAlign: "center", background: "#fff", border: "1px solid var(--line)", padding: "26px 16px", borderRadius: 4 }}>
                  <img
                    src={iconImgFor(a.title)}
                    alt=""
                    style={{ width: 160, height: 160, objectFit: "contain", margin: "0 auto 6px" }}
                    onError={(e) => { e.currentTarget.style.display = "none"; }}
                  />
                  <div style={{ fontFamily: "Playfair Display", fontSize: 14.5, color: "var(--navy)", marginBottom: 6 }}>{a.title}</div>
                  <div style={{ fontFamily: "Poppins", fontWeight: 300, fontSize: 12, color: "var(--gray)", lineHeight: 1.6 }}>{a.desc}</div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Master Plan */}
      <section className="section">
        <div className="container">
          <div className="eyebrow center" style={{ textAlign: "center" }}>Spatial Intelligence, Thoughtfully Planned</div>
          <h2 className="h2 center" style={{ maxWidth: 620 }}>The Master Plan.</h2>
          <div className="grid grid-2" style={{ marginTop: 40, alignItems: "stretch" }}>
            <div className="card">
              <div className="h3">Master Plan at a Glance</div>
              <ul style={{ margin: 0, padding: 0, listStyle: "none" }}>
                {p.glance.map((g, i) => (
                  <li key={i} style={{ display: "flex", gap: 10, padding: "12px 0", borderBottom: i < p.glance.length - 1 ? "1px solid var(--line)" : "none" }}>
                    <CheckCircle2 size={16} color="var(--red)" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontFamily: "Poppins", fontSize: 13.5, color: "var(--gray)" }}>
                      <strong style={{ color: "var(--navy)" }}>{g.value}</strong> — {g.label}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {!layoutMissing ? (
                <a href={layoutFor(p)} target="_blank" rel="noopener noreferrer" title="Click to enlarge" style={{ display: "block", border: "1px solid var(--line)", borderRadius: 4, overflow: "hidden", background: "#fff" }}>
                  <img
                    src={layoutFor(p)}
                    alt={`${p.name} layout plan`}
                    style={{ width: "100%", display: "block", objectFit: "contain" }}
                    onError={() => setLayoutMissing(true)}
                  />
                </a>
              ) : (
                <div style={{
                  background: "var(--cream)", border: "1px dashed var(--line)", borderRadius: 4,
                  display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                  padding: "40px 30px", textAlign: "center", flex: 1,
                }}>
                  <Layers size={36} color="var(--navy)" strokeWidth={1.3} style={{ marginBottom: 14 }} />
                  <div style={{ fontFamily: "Playfair Display", color: "var(--navy)", fontSize: 16, marginBottom: 6 }}>Detailed Master Plan</div>
                  <div style={{ fontFamily: "Poppins", fontWeight: 300, fontSize: 13, color: "var(--gray)", maxWidth: 260 }}>
                    Available on request — reach out to our team for the full site layout.
                  </div>
                </div>
              )}
              <button type="button" onClick={() => setShowBrochure(true)} className="btn btn-primary" style={{ cursor: "pointer", justifyContent: "center" }}>
                Download Brochure
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* A Closer Look */}
      <section className="section bg-cream">
        <div className="container">
          <div className="eyebrow center" style={{ textAlign: "center" }}>Walk Through {p.name}</div>
          <h2 className="h2 center" style={{ marginBottom: 40 }}>A Closer Look.</h2>
          <div className="grid grid-3">
            {(p.gallery || [p.heroImg, IMG.aboutHero, IMG.heroHome, IMG.pearlCity]).map((src, i) => (
              <img key={i} src={src} alt={`${p.name} ${i + 1}`} style={{ width: "100%", height: 280, objectFit: "cover", borderRadius: 4, display: "block" }} />
            ))}
          </div>
        </div>
      </section>

      {/* Location */}
      <section className="section" id="location">
        <div className="container grid grid-2" style={{ alignItems: "flex-start" }}>
          <div>
            <div className="eyebrow">The Location</div>
            <h2 className="h2">Where {p.name} Sits.</h2>
            <p className="lead">{p.connectivityIntro}</p>
            <ConnectivityListLocal items={p.connectivity} />
          </div>
          <div style={{ borderRadius: 4, overflow: "hidden", border: "1px solid var(--line)" }}>
            <iframe
              title={`${p.name} location map`}
              src={`https://www.google.com/maps?q=${mapQuery}&output=embed`}
              width="100%"
              height="360"
              style={{ border: 0, display: "block" }}
              loading="lazy"
            />
          </div>
        </div>
      </section>

      {/* Credentials */}
      <section className="section bg-navy on-dark" id="credentials">
        <div className="container">
          <div className="eyebrow">The Credentials</div>
          <h2 className="h2" style={{ maxWidth: 600 }}>Approved. Documented. Transparent.</h2>
          <div className="grid grid-2" style={{ marginTop: 30 }}>
            {p.badges.map((b, i) => (
              <div key={i} style={{
                display: "flex", gap: 12, alignItems: "center", padding: "14px 0",
                borderBottom: i < p.badges.length - 1 ? "1px solid rgba(255,255,255,.12)" : "none",
              }}>
                <CheckCircle2 size={18} color="var(--gold)" />
                <span style={{ fontFamily: "Poppins", fontSize: 14, color: "rgba(255,255,255,.9)" }}>{b}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section" id="faq">
        <div className="container" style={{ maxWidth: 900 }}>
          <div className="eyebrow center" style={{ textAlign: "center" }}>Your Questions</div>
          <h2 className="h2 center" style={{ marginBottom: 40 }}>Answered, Before You Ask.</h2>
          {faqs.map((f, i) => (
            <div key={i} style={{ borderBottom: "1px solid var(--line)" }}>
              <button
                onClick={() => setOpenFaq(openFaq === i ? -1 : i)}
                style={{
                  width: "100%", background: "none", border: "none", cursor: "pointer",
                  display: "flex", justifyContent: "space-between", alignItems: "center",
                  padding: "20px 0", textAlign: "left",
                }}
              >
                <span style={{ fontFamily: "Playfair Display", fontSize: 16, color: openFaq === i ? "var(--red)" : "var(--navy)" }}>{f.q}</span>
                <ChevronDown size={18} color="var(--red)" style={{ transform: openFaq === i ? "rotate(180deg)" : "none", transition: "transform .25s", flexShrink: 0, marginLeft: 12 }} />
              </button>
              {openFaq === i && (
                <p style={{ fontFamily: "Poppins", fontWeight: 300, fontSize: 14, color: "var(--gray)", lineHeight: 1.8, paddingBottom: 20, maxWidth: 800 }}>{f.a}</p>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* Enquire */}
      <section className="section bg-cream">
        <div className="container grid grid-2" style={{ alignItems: "flex-start", gap: 50 }}>
          <div className="card" style={{ padding: "36px 32px" }}>
            <h3 className="h3">Enquire About {p.name}</h3>
            {submitted ? (
              <div style={{ padding: "24px 20px", background: "#fff", borderLeft: "3px solid var(--red)", fontFamily: "Playfair Display", fontSize: 14.5, color: "var(--navy)" }}>
                Thank you — your enquiry has been received. Our team will be in touch shortly.
              </div>
            ) : (
              <form onSubmit={(e) => { e.preventDefault(); setSubmitted(true); }}>
                <div className="form-field"><label>Full Name</label><input type="text" placeholder="Enter your name" required /></div>
                <div className="form-field"><label>Phone Number</label><input type="tel" placeholder="Enter your phone number" required /></div>
                <div className="form-field"><label>Email Address</label><input type="email" placeholder="Enter your email" required /></div>
                <div className="form-field"><label>Message</label><textarea placeholder={`I'm interested in ${p.name}...`} /></div>
                <button type="submit" className="btn btn-primary" style={{ width: "100%", justifyContent: "center" }}>Submit Enquiry</button>
              </form>
            )}
          </div>
          <div style={{ borderRadius: 4, overflow: "hidden" }}>
            <img src={p.heroImg} alt={p.name} style={{ width: "100%", height: 420, objectFit: "cover", display: "block" }} />
          </div>
        </div>
      </section>

      {/* Closing */}
      <ClosingCTA title={p.closingTitle} paragraphs={p.closingParagraphs} ctas={p.ctas} />

      {showBrochure && <BrochureModal project={p} onClose={() => setShowBrochure(false)} />}

      {/* Other projects */}
      <section className="section">
        <div className="container">
          <div className="eyebrow center" style={{ textAlign: "center" }}>Explore More</div>
          <h2 className="h2 center">Other Future Property Group Addresses</h2>
          <div className="grid grid-4" style={{ marginTop: 30 }}>
            {PROJECTS.filter(x => x.slug !== p.slug).map(x => (
              <Link key={x.slug} to={`/projects/${x.slug}`} className="card" style={{ padding: 0, overflow: "hidden" }}>
                <img src={x.heroImg} alt={x.name} style={{ height: 130, objectFit: "cover", width: "100%" }} />
                <div style={{ padding: "16px 18px" }}>
                  <div className="h4" style={{ marginBottom: 2 }}>{x.name}</div>
                  <div style={{ fontSize: 12, color: "var(--gray)" }}>{x.location}</div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
