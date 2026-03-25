import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const cards = [
  {
    title: 'Master',
    desc: 'Manage Customers, Models & Items',
    icon: '🗂️',
    color: 'from-blue-500 to-indigo-600',
    links: [
      { to: '/master/customer', label: 'Customer Master' },
      { to: '/master/model', label: 'Model Master' },
      { to: '/master/item', label: 'Item Master' },
    ],
  },
  {
    title: 'Transactions',
    desc: 'Record and manage transactions',
    icon: '📋',
    color: 'from-emerald-500 to-teal-600',
    links: [{ to: '/transactions', label: 'Go to Transactions' }],
  },
  {
    title: 'Reports',
    desc: 'Generate and download reports',
    icon: '📊',
    color: 'from-orange-500 to-rose-600',
    links: [{ to: '/reports', label: 'Go to Reports' }],
  },
];

export default function Home() {
  const { user } = useAuth();

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-800">
          Welcome back, <span className="text-indigo-600">{user?.username}</span>
        </h1>
        <p className="text-slate-500 mt-1">What would you like to do today?</p>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        {cards.map((card) => (
          <div key={card.title} className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden hover:shadow-lg transition-shadow duration-300">
            <div className={`bg-gradient-to-r ${card.color} p-6`}>
              <span className="text-4xl">{card.icon}</span>
              <h2 className="text-xl font-bold text-white mt-3">{card.title}</h2>
              <p className="text-white/80 text-sm mt-1">{card.desc}</p>
            </div>
            <div className="p-4 space-y-2">
              {card.links.map((link) => (
                <Link key={link.to} to={link.to}
                  className="block px-4 py-2.5 bg-slate-50 rounded-xl text-sm font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-600 transition-colors">
                  {link.label}
                  <span className="float-right text-slate-400">→</span>
                </Link>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}