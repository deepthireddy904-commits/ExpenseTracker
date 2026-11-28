import { useMemo, useState } from 'react';
import { Wallet, TrendingUp, TrendingDown, Plus, Trash2, PiggyBank } from 'lucide-react';

const initial = [
  { id: 1, title: 'Lunch', category: 'Food', amount: 120, kind: 'expense', date: new Date().toISOString().slice(0,10) },
  { id: 2, title: 'Bus pass', category: 'Travel', amount: 450, kind: 'expense', date: new Date().toISOString().slice(0,10) },
  { id: 3, title: 'Pocket money', category: 'Other', amount: 3000, kind: 'income', date: new Date().toISOString().slice(0,10) }
];
const money = n => '₹' + Number(n).toLocaleString('en-IN', { maximumFractionDigits: 2 });

export default function App() {
  const [items, setItems] = useState(() => JSON.parse(localStorage.getItem('pocket-items') || 'null') || initial);
  const [title, setTitle] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [kind, setKind] = useState('expense');
  const [filter, setFilter] = useState('All');

  const totals = useMemo(() => ({
    income: items.filter(x=>x.kind==='income').reduce((s,x)=>s+Number(x.amount),0),
    expense: items.filter(x=>x.kind==='expense').reduce((s,x)=>s+Number(x.amount),0)
  }), [items]);
  const balance = totals.income - totals.expense;
  const visible = items.filter(x=>filter==='All'||x.kind===filter.toLowerCase());

  function save(next) { setItems(next); localStorage.setItem('pocket-items', JSON.stringify(next)); }
  function addItem(e) {
    e.preventDefault();
    if (!title.trim() || Number(amount)<=0) return;
    save([{id:Date.now(), title:title.trim(), category, amount:Number(amount), kind, date:new Date().toISOString().slice(0,10)}, ...items]);
    setTitle(''); setAmount('');
  }
  function removeItem(id) { save(items.filter(x=>x.id!==id)); }

  return <div className="page"><header><div className="logo"><span><Wallet/></span> PocketPlan</div><div className="tag">PERSONAL FINANCE TRACKER</div></header>
    <main><section className="intro"><div><p className="overline">YOUR MONEY, IN CONTROL</p><h1>Make every rupee<br/><em>count.</em></h1><p className="sub">A simple place to track what comes in and what goes out.</p></div><div className="coin">₹</div></section>
      <section className="summary">
        <article className="balance"><span>Available balance</span><h2>{money(balance)}</h2><small>Income minus expenses</small><Wallet className="watermark"/></article>
        <article><span><TrendingUp/> Total income</span><h2 className="green">{money(totals.income)}</h2><small>Money received</small></article>
        <article><span><TrendingDown/> Total expenses</span><h2 className="red">{money(totals.expense)}</h2><small>Money spent</small></article>
      </section>
      <section className="content">
        <div className="card form-card"><div className="heading"><div><p className="overline">NEW TRANSACTION</p><h2>Add a record</h2></div><Plus/></div>
          <form onSubmit={addItem}><label>Transaction type<select value={kind} onChange={e=>setKind(e.target.value)}><option value="expense">Expense</option><option value="income">Income</option></select></label>
            <label>Description<input value={title} onChange={e=>setTitle(e.target.value)} placeholder="e.g. Groceries" required/></label>
            <label>Amount (₹)<input type="number" min="1" step="0.01" value={amount} onChange={e=>setAmount(e.target.value)} placeholder="Enter amount" required/></label>
            <label>Category<select value={category} onChange={e=>setCategory(e.target.value)}>{['Food','Travel','Shopping','Education','Bills','Health','Other'].map(x=><option key={x}>{x}</option>)}</select></label>
            <button className="add"><Plus size={18}/> Add transaction</button>
          </form>
        </div>
        <div className="card history"><div className="heading"><div><p className="overline">YOUR ACTIVITY</p><h2>Transactions</h2></div><PiggyBank/></div>
          <div className="filters">{['All','Income','Expense'].map(x=><button className={filter===x?'selected':''} onClick={()=>setFilter(x)} key={x}>{x}</button>)}</div>
          {visible.length===0?<p className="empty">No transactions found. Add your first record!</p>:visible.map(x=><div className="transaction" key={x.id}><div className={'symbol '+x.kind}>{x.kind==='income'?'+':'−'}</div><div className="details"><b>{x.title}</b><small>{x.category} · {x.date}</small></div><strong className={x.kind==='income'?'green':'red'}>{x.kind==='income'?'+':'−'}{money(x.amount)}</strong><button className="delete" onClick={()=>removeItem(x.id)} aria-label="Delete transaction"><Trash2 size={16}/></button></div>)}
        </div>
      </section>
      <p className="privacy">Your records are saved in this browser using local storage. Clearing browser data may remove them.</p>
    </main><footer>PocketPlan · Build healthy money habits, one day at a time.</footer>
  </div>;
}
