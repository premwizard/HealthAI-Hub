import React from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';

export default function ShoppingPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const item = searchParams.get('item') || '';
  const q = encodeURIComponent(item);

  const links = [
    { name: 'Swiggy', url: `https://www.swiggy.com/search?query=${q}` },
    { name: 'Zepto', url: `https://www.zepto.com/search?q=${q}` },
    { name: 'BigBasket', url: `https://www.bigbasket.com/search/?q=${q}` },
    { name: 'Amazon', url: `https://www.amazon.in/s?k=${q}` },
  ];

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-b from-green-800 to-green-600 p-0">
      <div className="w-full h-full bg-white overflow-auto">
        <header className="flex items-center justify-between p-6 border-b sticky top-0 bg-white z-10">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow">
              <span className="text-green-700 font-bold">AI</span>
            </div>
            <div>
              <h1 className="text-3xl font-extrabold text-gray-800">AI Dietitan</h1>
              <p className="text-sm text-gray-500">Smart shopping assistant</p>
            </div>
          </div>
          <div>
            <button onClick={() => navigate(-1)} className="px-4 py-2 bg-gray-100 rounded-lg shadow">Close</button>
          </div>
        </header>

        <main className="p-8 h-[calc(100vh-88px)] overflow-auto">
          <div className="bg-gray-50 rounded-none p-6 h-full">
            <h2 className="text-2xl font-semibold mb-2">Search & Buy</h2>
            <div className="text-sm text-gray-600 mb-4">Quick links to buy <span className="font-medium text-gray-800">{item}</span> from popular vendors.</div>

            <div className="flex flex-wrap gap-4">
              {links.map((l) => (
                <a key={l.name} href={l.url} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 px-5 py-3 bg-white border rounded-lg shadow-sm hover:shadow-md hover:scale-105 transition">
                  <div className="w-10 h-10 bg-green-50 rounded-full flex items-center justify-center text-green-700 font-semibold">{l.name.charAt(0)}</div>
                  <div>
                    <div className="font-medium">{l.name}</div>
                    <div className="text-xs text-gray-500">Search {item} on {l.name}</div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
