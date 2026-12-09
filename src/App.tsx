import { useState } from "react";
import { Activity, ArrowRight, Bell, ChevronRight, HeartPulse, MapPin, Menu, Pill, Search, ShieldCheck, ShoppingCart, Stethoscope, UserRound } from "lucide-react";
const categories = [
 { name: "Medicines", icon: Pill, detail: "Order your medicines" },
 { name: "Healthcare", icon: HeartPulse, detail: "Everyday healthcare" },
 { name: "Doctor care", icon: Stethoscope, detail: "Find care and advice" },
 { name: "Diagnostics", icon: Activity, detail: "Health tests and packages" },
];
export default function App() {
 const [query,setQuery]=useState(""); const [active,setActive]=useState("Home");
 return <div className="app-shell"><header className="topbar"><button className="icon-button" aria-label="Open menu"><Menu/></button><a className="brand" href="#"><span className="brand-mark"><HeartPulse size={22}/></span><span>meda<span className="brand-dark">dock</span></span></a><button className="icon-button" aria-label="Notifications"><Bell/></button></header>
 <main><section className="location-row"><div><span className="eyebrow">DELIVER TO</span><div className="location"><MapPin size={16}/> Select your location <ChevronRight size={16}/></div></div><button className="profile-button"><UserRound size={18}/> Sign in</button></section>
 <section className="hero"><div className="hero-copy"><span className="hero-kicker">YOUR HEALTH, OUR PRIORITY</span><h1>Healthcare made <em>easier.</em></h1><p>Medicines and everyday healthcare, made simple.</p></div><div className="hero-symbol"><HeartPulse size={76} strokeWidth={1.2}/></div></section>
 <section className="search-wrap"><Search size={20}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search medicines and healthcare products"/><button aria-label="Search"><ArrowRight size={19}/></button></section>
 <section className="section"><div className="section-heading"><div><span className="eyebrow">EXPLORE</span><h2>Shop by category</h2></div><button className="text-link">See all <ChevronRight size={16}/></button></div><div className="category-grid">{categories.map(({name,icon:Icon,detail})=><button className="category-card" key={name} onClick={()=>setActive(name)}><span className="category-icon"><Icon size={23}/></span><strong>{name}</strong><small>{detail}</small><ChevronRight className="card-arrow" size={17}/></button>)}</div></section>
 <section className="prescription"><div className="prescription-icon"><ShieldCheck size={27}/></div><div><strong>Have a prescription?</strong><p>Keep it ready to order your medicines.</p></div><button aria-label="Upload prescription"><ArrowRight size={19}/></button></section>
 <section className="section welcome"><span className="eyebrow">MEDADOCK APP SHOP</span><h2>Welcome to your health companion</h2><p>This is the new project foundation. Product catalogues, sign-in, cart, orders, prescriptions and payments will be connected after the original app's API behaviour and new backend are verified.</p></section></main>
 <nav className="bottom-nav">{["Home","Categories","Cart","Account"].map((label,i)=><button key={label} className={active===label?"nav-item active":"nav-item"} onClick={()=>setActive(label)}>{i===0?<HeartPulse/>:i===1?<Menu/>:i===2?<ShoppingCart/>:<UserRound/>}<span>{label}</span></button>)}</nav></div>;
}
