"use client";

import { useState, useEffect } from "react";

export default function Dashboard() {
  const [ads, setAds] = useState([]);
  const [selectedAd, setSelectedAd] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedId, setCopiedId] = useState(null);

  // Fetch data from API
  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("https://easyadbackend.onrender.com/api/ad-request");
        const data = await res.json();
        if (data.success) {
          // Sort by newest first
          const sorted = data.data.sort(
            (a, b) => new Date(b.createdAt) - new Date(a.createdAt)
          );
          setAds(sorted);
        }
      } catch (err) {
        console.error("Error fetching ads:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const copyMessage = (message, id) => {
    navigator.clipboard.writeText(message);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const markAsAttended = (id) => {
    setAds((prev) =>
      prev.map((ad) =>
        ad._id === id ? { ...ad, attended: !ad.attended } : ad
      )
    );
  };

  return (
    <main className="min-h-screen bg-gray-50 text-gray-900 p-6">
      <h1 className="text-3xl font-bold mb-8 text-center">📊 EasyAd Dashboard</h1>

      {loading ? (
        <p className="text-center text-gray-500">Loading data...</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {ads.map((ad) => (
            <div
              key={ad._id}
              onClick={() => setSelectedAd(ad)}
              className={`p-5 bg-white rounded-2xl shadow-sm border hover:shadow-lg transition cursor-pointer relative ${
                ad.attended ? "opacity-75 border-green-400" : ""
              }`}
            >
              <h2 className="text-lg font-semibold mb-1">{ad.name}</h2>
              <p className="text-sm text-gray-500 mb-2">{ad.email}</p>
              <p className="text-sm">
                <span className="font-medium">Brand:</span> {ad.brand}
              </p>
              <p className="text-sm">
                <span className="font-medium">Budget:</span> {ad.budget}
              </p>
              <p className="text-xs text-gray-400 mt-2">
                Submitted: {new Date(ad.createdAt).toLocaleString()}
              </p>

              <div className="mt-3 flex justify-between items-center">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    copyMessage(ad.greetingMessage, ad._id);
                  }}
                  className="text-xs bg-gray-100 px-3 py-1 rounded-lg hover:bg-gray-200"
                >
                  {copiedId === ad._id ? "✅ Copied" : "📋 Copy Msg"}
                </button>

                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    markAsAttended(ad._id);
                  }}
                  className={`text-xs px-3 py-1 rounded-lg ${
                    ad.attended
                      ? "bg-green-500 text-white"
                      : "bg-gray-100 hover:bg-green-100"
                  }`}
                >
                  {ad.attended ? "✔ Attended" : "Mark as Done"}
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 🪟 Details Modal */}
      {selectedAd && (
        <div
          className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedAd(null)}
        >
          <div
            className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-xl overflow-y-auto max-h-[80vh]"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="text-2xl font-bold mb-3">{selectedAd.name}</h2>
            <p className="text-gray-600 text-sm mb-2">{selectedAd.email}</p>
            <p className="text-gray-600 text-sm mb-2">{selectedAd.phone}</p>
            <p className="text-sm mb-2">
              <span className="font-semibold">Brand:</span> {selectedAd.brand}
            </p>
            <p className="text-sm mb-2">
              <span className="font-semibold">Budget:</span> {selectedAd.budget}
            </p>
            <p className="text-sm mb-2">
              <span className="font-semibold">Goal:</span> {selectedAd.goal}
            </p>
            <p className="text-sm mb-2">
              <span className="font-semibold">Referral:</span>{" "}
              {selectedAd.referral}
            </p>
            <p className="text-sm mb-4">
              <span className="font-semibold">Tracking ID:</span>{" "}
              {selectedAd.uniqueAdId}
            </p>

            <div className="bg-gray-50 p-3 rounded-lg text-sm mb-4 whitespace-pre-wrap">
              {selectedAd.greetingMessage}
            </div>

            <h3 className="text-lg font-semibold mb-2">📝 Notes & Comments</h3>
            {selectedAd.notes?.length ? (
              <ul className="list-disc ml-4 text-sm text-gray-700">
                {selectedAd.notes.map((note, i) => (
                  <li key={i}>{note}</li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-gray-400 italic">
                No notes or comments yet.
              </p>
            )}

            <div className="mt-6 text-right">
              <button
                onClick={() => setSelectedAd(null)}
                className="px-4 py-2 bg-gray-800 text-white rounded-xl hover:bg-gray-700"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
