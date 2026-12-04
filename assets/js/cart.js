import { CONFIG } from "./config.js";
import { BOOKS } from "./books.js";

const findBook = id => BOOKS.find(b => b.id === id && b.available);
let items = (() => {
     try { 
        const a = JSON.parse(localStorage.getItem(CONFIG.storageKey) || "[]");
        return Array.isArray(a) ? a.filter(x => x && findBook(x.id) && Number.isInteger(x.qty) && x.qty > 0).map(x => ({ id: x.id, qty: Math.min(x.qty, 20) })) : [] 
    } catch {
        return []
    }
})();
const save = () => localStorage.setItem(CONFIG.storageKey, JSON.stringify(items));
const money = n => `${new Intl.NumberFormat(CONFIG.locale).format(n)} ${CONFIG.currency}`;
const total = () => items.reduce((s, x) => s + findBook(x.id).price * x.qty, 0);
const pronotion = () => items.reduce((s,x)=>s + findBook(x.id).price * x.qty, 0)

function render() {
    document.querySelector("#cart-count").textContent = items.reduce((s, x) => s + x.qty, 0);
     document.querySelector("#cart-total").textContent = money(total());
      const host = document.querySelector("#cart-items"); host.replaceChildren();
        if (!items.length) { 
        const p = document.createElement("p");
        p.className = "cart-empty";
        p.textContent = "O seu carrinho ainda está vazio.";
        host.append(p);
        return
        }
    items.forEach(x => { const b = findBook(x.id), row = document.createElement("div"); row.className = "cart-row"; const info = document.createElement("div"), title = document.createElement("strong"), unit = document.createElement("small"), actions = document.createElement("div"), price = document.createElement("span"); title.textContent = b.title; unit.textContent = `${money(b.price)} por unidade`; actions.className = "cart-actions"; price.className = "cart-price"; price.textContent = money(b.price * x.qty); const make = (txt, fn, label) => { const el = document.createElement("button"); el.textContent = txt; el.setAttribute("aria-label", label); el.addEventListener("click", fn); return el }; actions.append(make("−", () => change(x.id, x.qty - 1), "Diminuir"), Object.assign(document.createElement("small"), { textContent: x.qty }), make("+", () => change(x.id, x.qty + 1), "Aumentar"), make("Remover", () => change(x.id, 0), "Remover")); info.append(title, unit, actions); row.append(info, price); host.append(row) })
}
function add(id) {
    if (!findBook(id)) return;
    const x = items.find(i => i.id === id);
     if (x) x.qty = Math.min(20, x.qty + 1);
      else items.push({ id, qty: 1 });
       save();
        render() 
    }
function change(id, qty) {
    if (qty <= 0) items = items.filter(x => x.id !== id);
    else if(qty => 2){
        console.log(total())
    }
     else { const x = items.find(i => i.id === id);
         if (x) x.qty = Math.min(20, qty) 
        }
    save();
    render() 
}
const order = () => items.map(x => { const b = findBook(x.id); return { title: b.title, qty: x.qty, price: b.price, subtotal: b.price * x.qty } });
function descaunt(id){

}
export const cart = { add, render, order, total, money };