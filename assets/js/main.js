import { CONFIG } from "./config.js";
import { BOOKS } from "./books.js";
import { cart } from "./cart.js";

const $ = s => document.querySelector(s), toast = msg => { 
    const t = $("#toast"); t.textContent = msg;
    t.classList.add("show");
    clearTimeout(window.toastTimer);
    window.toastTimer = setTimeout(() => t.classList.remove("show"), 2500) 
};
document.querySelectorAll("[data-author]").forEach(n => n.textContent = CONFIG.authorName);
 $("#brand").textContent = $("#footer-brand").textContent = $("#copyright").textContent = CONFIG.brandName;
 $("#author-bio").textContent = CONFIG.authorBio;
  $("#year").textContent = new Date().getFullYear();
if (CONFIG.authorImage) { 
    $("#author-image").src = CONFIG.authorImage;
    $("#author-image").classList.remove("hidden");
    $("#portrait-placeholder").classList.add("hidden") 
}
const featured = BOOKS.find(b => b.featured) || BOOKS[0];
 if (featured) $("#hero-title").textContent = featured.title;
const phone = CONFIG.whatsappNumber.replace(/\D/g, "");
 if (/^258\d{9}$/.test(phone)){
     $("#contact-link").href = `https://wa.me/${phone}?text=${encodeURIComponent("Olá! Gostaria de obter informações sobre as obras.")}`;
    $("#contact-btn").href = `https://wa.me/${phone}?text=${encodeURIComponent("Olá! Gostaria de obter informações sobre as obras.")}`;
 } 
else $("#contact-link").addEventListener("click", e => { 
    e.preventDefault();
    toast("Configure o WhatsApp")
});
const categories = [...new Set(BOOKS.filter(b => b.available).map(b => b.category).filter(Boolean))];
 categories.forEach(c => { 
    const o = document.createElement("option");
    o.value = c; o.textContent = c; $("#category").append(o) 
});
function cover(book) {
    if (book.cover) {
        const img = document.createElement("img");
        img.src = book.cover; img.alt = `Capa de ${book.title}`;
        img.loading = "lazy"; return img 
    } 
    const d = document.createElement("div");
    d.className = "fake-cover";
    const a = document.createElement("small"), b = document.createElement("strong"), c = document.createElement("span");
    a.textContent = "UMA OBRA DE"; b.textContent = book.title; c.textContent = CONFIG.authorName; d.append(a, b, c); return d 
}
function showBooks() {
    const q = $("#search").value.trim().toLocaleLowerCase(CONFIG.locale), cat = $("#category").value;
    const list = BOOKS.filter(b => b.available && (cat === "all" || b.category === cat) && `${b.title} ${b.description} ${b.category}`.toLocaleLowerCase(CONFIG.locale).includes(q)).slice(0, CONFIG.maxBooks), host = $("#book-grid"); host.replaceChildren();
    list.forEach(b => {
        const card = document.createElement("article");
        card.className = "card";
        const cp = document.createElement("div");
        cp.className = "cover";
        cp.append(cover(b));
        const cat = document.createElement("span");
        cat.className = "category";
        cat.textContent = b.category;
        const h = document.createElement("h3");
        h.textContent = b.title;
        const p = document.createElement("p");
        p.textContent = b.description;
        const bottom = document.createElement("div");
        bottom.className = "card-bottom";
        const price = document.createElement("span");
        price.className = "price";
        price.textContent = cart.money(b.price);
        const add = document.createElement("button");
        add.className = "add";
        add.textContent = "Adicionar ao carrinho";
        add.addEventListener("click", () => { 
            cart.add(b.id);
            toast("Livro adicionado ao carrinho.")
        });
        bottom.append(price, add);
        card.append(cp, cat, h, p, bottom);
        host.append(card) });
        $("#empty").classList.toggle("hidden", list.length > 0)
    }
$("#search").addEventListener("input", showBooks);
 $("#category").addEventListener("change", showBooks); 
 showBooks(); 
 cart.render();
function drawer(open) {
     $("#drawer").classList.toggle("open", open);
     $("#overlay").classList.toggle("hidden", !open);
     $("#drawer").setAttribute("aria-hidden", String(!open));
     document.body.style.overflow = open ? "hidden" : "" 
}
$("#cart-open").addEventListener("click", () => drawer(true)); $("#cart-close").addEventListener("click", () => drawer(false)); $("#overlay").addEventListener("click", () => drawer(false)); $("#menu-toggle").addEventListener("click", () => $("#nav").classList.toggle("open")); $("#nav").querySelectorAll("a").forEach(a => a.addEventListener("click", () => $("#nav").classList.remove("open")));
$("#checkout").addEventListener("click", () => { const order = cart.order(); if (!order.length) { toast("Adicione primeiro um livro ao carrinho."); return } if (!/^258\d{9}$/.test(phone)) { toast("Configure o número de WhatsApp no ficheiro config.js."); return } const ref = `${CONFIG.orderPrefix}-${Date.now().toString().slice(-6)}`, lines = order.map((x, i) => `${i + 1}. ${x.title} — ${x.qty} x ${cart.money(x.price)} = ${cart.money(x.subtotal)}`), msg = ["Olá! Gostaria de fazer a seguinte encomenda:", "", `Referência: ${ref}`, "", ...lines, "", `Total: ${cart.money(cart.total())}`, "", "Aguardo informações sobre os meios de pagamento e confirmação da encomenda."].join("\n"); window.open(`https://wa.me/${phone}?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer") });